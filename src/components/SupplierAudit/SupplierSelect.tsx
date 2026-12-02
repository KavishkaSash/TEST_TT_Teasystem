'use client';

import * as React from 'react';
import { useState } from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { ChevronsUpDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Vendor } from '@/app/lib/audit';

type Props = {
    value: Vendor | null;
    onChange: (v: Vendor | null) => void;
    placeholder?: string;
};

const vendors = [
    { id: '1', name: 'Flexi Prints', email: 'info@flexiprints.lk', phone: '+94 11 234 5678', address: 'Colombo', tags: ['Vendor'] },
    { id: '2', name: 'UNIDIL', email: 'hello@unidil.com', phone: '+94 11 987 6543', address: 'Biyagama', tags: ['Vendor'] },
    { id: '3', name: 'Lanka Ltd', email: 'info@lanka.lk', phone: '+94 11 555 1234', address: 'Kandy', tags: ['Vendor'] }
];

export function SupplierSelect({ value, onChange, placeholder }: Props) {
    const [open, setOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredVendors = React.useMemo(() =>
        vendors.filter(vendor =>
            vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            vendor.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            vendor.address.toLowerCase().includes(searchQuery.toLowerCase())
        ),
        [searchQuery]
    );

    const handleSelect = (currentValue: string) => {
        const selectedVendor = vendors.find(vendor =>
            vendor.name.toLowerCase() === currentValue.toLowerCase()
        );

        onChange(selectedVendor || null);
        setOpen(false);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between text-xs"
                >
                    {value ? value.name : placeholder || 'Select supplier'}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                <Command shouldFilter={false}>
                    <CommandInput
                        placeholder={placeholder ?? 'Search supplier'}
                        value={searchQuery}
                        onValueChange={setSearchQuery}
                        className="text-xs"
                    />
                    <CommandList>
                        {filteredVendors.length === 0 && (
                            <CommandEmpty className="text-xs">No suppliers found</CommandEmpty>
                        )}
                        <CommandGroup>
                            {filteredVendors.map((vendor) => (
                                <CommandItem
                                    key={vendor.id}
                                    value={vendor.name}
                                    onSelect={handleSelect}
                                    className="py-2 text-xs"
                                >
                                    <Check
                                        className={cn(
                                            'mr-2 h-4 w-4',
                                            value?.id === vendor.id ? 'opacity-100' : 'opacity-0'
                                        )}
                                    />
                                    <div className="flex flex-col">
                                        <span className="font-medium text-xs">{vendor.name}</span>
                                        <span className="text-xs text-muted-foreground">{vendor.address}</span>
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
