import type { ContractTrackingRow, PaymentStatus, StageState } from '@/app/types/contractTracking'

export type SortDirection = 'asc' | 'desc'

export type SortKey =
  | 'contractNo'
  | 'blend'
  | 'closed'
  | 'material'
  | 'pstart'
  | 'pdone'
  | 'delivery'
  | 'ship'
  | 'invoice'
  | 'pay'
  | 'bottleneck'

export interface SortState {
  key: SortKey
  direction: SortDirection
}

export const DEFAULT_SORT: SortState = { key: 'delivery', direction: 'asc' }

type SortValue = string | number | null

const STAGE_INDEX = { pstart: 3, pdone: 4, ship: 5, invoice: 6 } as const

// Pending < in progress < done
const STATE_RANK: Record<StageState, number> = { pending: 0, current: 1, done: 2 }
const PAYMENT_RANK: Record<PaymentStatus, number | null> = { '': null, 'Not Paid': 0, Partially: 1, Full: 2 }

const stageRank = (row: ContractTrackingRow, index: number) => STATE_RANK[row.stageStates[index]]

// One accessor per column: the value that column is ordered by. null always sorts last.
const ACCESSORS: Record<SortKey, (row: ContractTrackingRow) => SortValue> = {
  contractNo: (r) => r.contractNo,
  blend: (r) => r.blendReleasePct,
  closed: (r) => r.blendClosedPct,
  material: (r) => r.materialPct,
  pstart: (r) => r.productionStartDate,
  pdone: (r) => r.productionDoneDate,
  delivery: (r) => r.deliveryDate,
  ship: (r) => r.shippedDate,
  invoice: (r) => stageRank(r, STAGE_INDEX.invoice),
  pay: (r) => PAYMENT_RANK[r.payment],
  bottleneck: (r) => r.bottleneck,
}

function compareValues(a: SortValue, b: SortValue): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
}

export function compareRows(a: ContractTrackingRow, b: ContractTrackingRow, { key, direction }: SortState): number {
  const accessor = ACCESSORS[key]
  const va = accessor(a)
  const vb = accessor(b)

  // Empty values stay at the bottom whichever way the column is sorted
  if (va === null || vb === null) return va === vb ? 0 : va === null ? 1 : -1

  const result = compareValues(va, vb)
  return direction === 'asc' ? result : -result
}

export function sortRows(rows: ContractTrackingRow[], sort: SortState): ContractTrackingRow[] {
  // Array.prototype.sort is stable, so equal rows keep their incoming order
  return [...rows].sort((a, b) => compareRows(a, b, sort) || compareRows(a, b, DEFAULT_SORT))
}

export function nextSort(current: SortState, key: SortKey): SortState {
  if (current.key !== key) return { key, direction: 'asc' }
  return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
}

export interface DateRange {
  from: string
  to: string
}

// Delivery dates are ISO (YYYY-MM-DD...), so the first 10 characters compare as dates
export function filterRows(rows: ContractTrackingRow[], search: string, range?: DateRange): ContractTrackingRow[] {
  const q = search.trim().toLowerCase()
  const from = range?.from ?? ''
  const to = range?.to ?? ''
  if (!q && !from && !to) return rows
  return rows.filter((r) => {
    if (q && !r.contractNo.toLowerCase().includes(q) && !r.customer.toLowerCase().includes(q)) return false
    if (!from && !to) return true
    const d = r.deliveryDate?.slice(0, 10)
    return !!d && (!from || d >= from) && (!to || d <= to)
  })
}
