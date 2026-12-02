import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { PILL } from './contractTrackingConfig'

export function StatTile({ label, value, accent }: { label: string; value: number | undefined; accent: string }) {
  return (
    <div className="relative overflow-hidden rounded-lg border bg-white px-5 py-3 shadow-sm">
      <span className={cn('absolute inset-y-0 left-0 w-1', accent)} />
      <div className="text-3xl font-semibold leading-tight">{value ?? '–'}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  )
}

export function ErrorBanner({ error, fallback }: { error: unknown; fallback: string }) {
  if (!error) return null
  return (
    <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {error instanceof Error ? error.message : fallback}
    </div>
  )
}

interface PaginationProps {
  from: number
  to: number
  total: number
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  pageSize: number
  onPageSizeChange: (size: number) => void
  position?: 'top' | 'bottom'
}

const PAGE_SIZES = [25, 50, 100, 0]

export function TablePagination({
  from,
  to,
  total,
  page,
  pageCount,
  onPageChange,
  pageSize,
  onPageSizeChange,
  position = 'bottom',
}: PaginationProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm text-gray-600',
        position === 'top' ? 'border-b' : 'border-t',
      )}
    >
      <div className="flex items-center gap-3">
        <span>
          {from}–{to} of {total}
        </span>
        <label className="flex items-center gap-1.5 text-gray-500">
          Rows
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-8 rounded-md border bg-white px-2 text-sm text-gray-700"
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>
                {n === 0 ? 'All' : n}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className={cn('flex items-center gap-2', pageCount <= 1 && 'invisible')}>
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span>
          Page {page} of {pageCount}
        </span>
        <Button variant="outline" size="sm" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

function LegendItem({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={cn('h-4 w-8 rounded-md border-2', cls)} />
      {label}
    </span>
  )
}

export function StageLegend() {
  return (
    <div className="flex flex-wrap gap-5 text-xs text-gray-600">
      <LegendItem cls={PILL.done} label="Done" />
      <LegendItem cls={PILL.in_progress} label="In progress (on track)" />
      <LegendItem cls={PILL.at_risk} label="Delayed" />
      <LegendItem cls={PILL.pending} label="Not started" />
    </div>
  )
}
