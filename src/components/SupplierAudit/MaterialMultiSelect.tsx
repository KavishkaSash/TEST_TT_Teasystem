'use client'
'use client'

import * as React from 'react'
import { useMemo, useState } from 'react'
import { X, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { MATERIAL_TYPES } from '@/app/lib/audit'

type Props = {
  value: string[]
  onChange: (vals: string[]) => void
}

export function MaterialMultiSelect({ value, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const selected = useMemo(() => new Set(value), [value])

  const toggle = (k: string) => {
    const next = new Set(selected)
    if (next.has(k)) {
      next.delete(k)
    } else {
      next.add(k)
    }
    onChange(Array.from(next))
  }

  const remove = (k: string) => onChange(value.filter((v) => v !== k))

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2 rounded-md border p-2">
        {value.length === 0 ? (
          <span className="text-sm text-muted-foreground">
            No material types selected
          </span>
        ) : (
          value.map((v) => (
            <Badge key={v} variant="secondary" className="gap-1">
              {v}
              <button onClick={() => remove(v)} className="ml-1 outline-none">
                <X className="h-3.5 w-3.5" />
              </button>
            </Badge>
          ))
        )}
      </div>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="w-full justify-between"
          >
            Select material types
            <ChevronDown className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-2">
          <div className="max-h-56 space-y-1 overflow-auto">
            {MATERIAL_TYPES.map((opt) => (
              <label
                key={opt}
                className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 hover:bg-muted"
              >
                <Checkbox
                  checked={selected.has(opt)}
                  onCheckedChange={() => toggle(opt)}
                />
                <span className="text-sm">{opt}</span>
              </label>
            ))}
          </div>
          <div className="mt-2 flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => onChange([])}>
              Clear
            </Button>
            <Button size="sm" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
