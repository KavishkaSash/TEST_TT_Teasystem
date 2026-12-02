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

// Mock client data
export const clients = [
  { value: '0081-tea-industry', label: '0081 TEA INDUSTRY' },
  { value: 'a-kumaradasa', label: 'A Kumaradasa [630993393V]' },
  { value: 'a-m-s-baeshan', label: 'A M S BAESHAN & CO' },
  { value: 'a-n-woodhams', label: 'A N WOODHAMS & CO LTD' },
  { value: 'a-a-janaka', label: 'A.A. Janaka S. Kumara [74]' },
  { value: 'a-a-bartholameusz', label: 'A.A.Bartholameusz [533]' },
  { value: 'a-d-indika', label: 'A.D.Indika [490]' },
  { value: 'a-g-mihirini', label: 'A.G Mihirini Wasana [592]' },
  { value: 'a-g-upali', label: 'A.G Upali [CS5001]' },
  { value: 'lupicia', label: 'LUPICIA' },
  { value: 'tea-masters', label: 'Tea Masters' },
  { value: 'green-leaf-co', label: 'Green Leaf Co.' },
  { value: 'ceylon-tea', label: 'Ceylon Tea Exports' },
  { value: 'premium-teas', label: 'Premium Teas Ltd' },
  { value: 'Ishimitsu', label: 'Ishimitsu' },
]

interface ClientSelectProps {
  value: string
  onChange: (value: string) => void
}

export function ClientSelect({ value, onChange }: ClientSelectProps) {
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
            ? clients.find((client) => client.value === value)?.label
            : 'Select client'}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0">
        <Command>
          <CommandInput placeholder="Search clients..." />
          <CommandList>
            <CommandEmpty>No client found.</CommandEmpty>
            <CommandGroup>
              <ScrollArea className="h-[300px]">
                {clients.map((client) => (
                  <CommandItem
                    key={client.value}
                    value={client.value}
                    onSelect={(currentValue) => {
                      onChange(currentValue === value ? '' : currentValue)
                      setOpen(false)
                    }}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        value === client.value ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    {client.label}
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
