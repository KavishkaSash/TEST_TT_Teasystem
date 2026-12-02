import { useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export interface MenuOption {
  value: string
  label: string
}

interface Props {
  label: string
  options: MenuOption[]
  // Single mode: one value; multi mode: every ticked value
  selected: string[]
  onToggle: (value: string) => void
  multiple?: boolean
  // Value that is ticked in the list but not treated as an applied filter (e.g. the default)
  defaultValue?: string
}

export function FilterMenu({ label, options, selected, onToggle, multiple = false, defaultValue }: Props) {
  const [open, setOpen] = useState(false)
  const active = selected.filter((v) => v && v !== defaultValue)
  const shown = selected.filter(Boolean)
  const summary =
    shown.length === 0 ? null : shown.length === 1 ? options.find((o) => o.value === shown[0])?.label : `${shown.length}`

  const pick = (value: string) => {
    onToggle(value)
    if (!multiple) setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            'inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-sm transition-colors',
            active.length > 0 ? 'border-blue-500 bg-blue-50 text-blue-700' : 'bg-white text-gray-600 hover:bg-gray-50',
          )}
        >
          <span>{label}</span>
          {summary && <span className="max-w-28 truncate font-medium">{summary}</span>}
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-1" align="start">
        {options.map((o) => {
          const on = selected.includes(o.value)
          return (
            <button
              key={o.value}
              type="button"
              onClick={() => pick(o.value)}
              className="flex w-full items-center rounded px-2 py-1.5 text-left text-sm hover:bg-gray-100"
            >
              <span
                className={cn(
                  'mr-2 flex h-4 w-4 shrink-0 items-center justify-center border',
                  multiple ? 'rounded' : 'rounded-full',
                  on ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300',
                )}
              >
                {on && <Check className="h-3 w-3" />}
              </span>
              {o.label}
            </button>
          )
        })}
      </PopoverContent>
    </Popover>
  )
}
