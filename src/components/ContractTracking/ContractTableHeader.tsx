import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { SortKey, SortState } from './contractSorting'

interface Column {
  key: SortKey
  label: string
  className: string
}

// Column order follows the tracking sheet
const COLUMNS: Column[] = [
  { key: 'contractNo', label: 'Contract No', className: 'px-4 text-left' },
  { key: 'blend', label: 'Blend Allocation', className: 'px-1 text-center text-xs' },
  { key: 'closed', label: 'Blend Closed', className: 'px-1 text-center text-xs' },
  { key: 'material', label: 'Materials Ready/Issued', className: 'px-1 text-center text-xs' },
  { key: 'pstart', label: 'Production Started', className: 'px-1 text-center text-xs' },
  { key: 'pdone', label: 'Production Finished', className: 'px-1 text-center text-xs' },
  { key: 'delivery', label: 'Delivery Date', className: 'bg-yellow-300 px-3 text-center text-xs' },
  { key: 'ship', label: 'Shipped Out', className: 'px-1 text-center text-xs' },
  { key: 'invoice', label: 'Invoiced', className: 'px-1 text-center text-xs' },
  { key: 'pay', label: 'Payment Received', className: 'px-1 text-center text-xs' },
  { key: 'bottleneck', label: "What's Holding It Up", className: 'px-3 text-left text-xs' },
]

export const COLUMN_COUNT = COLUMNS.length

function SortIcon({ direction }: { direction: SortState['direction'] | null }) {
  if (direction === 'asc') return <ArrowUp className="h-3 w-3" />
  if (direction === 'desc') return <ArrowDown className="h-3 w-3" />
  return <ArrowUpDown className="h-3 w-3 opacity-30" />
}

interface Props {
  sort: SortState
  onSort: (key: SortKey) => void
}

export function ContractTableHeader({ sort, onSort }: Props) {
  return (
    <>
      <colgroup>
        {COLUMNS.map((col) => (
          <col key={col.key} style={{ width: col.key === 'contractNo' ? '11%' : col.key === 'bottleneck' ? '12.5%' : '8.5%' }} />
        ))}
      </colgroup>
    <thead>
      <tr className="text-xs font-semibold text-gray-500">
        <th />
        <th colSpan={2} className="border-b px-1 pt-2 text-center">Tea Availability</th>
        <th colSpan={COLUMN_COUNT - 3} />
      </tr>
      <tr className="border-b text-gray-700">
        {COLUMNS.map((col) => {
          const direction = sort.key === col.key ? sort.direction : null
          return (
            <th
              key={col.key}
              scope="col"
              aria-sort={direction ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'}
              className={cn('py-3 font-semibold', col.className)}
            >
              <button
                type="button"
                onClick={() => onSort(col.key)}
                title={`Sort by ${col.label}`}
                className={cn(
                  'inline-flex items-center gap-1 rounded hover:text-blue-700',
                  direction && 'text-blue-700',
                )}
              >
                {col.label}
                <SortIcon direction={direction} />
              </button>
            </th>
          )
        })}
      </tr>
    </thead>
    </>
  )
}
