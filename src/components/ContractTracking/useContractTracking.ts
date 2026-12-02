import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type {
  ContractCategory,
  ContractCategoryOption,
  ContractSkuStagesResponse,
  ContractTrackingCustomer,
  ContractTrackingRaw,
  ContractTrackingResponse,
  ContractTrackingRow,
  IssueCode,
  PaymentFilter,
  RiskFilter,
  ShowFilter,
  StatusFilter,
  StageState,
} from '@/app/types/contractTracking'

// Bottleneck text -> index of the stuck stage (matches STAGES order in the board)
const BOTTLENECK_STAGE: Record<string, number> = {
  'Blend Sheet Not Released': 0,
  'Blend Not Closed': 1,
  'Material Shortage': 2,
  'Production Not Started': 3,
  'Production In Progress': 4,
  'Not Shipped': 5,
  'Not Invoiced': 6,
  'Payment Pending': 7,
}
const STAGE_COUNT = 8

const dateOrNull = (d: string | undefined) => (d ? d : null)

function stageStates(bottleneck: string | null): StageState[] {
  const stuck = bottleneck ? (BOTTLENECK_STAGE[bottleneck] ?? -1) : -1
  return Array.from({ length: STAGE_COUNT }, (_, i): StageState =>
    stuck === -1 || i < stuck ? 'done' : i === stuck ? 'current' : 'pending',
  )
}

function toRow(r: ContractTrackingRaw): ContractTrackingRow {
  const bottleneck = r.Bottlenecks || null
  const tea = r['Tea Availability']
  return {
    orderId: r.order_id,
    customer: r.Customers,
    contractNo: r['Contract No'],
    salesTeam: r['Sales Team'],
    blendSheetRelease: r['Tea Availability']['Blend Sheet Release'],
    blendClosed: r['Tea Availability']['Blend Closed'],
    skuCount: tea.SKUs ?? 0,
    skusReleased: tea['SKUs Released'] ?? 0,
    skusClosed: tea['SKUs Closed'] ?? 0,
    // Older responses carry only the booleans
    blendReleasePct: tea['Release Percentage'] ?? (tea['Blend Sheet Release'] ? 100 : 0),
    blendClosedPct: tea['Closed Percentage'] ?? (tea['Blend Closed'] ? 100 : 0),
    materialPct: r['Material Availability'].Percentage,
    poNeed: r['Material Availability']['PO Need'],
    productionStarted: r['Production Start'].Started,
    productionStartDate: dateOrNull(r['Production Start'].Date),
    productionDone: r['Production Done'].Done,
    productionDoneDate: dateOrNull(r['Production Done'].Date),
    deliveryDate: dateOrNull(r['Delivery Date']),
    shipped: r['Shipped Out'].Shipped,
    shippedDate: dateOrNull(r['Shipped Out'].Date),
    invoiced: r.Invoiced.Invoiced,
    payment: r['Payment Received'],
    atRisk: r['Risk Status'] === 'at_risk',
    bottleneck,
    stageStates: stageStates(bottleneck),
  }
}

async function fetchContractTracking(
  category: ContractCategory,
  risk: RiskFilter,
  customerId: number | null,
  show: ShowFilter,
  issues: IssueCode[],
  status: StatusFilter,
  payment: PaymentFilter,
  paging: PagingRequest | null,
) {
  const qs = new URLSearchParams({ category, risk, show, status })
  if (paging) {
    qs.set('sort', paging.sort)
    qs.set('dir', paging.dir)
    qs.set('limit', String(paging.limit))
    qs.set('offset', String(paging.offset))
  }
  if (payment) qs.set('payment', payment)
  if (customerId !== null) qs.set('customer_id', String(customerId))
  if (issues.length) qs.set('issue', issues.join(','))
  const res = await fetch(`/api/contract_tracking?${qs}`)
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  const body = (await res.json()) as ContractTrackingResponse
  const rows = body.data.map(toRow)
  return {
    summary: body.summary,
    rows,
    // True only when we asked the server for one page; otherwise the rows are sorted and paged in the browser,
    // even if the server echoes a `page` block
    paged: paging !== null && body.page?.limit != null,
    total: body.page?.total ?? rows.length,
    offset: body.page?.offset ?? 0,
  }
}

export interface PagingRequest {
  sort: 'delivery_date' | 'contract_no' | 'customer'
  dir: 'asc' | 'desc'
  limit: number
  offset: number
}

// Plain delivery/contract/customer sorting is paged on the server (small responses). Searching or
// sorting by a stage column needs every row, so those requests carry no `paging`.
// Results are cached and the previous page stays on screen while the next one loads.
export function useContractTracking(
  category: ContractCategory,
  risk: RiskFilter,
  customerId: number | null,
  show: ShowFilter,
  issues: IssueCode[],
  status: StatusFilter,
  payment: PaymentFilter,
  paging: PagingRequest | null,
) {
  return useQuery({
    queryKey: ['contract-tracking', category, risk, customerId, show, issues, status, payment, paging],
    queryFn: () => fetchContractTracking(category, risk, customerId, show, issues, status, payment, paging),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
  })
}

async function fetchContractSkus(orderId: number) {
  const res = await fetch(`/api/contract_tracking/sku_stages?order_id=${orderId}`)
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  const body = (await res.json()) as ContractSkuStagesResponse
  return body.data[0] ?? null
}

export function useContractSkus(orderId: number | null) {
  return useQuery({
    queryKey: ['contract-tracking-skus', orderId],
    queryFn: () => fetchContractSkus(orderId as number),
    enabled: orderId !== null,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  })
}

async function fetchContractTrackingCategories(status: StatusFilter) {
  const res = await fetch(`/api/contract_tracking/categories?status=${status}`)
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  const options = (await res.json()) as ContractCategoryOption[]
  // "All" is a client-side option: it means no category filter
  const rest = options.filter((o) => o.key !== 'all')
  return [{ key: 'all', label: options.find((o) => o.key === 'all')?.label ?? 'All divisions' }, ...rest]
}

export function useContractTrackingCategories(status: StatusFilter) {
  return useQuery({
    queryKey: ['contract-tracking-categories', status],
    queryFn: () => fetchContractTrackingCategories(status),
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
  })
}

async function fetchContractTrackingCustomers(category: ContractCategory, status: StatusFilter) {
  const qs = new URLSearchParams({ category, status })
  const res = await fetch(`/api/contract_tracking/customers?${qs}`)
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  const customers: unknown = await res.json()
  if (
    !Array.isArray(customers) ||
    !customers.every(
      (customer): customer is ContractTrackingCustomer =>
        customer !== null &&
        typeof customer === 'object' &&
        Number.isSafeInteger(customer.id) &&
        typeof customer.name === 'string',
    )
  ) {
    throw new Error('The customer list returned an invalid response.')
  }
  return customers
}

export function useContractTrackingCustomers(category: ContractCategory, status: StatusFilter) {
  return useQuery({
    queryKey: ['contract-tracking-customers', category, status],
    queryFn: () => fetchContractTrackingCustomers(category, status),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
  })
}
