import { useEffect, useMemo, useState } from 'react'
import type { ContractTrackingRow } from '@/app/types/contractTracking'
import { PAGE_SIZE } from './contractTrackingConfig'
import { DEFAULT_SORT, filterRows, nextSort, sortRows, type DateRange, type SortKey, type SortState } from './contractSorting'
import type { PagingRequest } from './useContractTracking'

// 0 means show every row on one page
export type PageSize = number

/** Sort, page and page-size state. `resetKey` changes whenever the server-side filters change, sending the table back to page 1. */
export function useTableState(search: string, resetKey: string) {
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<PageSize>(PAGE_SIZE)

  useEffect(() => setPage(1), [resetKey, search, sort, pageSize])

  // Sorting and paging happen in the browser over the full result, so every column sorts the same way
  const paging: PagingRequest | null = null

  return {
    sort,
    toggleSort: (key: SortKey) => setSort((s) => nextSort(s, key)),
    page,
    setPage,
    pageSize,
    setPageSize,
    paging,
  }
}

interface Loaded {
  rows: ContractTrackingRow[]
  paged: boolean
  total: number
  offset: number
}

/** Rows and counts for the table: already one page when `data.paged`, otherwise sorted/searched/paged here. */
export function useContractTable(data: Loaded | undefined, search: string, range: DateRange, state: ReturnType<typeof useTableState>) {
  const { sort, page, pageSize } = state
  const rows = data?.rows
  const paged = data?.paged ?? false

  const sorted = useMemo(
    () => (paged ? [] : sortRows(filterRows(rows ?? [], search, range), sort)),
    [paged, rows, search, range, sort],
  )

  const total = paged ? (data?.total ?? 0) : sorted.length
  const size = pageSize > 0 ? pageSize : Math.max(total, 1)
  const pageCount = Math.max(1, Math.ceil(total / size))
  const current = Math.min(page, pageCount)
  const start = paged ? (data?.offset ?? 0) : (current - 1) * size
  const pageRows = paged ? (rows ?? []) : sorted.slice(start, start + size)

  return {
    pageRows,
    total,
    from: total ? start + 1 : 0,
    to: start + pageRows.length,
    page: paged ? Math.floor(start / size) + 1 : current,
    pageCount,
    setPage: state.setPage,
    pageSize,
    setPageSize: state.setPageSize,
    sort,
    toggleSort: state.toggleSort,
  }
}
