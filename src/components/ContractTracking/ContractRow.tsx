import { memo } from 'react'
import { cn } from '@/lib/utils'
import type { ContractTrackingRow } from '@/app/types/contractTracking'
import { formatDate, pillClass, STAGES } from './contractTrackingConfig'
import { ContractSkuSection } from './ContractSkuSection'
import { COLUMN_COUNT } from './ContractTableHeader'

const STAGE = { blend: 0, closed: 1, material: 2, pstart: 3, pdone: 4, ship: 5, invoice: 6, pay: 7 } as const

function StagePill({ row, index, wide }: { row: ContractTrackingRow; index: number; wide?: boolean }) {
  const stage = STAGES[index]
  const state = row.stageStates[index]
  const status = state === 'done' ? 'complete' : state === 'current' ? 'in progress' : 'not started'
  const hint = stage.hint?.(row)
  return (
    <div
      title={`${stage.label}: ${status}${hint ? ` (${hint})` : ''}`}
      className={cn(
        'mx-auto flex h-7 items-center justify-center rounded-md border-2 px-1 text-[11px] font-medium',
        'w-full max-w-[88px]',
        pillClass(state, row.atRisk),
      )}
    >
      {state === 'pending' ? null : stage.detail(row)}
    </div>
  )
}

function PillCell({ row, index, wide }: { row: ContractTrackingRow; index: number; wide?: boolean }) {
  return (
    <td className="px-1 py-3">
      <StagePill row={row} index={index} wide={wide} />
    </td>
  )
}

const CARD_STAGES = [
  ['Blend', STAGE.blend],
  ['Closed', STAGE.closed],
  ['Material', STAGE.material],
  ['Prod. start', STAGE.pstart],
  ['Prod. done', STAGE.pdone],
  ['Shipped', STAGE.ship],
  ['Invoiced', STAGE.invoice],
  ['Payment', STAGE.pay],
] as const

// Stacked layout used below the lg breakpoint, where the table no longer fits
export const ContractCard = memo(function ContractCard({
  row,
  expanded,
  onToggle,
}: {
  row: ContractTrackingRow
  expanded: boolean
  onToggle: (row: ContractTrackingRow) => void
}) {
  return (
    <div className={cn('relative px-4 py-3', expanded && 'bg-gray-50')}>
      <span className={cn('absolute inset-y-2 left-0 w-1 rounded-r', row.atRisk ? 'bg-orange-400' : 'bg-green-500')} />
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => onToggle(row)}
        className="flex w-full flex-wrap items-baseline justify-between gap-x-3 text-left"
      >
        <span className="font-semibold">{row.contractNo}</span>
        <span className="rounded bg-yellow-50 px-1.5 text-xs text-gray-700">
          Delivery {formatDate(row.deliveryDate) ?? '—'}
        </span>
        <span className="w-full truncate text-xs text-gray-500">{row.customer}</span>
      </button>
      <div className="mt-2 grid grid-cols-4 gap-x-1.5 gap-y-2 sm:grid-cols-8">
        {CARD_STAGES.map(([label, index]) => (
          <div key={label} className="min-w-0">
            <div className="mb-0.5 truncate text-center text-[10px] text-gray-500">{label}</div>
            <StagePill row={row} index={index} />
          </div>
        ))}
      </div>
      <div className={cn('mt-2 text-xs', row.bottleneck ? 'text-gray-800' : 'text-gray-400')}>
        Holding it up: {row.bottleneck ?? 'None'}
        {row.poNeed && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">PO Need</span>}
      </div>
      {expanded && (
        <div className="mt-3">
          <ContractSkuSection orderId={row.orderId} atRisk={row.atRisk} />
        </div>
      )}
    </div>
  )
})

// Cells follow the same order as COLUMNS in ContractTableHeader
export const ContractRow = memo(function ContractRow({
  row,
  expanded,
  onToggle,
}: {
  row: ContractTrackingRow
  expanded: boolean
  onToggle: (row: ContractTrackingRow) => void
}) {
  return (
    <>
    <tr
      tabIndex={0}
      aria-expanded={expanded}
      onClick={() => onToggle(row)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onToggle(row)
        }
      }}
      title={`${expanded ? 'Hide' : 'Show'} SKUs for ${row.contractNo}`}
      className={cn(
        'cursor-pointer border-b hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-none',
        expanded && 'bg-gray-50',
      )}
    >
      <td className="relative px-4 py-3">
        <span className={cn('absolute inset-y-2 left-0 w-1 rounded-r', row.atRisk ? 'bg-orange-400' : 'bg-green-500')} />
        <span className="whitespace-nowrap font-semibold" title={row.customer}>
          {row.contractNo}
        </span>
      </td>
      <PillCell row={row} index={STAGE.blend} />
      <PillCell row={row} index={STAGE.closed} />
      <td className="px-1 py-3">
        <StagePill row={row} index={STAGE.material} />
        {row.poNeed && (
          <div className="mt-1 text-center">
            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">PO Need</span>
          </div>
        )}
      </td>
      <PillCell row={row} index={STAGE.pstart} wide />
      <PillCell row={row} index={STAGE.pdone} wide />
      <td className="whitespace-nowrap bg-yellow-50 px-3 py-3 text-center">{formatDate(row.deliveryDate) ?? '—'}</td>
      <PillCell row={row} index={STAGE.ship} wide />
      <PillCell row={row} index={STAGE.invoice} />
      <PillCell row={row} index={STAGE.pay} wide />
      <td className={cn('px-3 py-3', row.bottleneck ? 'text-gray-800' : 'text-gray-400')}>
        {row.bottleneck ?? 'None'}
      </td>
    </tr>
    {expanded && (
      <tr className="border-b bg-gray-50">
        <td colSpan={COLUMN_COUNT} className="p-0">
          <div className="px-4 py-3">
            <ContractSkuSection orderId={row.orderId} atRisk={row.atRisk} />
          </div>
        </td>
      </tr>
    )}
    </>
  )
})
