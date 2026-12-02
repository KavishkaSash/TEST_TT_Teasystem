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

// Incoterms interface
interface Incoterm {
    value: string
    label: string
    category: 'Sea' | 'Any' | 'Land'
    description: string
}

// Incoterms 2020 data
export const incoterms: Incoterm[] = [
    {
        value: 'EXW',
        label: 'EXW (Ex Works)',
        category: 'Any',
        description: 'Seller makes goods available at their premises'
    },
    {
        value: 'FCA',
        label: 'FCA (Free Carrier)',
        category: 'Any',
        description: 'Seller delivers to carrier nominated by buyer'
    },
    {
        value: 'CPT',
        label: 'CPT (Carriage Paid To)',
        category: 'Any',
        description: 'Seller pays for carriage to named destination'
    },
    {
        value: 'CIP',
        label: 'CIP (Carriage and Insurance Paid)',
        category: 'Any',
        description: 'Seller pays for carriage and insurance to named destination'
    },
    {
        value: 'FOB',
        label: 'FOB (Free On Board)',
        category: 'Sea',
        description: 'Seller delivers goods on board vessel'
    },
    {
        value: 'CFR',
        label: 'CFR (Cost and Freight)',
        category: 'Sea',
        description: 'Seller pays for carriage to named port of destination'
    },
    {
        value: 'CIF',
        label: 'CIF (Cost, Insurance and Freight)',
        category: 'Sea',
        description: 'Seller pays for carriage and insurance to named port'
    },
    {
        value: 'DAP',
        label: 'DAP (Delivered At Place)',
        category: 'Any',
        description: 'Seller delivers at named place, unloaded'
    },
    {
        value: 'DPU',
        label: 'DPU (Delivered at Place Unloaded)',
        category: 'Any',
        description: 'Seller delivers and unloads at named place'
    },
    {
        value: 'DDP',
        label: 'DDP (Delivered Duty Paid)',
        category: 'Any',
        description: 'Seller delivers cleared for import at named place'
    }
]

interface IncoTermSelectProps {
    value: string
    onChange: (value: string) => void
    placeholder?: string
}

export function IncoTermSelect({ value, onChange, placeholder = 'Select Incoterm' }: IncoTermSelectProps) {
    const [open, setOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')

    useEffect(() => {
        // Close the popover when the value changes
        setOpen(false)
    }, [value])

    const filteredIncoterms = incoterms.filter(term =>
        term.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        term.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        term.category.toLowerCase().includes(searchQuery.toLowerCase())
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
                        ? incoterms.find((term) => term.value === value)?.label
                        : placeholder}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[400px] p-0">
                <Command>
                    <CommandInput
                        placeholder="Search Incoterms..."
                        value={searchQuery}
                        onValueChange={setSearchQuery}
                    />
                    <CommandList>
                        <CommandEmpty>No Incoterms found.</CommandEmpty>
                        <CommandGroup>
                            <ScrollArea className="h-[300px]">
                                {filteredIncoterms.map((term) => (<CommandItem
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
                                    <div className="flex flex-col">
                                        <div className="flex items-center">
                                            <span className="font-medium">{term.label}</span>
                                            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                                                {term.category}
                                            </span>
                                        </div>
                                        <span className="text-xs text-muted-foreground">
                                            {term.description}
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
