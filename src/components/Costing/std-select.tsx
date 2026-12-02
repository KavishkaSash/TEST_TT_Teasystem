'use client'

import { useEffect, useState } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'

// Tea standard interface
interface TeaStandard {
    value: string
    label: string
    code?: string
    grade?: string
}

// Mock tea standards data - replace this with actual data from your API
export const teaStandards: TeaStandard[] = [
    { value: 'std1', label: 'STD001', code: 'BOP', grade: 'Grade A' },
    { value: 'std2', label: 'STD002', code: 'FBOP', grade: 'Grade B' },
    { value: 'std3', label: 'STD003', code: 'GBOP', grade: 'Grade A' },
    { value: 'std4', label: 'STD004', code: 'OP', grade: 'Grade C' }
]

interface StdSelectProps {
    value: string
    onChange: (value: string) => void
    placeholder?: string
}

export function StdSelect({ value, onChange, placeholder = 'Select Standard' }: StdSelectProps) {
    const [open, setOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')

    useEffect(() => {
        // Close the popover when the value changes
        setOpen(false)
    }, [value])

    const filteredStandards = teaStandards.filter(std =>
        std.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        std.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        std.grade?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between"
                >
                    {value
                        ? teaStandards.find((std) => std.value === value)?.label
                        : placeholder}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[400px] p-0">
                <Command>
                    <CommandInput
                        placeholder="Search standards..."
                        value={searchQuery}
                        onValueChange={setSearchQuery}
                    />
                    <CommandList>
                        <CommandEmpty>No standards found.</CommandEmpty>
                        <CommandGroup>
                            <ScrollArea className="h-[300px]">
                                {filteredStandards.map((std) => (<CommandItem
                                    key={std.value}
                                    value={std.value}
                                    onSelect={(currentValue) => {
                                        onChange(currentValue === value ? '' : currentValue)
                                        setOpen(false)
                                    }}
                                >
                                    <Check
                                        className={cn(
                                            'mr-2 h-4 w-4',
                                            value === std.value ? 'opacity-100' : 'opacity-0',
                                        )}
                                    />
                                    <div className="flex flex-col">
                                        <span>{std.label}</span>
                                        <span className="text-xs text-muted-foreground">
                                            {std.code} - {std.grade}
                                        </span>
                                    </div>
                                </CommandItem>
                                ))}
                            </ScrollArea>
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}
