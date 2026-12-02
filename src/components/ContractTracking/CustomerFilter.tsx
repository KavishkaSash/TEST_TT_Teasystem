import { useState } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import type { ContractTrackingCustomer } from '@/app/types/contractTracking'

interface Props {
  customers: ContractTrackingCustomer[] | undefined
  loading: boolean
  value: number | null
  // Name remembered from when it was picked, for when the list has no entry for it yet
  label?: string
  onChange: (customerId: number | null) => void
}

function SelectedMark({ selected }: { selected: boolean }) {
  return <Check className={cn('mr-2 h-4 w-4', selected ? 'opacity-100' : 'opacity-0')} />
}

export function CustomerFilter({ customers, loading, value, label: remembered, onChange }: Props) {
  const [open, setOpen] = useState(false)

  const select = (id: number | null) => {
    onChange(id)
    setOpen(false)
  }

  const label =
    value === null ? 'All customers' : customers?.find((c) => c.id === value)?.name ?? (remembered || 'Select customer')

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label="Filter by customer"
          title={label}
          size="sm"
          className="h-8 w-44 justify-between px-2.5 font-normal sm:w-52"
        >
          <span className="truncate">{label}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command>
          <CommandInput placeholder={loading ? 'Loading customers…' : 'Search customers...'} />
          <CommandList>
            <CommandEmpty>No customers found.</CommandEmpty>
            <CommandGroup>
              <CommandItem value="all" onSelect={() => select(null)}>
                <SelectedMark selected={value === null} />
                All customers
              </CommandItem>
              {(customers ?? []).map((customer) => (
                <CommandItem
                  key={customer.id}
                  value={String(customer.id)}
                  keywords={[customer.name]}
                  onSelect={() => select(customer.id)}
                >
                  <SelectedMark selected={value === customer.id} />
                  {customer.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
