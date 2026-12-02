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

// Mock payment term data
export const paymentTerms = [
    { value: 'cash', label: 'Cash on Delivery' },
    { value: 'net30', label: 'Net 30 Days' },
    { value: 'net60', label: 'Net 60 Days' },
    { value: 'net90', label: 'Net 90 Days' },
    { value: 'advance', label: 'Advance Payment' },
    { value: 'custom', label: 'Custom Terms' }
]

interface PaymentTermSelectProps {
    value: string
    onChange: (value: string) => void
}

export function PaymentTermSelect({ value, onChange }: PaymentTermSelectProps) {
    const [open, setOpen] = useState(false)

    useEffect(() => {
        // Close the popover when the value changes
        setOpen(false)
    }, [value])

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
                        ? paymentTerms.find((term) => term.value === value)?.label
                        : 'Select Payment Term'}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[400px] p-0">
                <Command>
                    <CommandInput placeholder="Search payment terms..." />
                    <CommandList>
                        <CommandEmpty>No payment terms found.</CommandEmpty>
                        <CommandGroup>
                            <ScrollArea className="h-[300px]">
                                {paymentTerms.map((term) => (
                                    <CommandItem
                                        key={term.value}
                                        value={term.value}
                                        onSelect={(currentValue) => {
                                            onChange(currentValue === value ? '' : currentValue)
                                            setOpen(false)
                                        }}
                                    >
                                        <Check
                                            className={cn(
                                                'mr-2 h-4 w-4',
                                                value === term.value ? 'opacity-100' : 'opacity-0',
                                            )}
                                        />
                                        {term.label}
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
