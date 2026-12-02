import type { ContractCategoryOption, ContractTrackingRow, StageState } from '@/app/types/contractTracking'

export const PAGE_SIZE = 25

export const formatDate = (d: string | null) =>
  d
    ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' })
    : null

// "[FGEX000123] STD 105 BOP" -> "STD 105 BOP"
export const noCode = (s: unknown) => String(s ?? '').replace(/^\[[^\]]*\]\s*/, '').trim()

// Title-case an ALL CAPS item name; tokens with digits or symbols (24X2G, L-44) stay upper
export const titleCase = (s: string) =>
  s
    .toLowerCase()
    .split(' ')
    .map((w) => (/[\d/&.()-]/.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ')

export interface StageConfig {
  key: string
  label: string
  detail: (r: ContractTrackingRow) => string | null
  // Extra tooltip text, e.g. which SKUs are covered
  hint?: (r: ContractTrackingRow) => string | null
}

const skuHint = (done: number, total: number, verb: string) =>
  total > 0 ? `${done} of ${total} SKUs ${verb}` : null

// Order matches BOTTLENECK_STAGE in useContractTracking
export const STAGES: StageConfig[] = [
  {
    key: 'blend',
    label: 'Blend Sheet Released',
    detail: (r) => `${Math.round(r.blendReleasePct)}%`,
    hint: (r) => skuHint(r.skusReleased, r.skuCount, 'released'),
  },
  {
    key: 'closed',
    label: 'Blend Closed',
    detail: (r) => `${Math.round(r.blendClosedPct)}%`,
    hint: (r) => skuHint(r.skusClosed, r.skuCount, 'closed'),
  },
  { key: 'material', label: 'Materials Ready', detail: (r) => `${Math.round(r.materialPct)}%` },
  { key: 'pstart', label: 'Production Started', detail: (r) => formatDate(r.productionStartDate) },
  { key: 'pdone', label: 'Production Finished', detail: (r) => formatDate(r.productionDoneDate) },
  { key: 'ship', label: 'Shipped Out', detail: (r) => formatDate(r.shippedDate) },
  { key: 'invoice', label: 'Invoiced', detail: () => 'Yes' },
  {
    key: 'pay',
    label: 'Payment Received',
    detail: (r) => (r.payment === 'Not Paid' ? 'Not paid' : r.payment || null),
  },
]

// Fallback used until (or if) GET /api/contract_tracking/categories loads
export const CATEGORIES: ContractCategoryOption[] = [
  { key: 'all', label: 'All divisions' },
  { key: 'bulk', label: 'Bulk' },
  { key: 'value_added', label: 'Value Added' },
  { key: 'contract_packing', label: 'Contract Packing' },
]

export const PILL = {
  done: 'bg-green-100 border-green-500 text-green-800',
  pending: 'bg-white border-gray-200 text-gray-300',
  in_progress: 'bg-yellow-100 border-yellow-500 text-yellow-800',
  at_risk: 'bg-orange-100 border-orange-400 text-orange-800',
}

// Finished = green, stuck but on track (in progress) = yellow, stuck and delayed = orange
export function pillClass(state: StageState, atRisk: boolean) {
  if (state === 'current') return atRisk ? PILL.at_risk : PILL.in_progress
  return PILL[state]
}
