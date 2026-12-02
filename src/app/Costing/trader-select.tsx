'use client'

import * as React from 'react'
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

// Mock trader data
export const traders = [
  { value: 'ranjith', label: 'Ranjith' },
  { value: 'lasantha', label: 'Lasantha' },
]

interface TraderSelectProps {
  value: string
  onChange: (value: string) => void
}

export function TraderSelect({ value, onChange }: TraderSelectProps) {
  const [open, setOpen] = React.useState(false)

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
            ? traders.find((trader) => trader.value === value)?.label
            : 'Select trader'}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0">
        <Command>
          <CommandInput placeholder="Search traders..." />
          <CommandList>
            <CommandEmpty>No trader found.</CommandEmpty>
            <CommandGroup>
              <ScrollArea className="h-[300px]">
                {traders.map((trader) => (
                  <CommandItem
                    key={trader.value}
                    value={trader.value}
                    onSelect={(currentValue) => {
                      onChange(currentValue === value ? '' : currentValue)
                      setOpen(false)
                    }}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        value === trader.value ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    {trader.label}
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
