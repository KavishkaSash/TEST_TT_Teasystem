'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, RefreshCw, Search, X } from 'lucide-react'
import { useIsFetching, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import type {
  ContractCategory,
  ContractTrackingRow,
  IssueCode,
  PaymentFilter,
  RiskFilter,
  ShowFilter,
  StatusFilter,
} from '@/app/types/contractTracking'
import { CATEGORIES } from './contractTrackingConfig'
import { ContractCard, ContractRow } from './ContractRow'
import { COLUMN_COUNT, ContractTableHeader } from './ContractTableHeader'
import { CustomerFilter } from './CustomerFilter'
import { FilterMenu } from './FilterMenu'
import { ErrorBanner, StageLegend, TablePagination } from './ContractTrackingParts'
import { useContractTable, useTableState } from './useContractTable'
import { useContractTracking, useContractTrackingCategories, useContractTrackingCustomers } from './useContractTracking'

const ISSUE_OPTIONS: { code: IssueCode; label: string }[] = [
  { code: 'overdue', label: 'Past delivery date' },
  { code: 'material_shortage', label: 'Missing materials' },
  { code: 'blend_not_released', label: 'Blend sheet pending' },
]

const STATUS_OPTIONS = [
  { value: 'open', label: 'Open' },
  { value: 'completed', label: 'Completed' },
  { value: 'invoiced', label: 'Invoiced' },
  { value: 'all', label: 'All' },
]

const PAYMENT_OPTIONS = [
  { value: '', label: 'Any' },
  { value: 'full', label: 'Fully paid' },
  { value: 'partially', label: 'Partially paid' },
  { value: 'not paid', label: 'Not paid' },
  { value: 'none', label: 'None' },
]

const FILTERS_KEY = 'contract-tracking-filters'
const QUERY_KEYS = [['contract-tracking'], ['contract-tracking-customers']]

const chip = (active: boolean) =>
  cn(
    'rounded-full border px-2.5 py-0.5 text-sm transition-colors',
    active ? 'border-blue-500 bg-blue-50 font-medium text-blue-700' : 'bg-white hover:bg-gray-50',
  )

function Stat({ dot, label, value }: { dot: string; label: string; value: number | undefined }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn('h-2 w-2 rounded-full', dot)} />
      <span className="font-semibold text-gray-900">{value ?? '–'}</span> {label}
    </span>
  )
}

function EmptyRow({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <tr>
      <td colSpan={COLUMN_COUNT} className={cn('text-center text-gray-400', className)}>
        {children}
      </td>
    </tr>
  )
}

