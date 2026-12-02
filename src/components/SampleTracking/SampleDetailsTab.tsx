'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Filter,
  X,
  RefreshCw,
  SendHorizonal,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import type { Sample } from '@/app/types/sample'
import { cn } from '@/lib/utils'
import { useSampleApiMethods } from '@/hooks/useSampleApiMethods'
import Home from '@/components/SampleTracking/gatePass/Home'

interface SampleDetailsTabProps {
  sampleData: Sample
  sampleLines: any[]
  updateLocalSampleLine: (id: string, field: string, value: any) => void
  onSendRequest: (id: string) => void
  onMarkAsDone: (id: string) => void
  onReRequest: (id: string) => void
  onBulkSendRequest?: (ids: string[]) => void
  onBulkMarkAsDone?: (ids: string[]) => void
}

export function SampleDetailsTab({
  sampleData,
  sampleLines,
  updateLocalSampleLine,
  onSendRequest,
  onMarkAsDone,
  onReRequest,
  onBulkSendRequest,
  onBulkMarkAsDone,
}: SampleDetailsTabProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selectedRows, setSelectedRows] = useState<string[]>([])
  const [filters, setFilters] = useState({
    name: '',
    description: '',
    location: '',
    status: '',
  })
  const [isSendingBulk, setIsSendingBulk] = useState(false)
  const [isMarkingDoneBulk, setIsMarkingDoneBulk] = useState(false)
  const [bulkShipmentWeight, setBulkShipmentWeight] = useState<string>('')
  const [showGatepassModal, setShowGatepassModal] = useState(false)
  const [selectedSampleData, setSelectedSampleData] = useState<any>(null)

  // Prepare table data
  const tableData = useMemo(
    () =>
      sampleLines.map((sample) => ({
        ...sample,
        editable: !sample.store_stat || sample.store_stat === 'Draft',
      })),
    [sampleLines],
  )
  const { createCancel } = useSampleApiMethods()

  // Apply filters
  const filteredData = useMemo(() => {
    return tableData.filter((item) => {
      const nameMatch =
        item.name?.toLowerCase().includes(filters.name.toLowerCase()) ||
        !filters.name

      const descMatch =
        item.description
          ?.toLowerCase()
          .includes(filters.description.toLowerCase()) || !filters.description

      const locationMatch =
        !filters.location || item.location === filters.location

      const statusMatch = !filters.status || item.line_status === filters.status

      return nameMatch && descMatch && locationMatch && statusMatch
    })
  }, [tableData, filters])

  // Apply pagination
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    return filteredData.slice(startIndex, startIndex + pageSize)
  }, [filteredData, currentPage, pageSize])

  const totalPages = Math.ceil(filteredData.length / pageSize)

  // Get eligible rows for bulk operations by location and status
  const eligibleForBulkOperations = useMemo(() => {
    // Group selected rows by location and operation
    const grouped = {
      o2_request: [] as string[], // O2 items that can be requested
      tea_room_done: [] as string[], // Tea Room items that can be marked as done
    }

    selectedRows.forEach((id) => {
      const row = sampleLines.find((line) => line.id === id)
      if (!row) return

      const location = row.location || ''
      const status = row.line_status?.toLowerCase() || ''

      // For O2: Items with 'request' status that can be sent
      if (location === 'o2' && status === 'request') {
        grouped.o2_request.push(id)
      }
      // For Tea Room: Items with 'request', 'sent', or 'recieved' status that can be marked done, but NOT 'done' or 'cancelled'
      else if (
        location === 'tea_room' &&
        (status === 'request' || status === 'sent' || status === 'recieved') &&
        status !== 'done' &&
        status !== 'cancelled'
      ) {
        grouped.tea_room_done.push(id)
      }
    })

    return grouped
  }, [selectedRows, sampleLines])

  // Compute status and location filters
  const statusOptions = useMemo(() => {
    const statusSet = new Set<string>()
    tableData.forEach((item) => {
      if (item.line_status) {
        statusSet.add(item.line_status)
      }
    })

    return Array.from(statusSet).map((status) => ({
      value: status,
      label:
        status === 'request'
          ? 'Requested'
          : status === 'sent'
            ? 'Sent'
            : status === 'done'
              ? 'Done'
              : status === 'cancelled'
                ? 'Cancelled'
                : status,
    }))
  }, [tableData])

  const locationOptions = useMemo(() => {
    const locationSet = new Set<string>()
    tableData.forEach((item) => {
      if (item.location) {
        locationSet.add(item.location)
      }
    })

    return Array.from(locationSet).map((location) => ({
      value: location,
      label:
        location === 'o2'
          ? 'O2'
          : location === 'tea_room'
            ? 'Tea Room'
            : location,
    }))
  }, [tableData])

  const handleFilterChange = (field: string, value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value }))
    setCurrentPage(1) // Reset to first page when filtering
  }

  const handleCellEdit = (id: string, field: string, value: any) => {
    updateLocalSampleLine(id, field, value)
  }

  const clearFilters = () => {
    setFilters({
      name: '',
      description: '',
      location: '',
      status: '',
    })
    setCurrentPage(1)
  }

  // Check if a row can be selected (done status items cannot be selected)
  // Update the canSelectRow function to exclude both 'done' and 'sent' statuses
  const canSelectRow = (row: any) => {
    return row.line_status !== 'done' && row.line_status !== 'sent'
  }

  // In the toggleRowSelection function, check for both 'done' and 'sent' statuses
  const toggleRowSelection = (rowId: string) => {
    // Get the row data
    const row = sampleLines.find((line) => line.id === rowId)

    // If status is "done" or "sent", don't allow selection
    if (row?.line_status === 'done' || row?.line_status === 'sent') {
      return
    }

    setSelectedRows((prev) => {
      const isSelected = prev.includes(rowId)
      if (isSelected) {
        return prev.filter((id) => id !== rowId)
      } else {
        return [...prev, rowId]
      }
    })
  }

  // Toggle all rows on the current page - with validation
  const toggleAllPageRows = (checked: boolean) => {
    if (checked) {
      // Add all selectable rows from current page
      const selectablePageIds = paginatedData
        .filter((row) => canSelectRow(row))
        .map((row) => row.id)

      setSelectedRows((prev) => {
        // Create a new array with all previous selections
        const newSelection = [...prev]

        // Add any page IDs that aren't already selected
        selectablePageIds.forEach((id) => {
          if (!newSelection.includes(id)) {
            newSelection.push(id)
          }
        })

        return newSelection
      })
    } else {
      // Remove all rows from current page
      const pageIds = paginatedData.map((row) => row.id)
      setSelectedRows((prev) => prev.filter((id) => !pageIds.includes(id)))
    }
  }

  // Handle bulk operations
  const handleBulkLocationChange = (location: string) => {
    if (selectedRows.length === 0) return

    selectedRows.forEach((rowId) => {
      updateLocalSampleLine(rowId, 'location', location)
    })
  }

  // Handle bulk shipment weight change
  const handleBulkShipmentWeightChange = () => {
    if (selectedRows.length === 0 || !bulkShipmentWeight.trim()) return

    const weight = parseInt(bulkShipmentWeight)
    if (isNaN(weight) || weight < 0) return

    // Validate against each row's maximum quantity
    const validationErrors: string[] = []
    let updatedCount = 0

    selectedRows.forEach((rowId) => {
      const row = tableData.find((r) => r.id === rowId)
      if (row) {
        const maxWeight = parseInt(row.quantity) || 0
        if (weight > maxWeight) {
          validationErrors.push(
            `${row.name}: Max ${maxWeight}g (attempted ${weight}g)`,
          )
        } else {
          updateLocalSampleLine(rowId, 'shipment_weight', weight.toString())
          updatedCount++
        }
      }
    })

    if (validationErrors.length > 0) {
      alert(
        `Some items exceeded maximum weight:\n${validationErrors.join('\n')}\n\n${updatedCount} items were updated successfully.`,
      )
    }

    // Clear the bulk weight input after applying
    setBulkShipmentWeight('')
  }

  // Handle bulk send request
  const handleBulkSendRequest = async () => {
    const o2RequestIds = eligibleForBulkOperations.o2_request
    if (o2RequestIds.length === 0) return

    setIsSendingBulk(true)
    try {
      if (onBulkSendRequest) {
        // If parent component provides a bulk send function, use it
        await onBulkSendRequest(o2RequestIds)
      } else {
        // Otherwise, send requests one by one
        for (const rowId of o2RequestIds) {
          await onSendRequest(rowId)
        }
      }
      // Remove sent IDs from selection
      setSelectedRows((prev) => prev.filter((id) => !o2RequestIds.includes(id)))
    } catch (error) {
      console.error('Error in bulk send:', error)
    } finally {
      setIsSendingBulk(false)
    }
  }

  // Handle bulk mark as done
  const handleBulkMarkAsDone = async () => {
    // Prevent double invocation while already processing
    if (isMarkingDoneBulk) return
    const teaRoomIds = eligibleForBulkOperations.tea_room_done
    if (teaRoomIds.length === 0) return

    setIsMarkingDoneBulk(true)
    try {
      // Send just the sample request ID, not individual line IDs
      await onMarkAsDone(sampleData.id.toString())
      // Remove marked IDs from selection
      setSelectedRows((prev) => prev.filter((id) => !teaRoomIds.includes(id)))
      // Refresh the page to show updated data
      window.location.reload()
    } catch (error) {
      console.error('Error in bulk mark as done:', error)
    } finally {
      setIsMarkingDoneBulk(false)
    }
  }

  const renderStatus = (status: string) => {
    const statusMap: Record<string, { label: string; color: string }> = {
      request: {
        label: 'Requested',
        color: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
      },
      sent: {
        label: 'Sent',
        color: 'bg-blue-100 text-blue-800 border border-blue-200',
      },
      recieved: {
        label: 'Recieved',
        color: 'bg-orange-100 text-orange-800 border border-orange-200',
      },
      done: {
        label: 'Done',
        color: 'bg-green-100 text-green-800 border border-green-200',
      },
      cancelled: {
        label: 'Cancelled',
        color: 'bg-red-100 text-red-800 border border-red-200',
      },
    }
    const config = statusMap[status] || {
      label: status,
      color: 'bg-gray-100 text-gray-800 border border-gray-200',
    }

    return (
      <span
        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${config.color}`}
      >
        {config.label}
      </span>
    )
  }

  const ClickOnCancel = async (rowData: any) => {
    const id = rowData.id
    try {
      const data = await createCancel(id)
      console.log('Cancel response:', data)

      // Update local state to reflect the cancellation
      updateLocalSampleLine(id, 'line_status', 'cancelled')

      console.log('Successfully cancelled item:', id)
    } catch (error) {
      console.error('Error cancelling item:', error)
    }
  }

  const renderActionButton = (rowData: any) => {
    const currentSampleLine = sampleLines.find((line) => line.id === rowData.id)
    const requestLocation = currentSampleLine?.location || rowData.location
    const status = rowData.line_status

    // Show Generate Gatepass for items with done status
    if (status === 'done') {
      return (
        <Button
          size="sm"
          variant="outline"
          className="border-purple-500 px-3 py-1 text-xs font-medium text-purple-600 transition-all duration-200 hover:bg-purple-50"
          onClick={() => {
            console.log('Created')
            console.log('Opening Gatepass form with sample:', rowData)
            setSelectedSampleData(rowData)
            setShowGatepassModal(true)
          }}
        >
          Generate Gatepass
        </Button>
      )
    }

    // Show Mark Done for Tea Room items (that aren't already done)
    if (
      requestLocation === 'tea_room' &&
      status !== 'done' &&
      status !== 'cancelled'
    ) {
      return (
        <Button
          size="sm"
          variant="secondary"
          className="bg-green-600 px-3 py-1 text-xs font-medium text-white transition-all duration-200 hover:bg-green-700"
          onClick={() => onMarkAsDone(rowData.id)}
        >
          Mark Done
        </Button>
      )
    }

    // Show Send Request for O2 items that aren't sent or done
    if (requestLocation === 'o2' && status === 'request') {
      return (
        <Button
          size="sm"
          variant="default"
          className="bg-blue-600 px-3 py-1 text-xs font-medium text-white transition-all duration-200 hover:bg-blue-700"
          onClick={() => onSendRequest(rowData.id)}
        >
          Send Request
        </Button>
      )
    }

    // For other cases (like sent O2 items), show a disabled button
    if (
      requestLocation === 'o2' &&
      (status === 'sent' || status === 'Received')
    ) {
      return (
        <Button
          size="sm"
          variant="default"
          className="cursor-not-allowed bg-blue-600 px-3 py-1 text-xs font-medium text-white opacity-50 transition-all duration-200 hover:bg-blue-700"
          disabled={true}
        >
          Send Request
        </Button>
      )
    }

    // Fallback for any other cases
    return null
  }

  // Check if all rows on current page are selected
  const areAllPageRowsSelected =
    paginatedData.length > 0 &&
    paginatedData
      .filter((row) => canSelectRow(row))
      .every((row) => selectedRows.includes(row.id))

  // Check if some but not all rows are selected
  const areSomePageRowsSelected =
    paginatedData.some((row) => selectedRows.includes(row.id)) &&
    !areAllPageRowsSelected

  return (
    <>
      <Card className="flex h-full flex-col border bg-white shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-gray-900">
              Sample Details ({filteredData.length} items)
            </CardTitle>

            {selectedRows.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-gray-600">
                  {selectedRows.length} selected
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkLocationChange('o2')}
                  className="text-xs"
                >
                  Set to O2
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkLocationChange('tea_room')}
                  className="text-xs"
                >
                  Set to Tea Room
                </Button>

                {/* Only show this button if there are eligible O2 requests */}
                {eligibleForBulkOperations.o2_request.length > 0 && (
                  <Button
                    size="sm"
                    onClick={handleBulkSendRequest}
                    disabled={isSendingBulk}
                    className="flex items-center gap-1 bg-blue-600 text-xs text-white hover:bg-blue-700"
                  >
                    {isSendingBulk ? (
                      <span className="mr-1 inline-block animate-spin">⟳</span>
                    ) : (
                      <SendHorizonal className="h-3 w-3" />
                    )}
                    Send {eligibleForBulkOperations.o2_request.length} O2
                    Requests
                  </Button>
                )}

                {/* Only show this button if there are eligible Tea Room items */}
                {eligibleForBulkOperations.tea_room_done.length > 0 && (
                  <Button
                    size="sm"
                    onClick={handleBulkMarkAsDone}
                    disabled={isMarkingDoneBulk}
                    className="flex items-center gap-1 bg-green-600 text-xs text-white hover:bg-green-700"
                  >
                    {isMarkingDoneBulk ? (
                      <span className="mr-1 inline-block animate-spin">⟳</span>
                    ) : (
                      <CheckCircle2 className="h-3 w-3" />
                    )}
                    Mark {eligibleForBulkOperations.tea_room_done.length} Tea
                    Room as Done
                  </Button>
                )}

                {/* Bulk Shipment Weight Controls */}
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    value={bulkShipmentWeight}
                    onChange={(e) => setBulkShipmentWeight(e.target.value)}
                    placeholder="Weight (g)"
                    className="h-8 w-24 text-xs"
                    min="0"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleBulkShipmentWeightChange}
                    disabled={
                      !bulkShipmentWeight.trim() || selectedRows.length === 0
                    }
                    className="text-xs"
                    title="Set shipment weight for selected items (validates against max quantity per item)"
                  >
                    Set Weight
                  </Button>
                </div>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSelectedRows([])}
                  className="text-xs"
                >
                  Clear Selection
                </Button>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col overflow-hidden p-4 pt-0">
          {/* Enhanced Filters */}
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="min-w-[200px] flex-1">
              <Input
                placeholder="Filter by Sample Reference..."
                value={filters.name}
                onChange={(e) => handleFilterChange('name', e.target.value)}
                className="w-full"
              />
            </div>
            <div className="min-w-[200px] flex-1">
              <Input
                placeholder="Filter by Standard Code..."
                value={filters.description}
                onChange={(e) =>
                  handleFilterChange('description', e.target.value)
                }
                className="w-full"
              />
            </div>

            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-1"
              onClick={() => {
                // Toggle dropdown UI here if needed
              }}
            >
              <Filter className="h-4 w-4" />
              <span>Advanced Filters</span>
              {(filters.location || filters.status) && (
                <Badge variant="secondary" className="ml-1 font-normal">
                  {filters.location && filters.status ? '2' : '1'}
                </Badge>
              )}
            </Button>

            {(filters.name ||
              filters.description ||
              filters.location ||
              filters.status) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="gap-1 text-gray-500 hover:text-gray-700"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </Button>
              )}

            {(filters.location || filters.status) && (
              <div className="flex flex-wrap gap-1">
                {filters.location && (
                  <Badge variant="outline" className="bg-slate-50 text-xs">
                    Location:{' '}
                    {filters.location === 'o2'
                      ? 'O2'
                      : filters.location === 'tea_room'
                        ? 'Tea Room'
                        : filters.location}
                    <button
                      className="ml-1 hover:text-gray-700"
                      onClick={() => handleFilterChange('location', '')}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}

                {filters.status && (
                  <Badge variant="outline" className="bg-slate-50 text-xs">
                    Status:{' '}
                    {filters.status === 'request'
                      ? 'Requested'
                      : filters.status === 'sent'
                        ? 'Sent'
                        : filters.status === 'done'
                          ? 'Done'
                          : filters.status === 'cancelled'
                            ? 'Cancelled'
                            : filters.status}
                    <button
                      className="ml-1 hover:text-gray-700"
                      onClick={() => handleFilterChange('status', '')}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
              </div>
            )}
          </div>

          {/* Table */}
          <div className="flex-1 overflow-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]">
                    <Checkbox
                      checked={areAllPageRowsSelected}
                      className={cn(
                        areSomePageRowsSelected &&
                        !areAllPageRowsSelected &&
                        'opacity-50',
                      )}
                      onCheckedChange={(checked) =>
                        toggleAllPageRows(!!checked)
                      }
                      aria-label="Select all rows"
                    />
                  </TableHead>
                  <TableHead className="w-[180px]">Sample Reference</TableHead>
                  <TableHead className="w-[250px]">Standard Code</TableHead>
                  <TableHead className="w-[150px]">Sample Location</TableHead>
                  <TableHead className="w-[120px]">Weight (g)</TableHead>
                  <TableHead className="w-[140px]">
                    Shipment Weight (g)
                  </TableHead>
                  <TableHead className="w-[130px]">Status</TableHead>
                  <TableHead className="w-[150px]">Reference</TableHead>
                  <TableHead className="w-[150px]">Actions</TableHead>
                  <TableHead className="w-[150px]">Cancel</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="h-32 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-500">
                        <RefreshCw className="mb-2 h-8 w-8 opacity-30" />
                        <p>No samples found</p>
                        <p className="text-sm text-gray-400">
                          Try changing your filters
                        </p>
                        {(filters.name ||
                          filters.description ||
                          filters.location ||
                          filters.status) && (
                            <Button
                              variant="link"
                              size="sm"
                              onClick={clearFilters}
                              className="mt-2"
                            >
                              Clear all filters
                            </Button>
                          )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedData.map((row) => (
                    <TableRow
                      key={row.id}
                      className={
                        selectedRows.includes(row.id)
                          ? 'bg-slate-50'
                          : undefined
                      }
                    >
                      <TableCell className="p-2">
                        <Checkbox
                          checked={selectedRows.includes(row.id)}
                          onCheckedChange={() => toggleRowSelection(row.id)}
                          disabled={!canSelectRow(row)}
                          aria-label={`Select row ${row.id}`}
                          className={
                            row.line_status === 'done' ||
                              row.line_status === 'sent'
                              ? 'cursor-not-allowed opacity-50'
                              : ''
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <div className="p-2 font-semibold text-gray-800">
                          {row.name || 'N/A'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="p-2 text-gray-600">
                          {row.description || 'N/A'}
                        </div>
                      </TableCell>
                      <TableCell>
                        {row.line_status === 'request' ? (
                          <Select
                            value={row.location}
                            onValueChange={(value) =>
                              handleCellEdit(row.id, 'location', value)
                            }
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="o2">O2</SelectItem>
                              <SelectItem value="tea_room">Tea Room</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-gray-700">
                            {row.location === 'o2'
                              ? 'O2'
                              : row.location === 'tea_room'
                                ? 'Tea Room'
                                : row.location}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {row.editable ? (
                          <Input
                            type="number"
                            value={row.quantity || ''}
                            onChange={(e) =>
                              handleCellEdit(row.id, 'quantity', e.target.value)
                            }
                            className="w-full text-center font-mono"
                          />
                        ) : (
                          <div className="rounded border border-slate-200 bg-slate-50 p-2 text-center font-mono text-gray-800">
                            {row.quantity ? `${row.quantity}g` : '0g'}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {row.editable ? (
                          <Input
                            type="number"
                            value={row.shipment_weight || ''}
                            onChange={(e) => {
                              const value = parseInt(e.target.value) || 0
                              const maxWeight = parseInt(row.quantity) || 0
                              if (value > maxWeight) {
                                // Show validation message
                                e.target.style.borderColor = '#dc2626'
                                e.target.title = `Maximum weight is ${maxWeight}g`
                              } else {
                                e.target.style.borderColor = ''
                                e.target.title = ''
                                handleCellEdit(
                                  row.id,
                                  'shipment_weight',
                                  e.target.value,
                                )
                              }
                            }}
                            className="w-full text-center font-mono"
                            placeholder={`Max: ${row.quantity || 0}g`}
                            max={row.quantity || 0}
                          />
                        ) : (
                          <div className="rounded border border-slate-200 bg-slate-50 p-2 text-center font-mono text-gray-800">
                            {row.shipment_weight
                              ? `${row.shipment_weight}g`
                              : '0g'}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>{renderStatus(row.line_status)}</TableCell>
                      <TableCell>
                        {row.editable ? (
                          <Input
                            value={row.notes || ''}
                            onChange={(e) =>
                              handleCellEdit(row.id, 'notes', e.target.value)
                            }
                            className="w-full"
                            placeholder="No reference"
                          />
                        ) : (
                          <div className="p-2 text-gray-600">
                            {row.notes || 'No reference'}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center space-x-1">
                          {renderActionButton(row)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={row.line_status === 'cancelled'}
                          className="border-orange-500 px-3 py-1 text-xs font-medium text-orange-600 transition-all duration-200 hover:bg-orange-50 disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-100 disabled:text-gray-400"
                          onClick={() => ClickOnCancel(row)}
                        >
                          Cancel
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Rows per page:</span>
              <Select
                value={pageSize.toString()}
                onValueChange={(value) => {
                  setPageSize(Number(value))
                  setCurrentPage(1)
                }}
              >
                <SelectTrigger className="w-[70px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                Page {currentPage} of {totalPages || 1} ({filteredData.length}{' '}
                total)
              </span>
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1 || totalPages === 0}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage === totalPages || totalPages === 0}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gatepass Modal */}
      {showGatepassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="relative max-h-[90vh] w-full max-w-4xl overflow-auto rounded-lg bg-white shadow-lg">
            <button
              onClick={() => {
                setShowGatepassModal(false)
                setSelectedSampleData(null)
              }}
              className="absolute right-4 top-4 z-10 rounded-full bg-gray-200 p-2 hover:bg-gray-300"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="p-6">
              <Home sampleLines={sampleLines} />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
