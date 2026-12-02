'use client'
import React, { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { createRoot } from 'react-dom/client'
import { useRouter } from 'next/navigation'
import { TabulatorFull as Tabulator } from 'tabulator-tables'
import 'tabulator-tables/dist/css/tabulator_semanticui.min.css'
import { format } from 'date-fns'
import { Calendar } from '@/components/ui/calendar'
import { X, Filter, CalendarIcon, Search } from 'lucide-react'

import type { Sample, Trader } from '@/app/types/sample'
import StatusBadge from './SampleStatusBadge'
import NewSampleDialog from './NewDialogComponent'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Button } from '../ui/button'
import { Label } from '../ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import { Badge } from '../ui/badge'
import { LoadingSpinner } from './LoadingSpinner'
import { useSampleApiMethods } from '@/hooks/useSampleApiMethods'
import { useUser } from '@/app/contexts/UserContext'

// Enhanced date parsing and formatting functions for Sri Lankan timezone conversion

// Parse anything into a Date object, handling various input formats
function parseToDate(input: string | number | Date | null) {
  if (input == null) return null;

  // If it's already a Date object, return it
  if (input instanceof Date) {
    return isNaN(input.getTime()) ? null : input;
  }

  // Handle epoch number or numeric string
  if (typeof input === 'number' || (typeof input === 'string' && /^\d+$/.test(input))) {
    const d = new Date(Number(input));
    return isNaN(d.getTime()) ? null : d;
  }

  if (typeof input === 'string') {
    // Handle MySQL/database datetime format: "2025-09-08 09:01:33"
    // This assumes the input is in UTC time and needs conversion to Colombo time
    const mysqlMatch = input.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2})$/);
    if (mysqlMatch) {
      const [, year, month, day, hour, minute, second] = mysqlMatch;
      // Create date assuming UTC timezone (append 'Z' to force UTC interpretation)
      const utcDate = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}Z`);
      return isNaN(utcDate.getTime()) ? null : utcDate;
    }

    // Handle ISO format with timezone info
    const iso = new Date(input);
    if (!isNaN(iso.getTime())) return iso;

    // Handle "MMM dd, yyyy, hh:mm AM/PM" format (already in Colombo time)
    const MONTHS: Record<string, number> = {
      Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
      Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
    };

    const customMatch = input.match(/^([A-Za-z]{3})\s+(\d{2}),\s*(\d{4}),\s*(\d{2}):(\d{2})\s*(AM|PM)$/);
    if (customMatch) {
      const [, mon, dd, yyyy, hh, mm, ampm] = customMatch;
      const month = MONTHS[mon];
      if (month != null) {
        let hours = Number(hh) % 12;
        if (ampm.toUpperCase() === 'PM') hours += 12;
        // Create date in local timezone, then adjust for Colombo
        const date = new Date(Number(yyyy), month, Number(dd), hours, Number(mm), 0);
        return isNaN(date.getTime()) ? null : date;
      }
    }
  }

  return null;
}

// Format date to "Sep 08, 2025, 02:31 PM" in Asia/Colombo timezone
// This will convert UTC time to Colombo time (UTC+5:30)
function formatColomboMMM(value: string | number | Date) {
  const d = parseToDate(value);
  if (!d) return 'N/A';

  try {
    // Convert to Colombo timezone and format
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Colombo',
      month: 'short',    // "Sep"  
      day: '2-digit',    // "08"
      year: 'numeric',   // "2025"
      hour: '2-digit',   // "02" 
      minute: '2-digit', // "31"
      hour12: true       // AM/PM
    }).formatToParts(d);

    // Extract individual parts
    const getPart = (type: string) => parts.find(p => p.type === type)?.value || '';

    const month = getPart('month');      // "Sep"
    const day = getPart('day');          // "08" 
    const year = getPart('year');        // "2025"
    const hour = getPart('hour');        // "02"
    const minute = getPart('minute');    // "31"
    const dayPeriod = getPart('dayPeriod'); // "PM"

    return `${month} ${day}, ${year}, ${hour}:${minute} ${dayPeriod}`;
  } catch (error) {
    console.error('Error formatting date to Colombo time:', error);
    return 'Invalid Date';
  }
}

// Get date in YYYY-MM-DD format for Colombo timezone (useful for date filtering)
function ymdColombo(d: number | Date | undefined) {
  if (!d || !(d instanceof Date)) return '';

  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Colombo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(d); // Returns "2025-09-08" format
  } catch (error) {
    console.error('Error formatting date to Colombo YMD:', error);
    return '';
  }
}

export { parseToDate, formatColomboMMM, ymdColombo };


interface SampleTableProps {
  data: Sample[]
  refreshData: () => void
  traders: Trader[]
  loading: boolean
  onCancelSample?: (sampleId: number) => void
}

const SampleTable: React.FC<SampleTableProps> = ({
  data = [],
  refreshData,
  traders = [],
  loading,
  onCancelSample,
}) => {
  const { userEmail, userRole } = useUser();
  const filteredData = React.useMemo(() => {
    if (userRole === 'trader' && userEmail) {
      return data.filter((item) => item.requesting_user_email === userEmail);
    }
    return data;
  }, [data, userRole, userEmail]);
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const tableRef = useRef<HTMLDivElement | null>(null)
  const tableInstance = useRef<Tabulator | any>(null)
  const [tableInitialized, setTableInitialized] = useState(false)
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined)
  const [traderFilter, setTraderFilter] = useState<string>('')
  const [customerFilter, setCustomerFilter] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [showFilters, setShowFilters] = useState(false)
  const [dataVersion, setDataVersion] = useState(0) // Add version tracking
  const { cancelSampleRequest } = useSampleApiMethods();

  // Handle cancel sample
  const handleCancelSample = async (sampleId: number) => {
    if (window.confirm('Are you sure you want to cancel this sample request?')) {
      try {
        if (onCancelSample) {
          await onCancelSample(sampleId)
        } else {
          await cancelSampleRequest(sampleId)
        }
        refreshData() // Refresh the table data
      } catch (error) {
        console.error('Error canceling sample:', error)
        alert('Failed to cancel sample. Please try again.')
      }
    }
  }

  // Safely check if data exists and has length
  const hasData = filteredData && Array.isArray(filteredData) && filteredData.length > 0

  // Track data changes and force reinitialization when needed
  useEffect(() => {
    if (data) {
      setDataVersion((prev) => prev + 1)
    }
  }, [data])

  // Function to properly destroy the table
  const destroyTable = React.useCallback(() => {
    if (tableInstance.current) {
      try {
        console.log('Destroying table...')
        tableInstance.current.destroy()
      } catch (e) {
        console.error('Error destroying table:', e)
      } finally {
        tableInstance.current = null
      }
    }
  }, [])

  const initializeTable = React.useCallback(() => {
    if (!tableRef.current || tableInstance.current || !hasData || loading) {
      console.log('Skipping table initialization:', {
        hasTableRef: !!tableRef.current,
        hasTableInstance: !!tableInstance.current,
        hasData,
        loading,
      })
      return
    }

    try {
      console.log('Initializing table with', filteredData.length, 'items')

      // Ensure the table container has a defined height
      if (tableRef.current) {
        tableRef.current.style.minHeight = '600px'
        tableRef.current.style.height = 'auto'
      }

      // Format the data with Sri Lankan time

      tableInstance.current = new Tabulator(tableRef.current, {
        data: filteredData,
        layout: 'fitColumns', // Use fitColumns for better column stretching
        responsiveLayout: 'collapse',
        pagination: true,
        paginationSize: 20,
        paginationSizeSelector: [10, 20, 50, 100],
        movableColumns: true,
        resizableRows: true,
        printAsHtml: true,
        printConfig: {
          columnHeaders: true,
          columnGroups: true,
          rowGroups: true,
          columnCalcs: true,
          dataTree: true,
        },
        downloadConfig: {
          columnHeaders: true,
          columnGroups: true,
          rowGroups: true,
          columnCalcs: true,
          dataTree: true,
        },
        columns: [
          {
            title: 'Reference',
            field: 'name',
            sorter: 'string',
            headerFilter: 'input',
            headerFilterPlaceholder: 'Filter reference...',
            widthGrow: 2, // Stretch more
            minWidth: 120,
          },
          {
            title: 'Creation Date',
            field: 'create_date',
            hozAlign: 'left',
            headerSortStartingDir: 'desc',
            sorter: (a: any, b: any) => {
              const ta = parseToDate(a)?.getTime() ?? 0;
              const tb = parseToDate(b)?.getTime() ?? 0;
              return ta - tb;
            },
            formatter: (cell: any) => {
              const v = cell.getValue();
              return `<span>${formatColomboMMM(v)}</span>`;
            },
            widthGrow: 2,
            minWidth: 140,
          },
          {
            title: 'Customer',
            field: 'customer_name',
            widthGrow: 3, // Stretch more
            minWidth: 160,
            formatter: (cell) => {
              const value = cell.getValue()
              return `<div style="white-space: normal; line-height: 1.3; word-wrap: break-word;">${value || 'N/A'}</div>`
            },
            sorter: 'string',
            hozAlign: 'left',
            tooltip: true,
            headerFilter: 'input',
            headerFilterPlaceholder: 'Filter customer...',
          },
          {
            title: 'Trader',
            field: 'requesting_user_email',
            sorter: 'string',
            hozAlign: 'left',
            widthGrow: 2,
            minWidth: 120,
            formatter: function (cell) {
              const email = cell.getValue()
              if (!email) return '<span style="color: #999;">N/A</span>'
              const username = email.split('@')[0]
              const displayName = username.replace(/[._-]/g, ' ').toUpperCase()
              return `<span style="font-weight: 500;">${displayName}</span>`
            },
            tooltip: function (e, cell) {
              return cell.getValue() || 'No trader assigned'
            },
            headerFilter: 'input',
            headerFilterPlaceholder: 'Filter trader...',
          },
          {
            title: 'Sample Type',
            field: 'sample_type',
            sorter: 'string',
            hozAlign: 'center',
            widthGrow: 2,
            minWidth: 110,
            formatter: function (cell) {
              const value = cell.getValue()
              return `<span style="text-transform: capitalize; font-weight: 500;">${value || 'N/A'}</span>`
            },
          },
          {
            title: 'Total Samples',
            field: 'total_lines',
            sorter: 'number',
            hozAlign: 'center',
            widthGrow: 1,
            minWidth: 90,
            formatter: function (cell) {
              const value = cell.getValue()
              return `<span style="font-weight: 600; color: #875A7B;">${value || 0}</span>`
            },
          },
          {
            title: 'Status',
            field: 'status',
            sorter: 'string',
            hozAlign: 'center',
            widthGrow: 2,
            minWidth: 110,
            formatter: (cell) => {
              const container = document.createElement('div')
              const root = createRoot(container)
              root.render(<StatusBadge status={cell.getValue()} />)
              return container
            },
          },
        ],
        initialSort: [{ column: 'create_date', dir: 'desc' }],
        rowFormatter: function (row) {
          row.getElement().style.cursor = 'pointer'
        },
      })

      // Add row click event listener
      tableInstance.current.on('rowClick', (e: any, row: any) => {
        const rowData = row.getData() as Sample
        // Save current page before navigation to sessionStorage
        const page = tableInstance.current.getPage()
        sessionStorage.setItem('sampleTablePage', page.toString())
        router.push(`/sample/${rowData.id}`)
      })

      // Add table ready event
      tableInstance.current.on('tableBuilt', () => {
        console.log('Table built successfully')
        setTableInitialized(true)
        // Restore the previous page after table is built from sessionStorage
        const savedPage = sessionStorage.getItem('sampleTablePage')
        if (savedPage && parseInt(savedPage) > 1) {
          setTimeout(() => {
            tableInstance.current?.setPage(parseInt(savedPage))
            // Clear the saved page after restoring
            sessionStorage.removeItem('sampleTablePage')
          }, 100)
        }
      })
    } catch (error) {
      console.error('Error initializing table:', error)
      setTableInitialized(false)
    }
  }, [filteredData, hasData, loading, router])

  // Destroy and reinitialize table when data version changes
  useEffect(() => {
    if (dataVersion > 1) {
      // Skip initial render
      destroyTable()
      setTableInitialized(false)
    }
  }, [dataVersion, destroyTable])

  // Initialize table when conditions are met
  useEffect(() => {
    if (hasData && tableRef.current && !tableInitialized && !loading) {
      const timer = setTimeout(() => {
        initializeTable()
      }, 200) // Increased delay for better reliability
      return () => clearTimeout(timer)
    }
  }, [dataVersion, hasData, initializeTable, loading, tableInitialized])

  const applySearchFilter = (query: string) => {
    if (!tableInstance.current) return

    if (query) {
      tableInstance.current.setFilter([
        [
          { field: 'name', type: 'like', value: query },
          { field: 'customer_name', type: 'like', value: query },
          { field: 'status', type: 'like', value: query },
          { field: 'requesting_user_email', type: 'like', value: query },
        ],
      ])
    } else {
      tableInstance.current.clearFilter(true)
      applyAllFilters()
    }
  }

  const applyAllFilters = React.useCallback(() => {
    if (!tableInstance.current) return
    tableInstance.current.clearFilter(true)
    const filters = []

    if (searchQuery) {
      filters.push([
        { field: 'name', type: 'like', value: searchQuery },
        { field: 'customer_name', type: 'like', value: searchQuery },
        { field: 'status', type: 'like', value: searchQuery },
        { field: 'requesting_user_email', type: 'like', value: searchQuery },
      ])
    }
    if (dateFilter) {
      const target = ymdColombo(dateFilter);
      tableInstance.current.addFilter((row: any) => {
        const raw = row.getData()?.create_date;
        const d = parseToDate(raw);
        return d ? ymdColombo(d) === target : false;
      });
    }

    if (traderFilter && traderFilter !== 'all') {
      filters.push([
        { field: 'requesting_user_email', type: 'like', value: traderFilter },
      ])
    }
    if (customerFilter && customerFilter !== 'all') {
      filters.push([
        { field: 'customer_name', type: 'like', value: customerFilter },
      ])
    }
    if (statusFilter && statusFilter !== 'all') {
      filters.push([{ field: 'status', type: '=', value: statusFilter }])
    }

    if (filters.length > 0) {
      filters.forEach((filterGroup) => {
        tableInstance.current.addFilter(filterGroup, 'or')
      })
    }
  }, [customerFilter, dateFilter, searchQuery, statusFilter, traderFilter])

  useEffect(() => {
    if (tableInstance.current && tableInitialized) {
      applyAllFilters()
    }
  }, [
    searchQuery,
    dateFilter,
    traderFilter,
    customerFilter,
    statusFilter,
    tableInitialized,
    applyAllFilters,
  ])

  const resetFilters = () => {
    setDateFilter(undefined)
    setTraderFilter('')
    setCustomerFilter('')
    setStatusFilter('')
    if (tableInstance.current && tableInitialized) {
      tableInstance.current.clearFilter(true)
      if (searchQuery) {
        applySearchFilter(searchQuery)
      }
    }
  }

  // Clean up on unmount
  useEffect(() => {
    return () => {
      destroyTable()
      setTableInitialized(false)
    }
  }, [destroyTable])

  // Safe array operations with fallbacks
  const uniqueCustomers = React.useMemo(() => {
    if (!data || !Array.isArray(data)) return []
    return Array.from(
      new Set(data.map((item) => item.customer?.name).filter(Boolean)),
    )
  }, [data])

  const uniqueStatuses = React.useMemo(() => {
    if (!data || !Array.isArray(data)) return []
    return Array.from(new Set(data.map((item) => item.status).filter(Boolean)))
  }, [data])

  // Handler for successful sample creation
  const handleSampleSuccess = () => {
    console.log('Sample created successfully, refreshing data...')
    destroyTable()
    setTableInitialized(false)
    refreshData()
  }

  return (
    <div>
      {/* Heading */}
      <div className="flex items-center space-x-3 rounded-t-md bg-[#875A7B] p-4 text-left text-white">
        <Image
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-XUWqp10SrqLFPpCq4p2mXus0hcvi8O.png"
          alt="Tea Tang Logo"
          width={40}
          height={40}
          unoptimized
          className="h-10 w-10 object-contain"
        />
        <div>
          <p className="text-2xl font-bold">Sample Inquiry Management System</p>
        </div>
      </div>

      {/* Controls */}
      <div className="mb-4 flex items-center justify-between rounded-b-md border-x border-b border-[#875A7B]/20 bg-white p-4">
        <div className="flex items-center justify-center gap-7">
          <NewSampleDialog
            length={data?.length || 0}
            onSuccess={handleSampleSuccess}
          />
          <h1 className="font-bold text-[#875A7B]">
            Samples ({data?.length || 0})
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {/* Search bar */}
          <div className="flex w-64 flex-row gap-2 rounded-md border-2 border-[#875A7B]/20 px-4 py-2 outline-2">
            <Search className="text-[#875A7B]" />
            <input
              className="w-full outline-none"
              placeholder="Search samples..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Filter button */}
          <Popover open={showFilters} onOpenChange={setShowFilters}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={`flex items-center gap-1 ${showFilters ? 'border-[#875A7B] bg-[#875A7B]/10' : 'border-[#875A7B]/20'} text-[#875A7B] hover:bg-[#875A7B]/10`}
              >
                <Filter className="h-4 w-4" />
                <span>Filter</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 border-[#875A7B]/20 p-4">
              <div className="space-y-4">
                <h3 className="font-medium text-[#875A7B]">Filter Samples</h3>

                {/* Date filter */}
                <div className="space-y-2">
                  <Label className="text-[#875A7B]">Creation Date</Label>
                  <div className="flex gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={`w-full justify-start border-[#875A7B]/20 text-left font-normal ${!dateFilter ? 'text-muted-foreground' : ''}`}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {dateFilter
                            ? format(dateFilter, 'PPP')
                            : 'Select date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto border-[#875A7B]/20 p-0">
                        <Calendar
                          mode="single"
                          selected={dateFilter}
                          onSelect={setDateFilter}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    {dateFilter && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDateFilter(undefined)}
                        className="h-10 w-10 text-[#875A7B]"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>

                {/* Status filter */}
                <div className="space-y-2">
                  <Label className="text-[#875A7B]">Status</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="border-[#875A7B]/20">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      {uniqueStatuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status.charAt(0).toUpperCase() +
                            status.slice(1).toLowerCase()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Filter actions */}
                <div className="flex justify-between pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={resetFilters}
                    className="border-[#875A7B]/20 text-[#875A7B] hover:bg-[#875A7B]/10"
                  >
                    Reset
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setShowFilters(false)}
                    className="bg-[#875A7B] text-white hover:bg-[#875A7B]/90"
                  >
                    Apply Filters
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Active filters display */}
      {(dateFilter || traderFilter || customerFilter || statusFilter) && (
        <div className="mb-4 flex flex-wrap gap-2 px-4">
          <span className="text-sm font-medium text-[#875A7B]">
            Active filters:
          </span>
          {dateFilter && (
            <Badge
              variant="outline"
              className="flex items-center gap-1 border-[#875A7B]/20 bg-[#875A7B]/5 text-[#875A7B]"
            >
              <span>Date: {format(dateFilter, 'PPP')}</span>
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => setDateFilter(undefined)}
              />
            </Badge>
          )}
          {traderFilter && (
            <Badge
              variant="outline"
              className="flex items-center gap-1 border-[#875A7B]/20 bg-[#875A7B]/5 text-[#875A7B]"
            >
              <span>Trader: {traderFilter}</span>
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => setTraderFilter('')}
              />
            </Badge>
          )}
          {customerFilter && (
            <Badge
              variant="outline"
              className="flex items-center gap-1 border-[#875A7B]/20 bg-[#875A7B]/5 text-[#875A7B]"
            >
              <span>Customer: {customerFilter}</span>
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => setCustomerFilter('')}
              />
            </Badge>
          )}
          {statusFilter && (
            <Badge
              variant="outline"
              className="flex items-center gap-1 border-[#875A7B]/20 bg-[#875A7B]/5 text-[#875A7B]"
            >
              <span>
                Status:{' '}
                {statusFilter.charAt(0).toUpperCase() +
                  statusFilter.slice(1).toLowerCase()}
              </span>
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => setStatusFilter('')}
              />
            </Badge>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            className="h-6 px-2 py-0 text-[#875A7B] hover:bg-[#875A7B]/10"
          >
            Clear all
          </Button>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <LoadingSpinner />
      ) : !hasData ? (
        <div className="flex min-h-[400px] items-center justify-center rounded-md border border-[#875A7B]/20 bg-white">
          <div className="flex flex-col items-center gap-2 p-8 text-center">
            <div className="mb-4 text-6xl text-gray-400">📋</div>
            <h3 className="text-lg font-medium text-gray-900">
              No samples found
            </h3>
            <p className="text-gray-500">
              Get started by creating your first sample inquiry.
            </p>
          </div>
        </div>
      ) : (
        <div
          ref={tableRef}
          className="min-h-[400px] cursor-pointer overflow-hidden rounded-md border border-[#875A7B]/20 bg-white"
          style={{
            boxShadow:
              '0 1px 3px 0 rgba(135, 90, 123, 0.1), 0 1px 2px 0 rgba(135, 90, 123, 0.06)',
          }}
        />
      )}
    </div>
  )
}

export default SampleTable