export function ContractTrackingBoard() {
  const [category, setCategory] = useState<ContractCategory>('all')
  const risk: RiskFilter = ''
  const [customerId, setCustomerId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [show, setShow] = useState<ShowFilter>('issues')
  const [status, setStatusRaw] = useState<StatusFilter>('open')
  const [payment, setPayment] = useState<PaymentFilter>('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const dateRange = useMemo(() => ({ from: dateFrom, to: dateTo }), [dateFrom, dateTo])
  // Completed / invoiced contracts rarely carry issues, so widen the list when leaving "open"
  const setStatus = (next: StatusFilter) => {
    setStatusRaw(next)
    setShow(next === 'open' ? 'issues' : 'all')
  }
  const [issues, setIssues] = useState<IssueCode[]>([])
  const toggleIssue = (code: IssueCode) =>
    setIssues((cur) => (cur.includes(code) ? cur.filter((c) => c !== code) : [...cur, code]))
  const [customerLabel, setCustomerLabel] = useState('')

  // Filters survive a page refresh, so switching view never means re-entering them
  const [restored, setRestored] = useState(false)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(FILTERS_KEY) ?? 'null')
      if (saved) {
        setCategory(saved.category ?? 'all')
        setCustomerId(saved.customerId ?? null)
        setCustomerLabel(saved.customerLabel ?? '')
        setStatusRaw(saved.status ?? 'open')
        setShow(saved.show ?? 'issues')
        setPayment(saved.payment ?? '')
        setIssues(saved.issues ?? [])
        setDateFrom(saved.dateFrom ?? '')
        setDateTo(saved.dateTo ?? '')
      }
    } catch {
      // storage unavailable: filters just reset on reload
    }
    setRestored(true)
  }, [])
  useEffect(() => {
    if (!restored) return
    try {
      localStorage.setItem(
        FILTERS_KEY,
        JSON.stringify({ category, customerId, customerLabel, status, show, payment, issues, dateFrom, dateTo }),
      )
    } catch {
      // storage unavailable: filters just reset on reload
    }
  }, [restored, category, customerId, customerLabel, status, show, payment, issues, dateFrom, dateTo])

  const selectCustomer = (id: number | null) => {
    setCustomerId(id)
    setCustomerLabel(id === null ? '' : (customers?.find((c) => c.id === id)?.name ?? ''))
  }
  // Step through the customer list with the arrows; stepping off either end goes back to "All"
  const stepCustomer = (delta: 1 | -1) => {
    if (!customers?.length) return
    const at = customerId === null ? -1 : customers.findIndex((c) => c.id === customerId)
    const next = at === -1 && delta === -1 ? customers.length - 1 : at + delta
    selectCustomer(next < 0 || next >= customers.length ? null : customers[next].id)
  }
  const [expandedNo, setExpandedNo] = useState<string | null>(null)
  const toggleExpanded = useCallback(
    (r: ContractTrackingRow) => setExpandedNo((cur) => (cur === r.contractNo ? null : r.contractNo)),
    [],
  )

  const { data: loadedCategories } = useContractTrackingCategories(status)
  // Local sales are not tracked on this board
  const categories = (loadedCategories ?? CATEGORIES).filter(
    (c) => c.key !== 'local_sale' && !/local\s*sale/i.test(c.label),
  )

  const queryClient = useQueryClient()
  const resetKey = `${category}|${risk}|${customerId}|${show}|${issues}|${status}|${payment}|${dateFrom}|${dateTo}`
  const tableState = useTableState(search, resetKey)
  const { data, isLoading, isFetching, isPlaceholderData, error, dataUpdatedAt } = useContractTracking(
    category,
    risk,
    customerId,
    show,
    issues,
    status,
    payment,
    tableState.paging,
  )
  const {
    data: customers,
    isLoading: customersLoading,
    error: customersError,
  } = useContractTrackingCustomers(category, status)

  const fetchingCount = useIsFetching({ queryKey: QUERY_KEYS[0] }) + useIsFetching({ queryKey: QUERY_KEYS[1] })
  const refreshing = fetchingCount > 0

  const table = useContractTable(data, search, dateRange, tableState)

  const selectCategory = (next: ContractCategory) => {
    if (next === category) return
    setCategory(next)
  }

  const pagination = {
    from: table.from,
    to: table.to,
    total: table.total,
    page: table.page,
    pageCount: table.pageCount,
    onPageChange: table.setPage,
    pageSize: table.pageSize,
    onPageSizeChange: table.setPageSize,
  }

  const hasFilters =
    status !== 'open' ||
    payment !== '' ||
    show !== (status === 'open' ? 'issues' : 'all') || issues.length > 0 || customerId !== null || search !== '' || dateFrom !== '' || dateTo !== ''
  const clearFilters = () => {
    setStatusRaw('open')
    setPayment('')
    setShow('issues')
    setIssues([])
    selectCustomer(null)
    setSearch('')
    setDateFrom('')
    setDateTo('')
  }

  const customerName = customerId === null ? 'All' : (customerLabel || (customers?.find((c) => c.id === customerId)?.name ?? 'Selected customer'))

  const refresh = () => QUERY_KEYS.forEach((queryKey) => queryClient.invalidateQueries({ queryKey }))

  const issueMenuOptions = [
    { value: 'attention', label: 'Needs attention only' },
    ...ISSUE_OPTIONS.map((o) => ({ value: o.code, label: o.label })),
  ]
  const issueMenuSelected = [...(show === 'issues' ? ['attention'] : []), ...issues]
  const toggleIssueMenu = (v: string) =>
    v === 'attention' ? setShow(show === 'issues' ? 'all' : 'issues') : toggleIssue(v as IssueCode)
  const dateLabel = dateFrom || dateTo ? `${dateFrom || '…'} – ${dateTo || '…'}` : null

  const tags: { key: string; label: string; clear: () => void }[] = [
    ...(status !== 'open'
      ? [{ key: 'status', label: STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status, clear: () => setStatus('open') }]
      : []),
    ...(payment
      ? [{ key: 'payment', label: PAYMENT_OPTIONS.find((o) => o.value === payment)?.label ?? payment, clear: () => setPayment('') }]
      : []),
    ...(customerId !== null ? [{ key: 'customer', label: customerName, clear: () => selectCustomer(null) }] : []),
    ...(dateLabel
      ? [{ key: 'date', label: `Delivery ${dateLabel}`, clear: () => { setDateFrom(''); setDateTo('') } }]
      : []),
    ...ISSUE_OPTIONS.filter((o) => issues.includes(o.code)).map((o) => ({
      key: o.code,
      label: o.label,
      clear: () => toggleIssue(o.code),
    })),
  ]

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h1 className="text-lg font-semibold sm:text-xl">
          Contract Tracking <span className="text-gray-400">/</span>{' '}
          <span className={customerId === null ? 'text-gray-700' : 'text-blue-700'}>{customerName}</span>
        </h1>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <Stat dot="bg-gray-400" label="open" value={data?.summary['Open Contracts']} />
          <Stat dot="bg-orange-500" label="attention" value={data?.summary['With Issues']} />
          <Button
            variant="outline"
            size="sm"
            className="h-8"
            disabled={refreshing}
            onClick={refresh}
            title={
              dataUpdatedAt > 0
                ? `Refreshed ${new Date(dataUpdatedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} from Odoo`
                : 'Refresh from Odoo'
            }
          >
            <RefreshCw className={cn('h-4 w-4 sm:mr-2', refreshing && 'animate-spin')} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-2 rounded-lg border bg-white p-2 shadow-sm">
        <div className="relative w-full sm:w-52">
          <Search className="absolute left-2.5 top-2 h-4 w-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contract or customer"
            className="h-8 pl-8 text-sm"
          />
        </div>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => stepCustomer(-1)}
            disabled={!customers?.length}
            title="Previous customer"
            className="rounded p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <CustomerFilter
            customers={customers}
            loading={customersLoading}
            value={customerId}
            label={customerLabel}
            onChange={selectCustomer}
          />
          <button
            type="button"
            onClick={() => stepCustomer(1)}
            disabled={!customers?.length}
            title="Next customer"
            className="rounded p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <FilterMenu
          label="Status"
          options={STATUS_OPTIONS}
          selected={[status]}
          defaultValue="open"
          onToggle={(v) => setStatus(v as StatusFilter)}
        />
        <FilterMenu
          label="Payment"
          options={PAYMENT_OPTIONS.filter((o) => o.value)}
          selected={[payment]}
          onToggle={(v) => setPayment(v === payment ? '' : (v as PaymentFilter))}
        />
        <FilterMenu label="Issues" options={issueMenuOptions} selected={issueMenuSelected} onToggle={toggleIssueMenu} multiple />
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className={cn(
                'inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-sm',
                dateLabel ? 'border-blue-500 bg-blue-50 text-blue-700' : 'bg-white text-gray-600 hover:bg-gray-50',
              )}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Delivery
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-64 space-y-2 p-3">
            <div className="text-xs font-medium text-gray-500">Delivery date range</div>
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <span className="w-10 shrink-0">From</span>
              <Input type="date" aria-label="Delivery from" value={dateFrom} max={dateTo || undefined} onChange={(e) => setDateFrom(e.target.value)} />
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <span className="w-10 shrink-0">To</span>
              <Input type="date" aria-label="Delivery to" value={dateTo} min={dateFrom || undefined} onChange={(e) => setDateTo(e.target.value)} />
            </label>
          </PopoverContent>
        </Popover>
        {hasFilters && (
          <button onClick={clearFilters} className="ml-auto text-sm text-blue-700 hover:underline">
            Reset
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {categories.map((c) => (
          <button key={c.key} onClick={() => selectCategory(c.key)} className={chip(category === c.key)}>
            {c.label}
          </button>
        ))}
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <span key={t.key} className="inline-flex items-center gap-1 rounded-full bg-blue-50 py-0.5 pl-2.5 pr-1 text-xs text-blue-700">
              {t.label}
              <button onClick={t.clear} aria-label={`Remove ${t.label}`} className="rounded-full p-0.5 hover:bg-blue-100">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <ErrorBanner error={customersError} fallback="Failed to load customers" />
      <ErrorBanner error={error} fallback="Failed to load contract tracking" />

      <div
        className={cn(
          'rounded-lg border bg-white shadow-sm transition-opacity',
          isFetching && isPlaceholderData && 'opacity-60',
        )}
      >
        <TablePagination {...pagination} position="top" />
        <div className="divide-y lg:hidden">
          {isLoading && <div className="px-4 py-12 text-center text-gray-400">Loading contracts from Odoo…</div>}
          {!isLoading && table.pageRows.length === 0 && (
            <div className="px-4 py-10 text-center text-gray-400">No contracts to show.</div>
          )}
          {table.pageRows.map((row) => (
            <ContractCard
              key={row.contractNo}
              row={row}
              expanded={expandedNo === row.contractNo}
              onToggle={toggleExpanded}
            />
          ))}
        </div>
        <table className="hidden w-full table-fixed border-collapse text-sm lg:table">
          <ContractTableHeader sort={table.sort} onSort={table.toggleSort} />
          <tbody>
            {isLoading && <EmptyRow className="px-4 py-16">Loading contracts from Odoo…</EmptyRow>}
            {!isLoading && table.pageRows.length === 0 && (
              <EmptyRow className="px-4 py-10">No contracts to show.</EmptyRow>
            )}
            {table.pageRows.map((row) => (
              <ContractRow
                key={row.contractNo}
                row={row}
                expanded={expandedNo === row.contractNo}
                onToggle={toggleExpanded}
              />
            ))}
          </tbody>
        </table>

        <TablePagination {...pagination} />
      </div>

      <StageLegend />
    </div>
  )
}
