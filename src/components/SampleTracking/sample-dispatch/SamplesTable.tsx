'use client'
import React, { useState, useRef, useCallback, useEffect } from 'react'
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ChevronDown as SortDown,
  Search,
  Printer,
  Calendar,
  Package,
  User,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  Minus,
  PrinterIcon,
  Expand,
  Shrink,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Card, CardContent } from '@/components/ui/card'
import { TransformedSample } from '@/app/(sample_dispatch)/store-monitor/page'



type SortField =
  | 'creation_date'
  | 'product_display_name'
  | 'description'
  | 'quantity'
  | 'sample_type'
  | 'requesting_user_email'
  | 'status'

type SortDirection = 'asc' | 'desc'

interface SamplesTableProps {
  isGroup?: any
  setIsGroup?: any
  paginatedGroups: Record<string, TransformedSample[]>
  collapsedGroups: string[]
  toggleGroup: (groupName: string) => void
  selectedSamples: number[]
  toggleSampleSelection: (sampleId: number) => void
  allVisibleSelected: boolean
  toggleSelectAll: () => void
  visiblePendingSamples: TransformedSample[]
  sortField: SortField
  sortDirection: SortDirection
  handleSort: (field: SortField) => void
  handleSingleSampleUpdate: (sample: TransformedSample) => void
  handleBlendPrintClick: (sample: TransformedSample) => void
  getDisplayStatus: (status: string) => string
  getSampleTypeDisplay: (type: string) => string
  formatUserDisplay: (email: string) => string
  filteredSamples: TransformedSample[]
  selectAllInGroup: (groupName: string) => void
  deselectAllInGroup: (groupName: string) => void
  isAllGroupSelected: (groupName: string) => boolean
  isGroupPartiallySelected: (groupName: string) => boolean
  toggleGroupSelection: (groupName: string) => void
}

export default function SamplesTable({
  isGroup,
  setIsGroup,
  paginatedGroups,
  collapsedGroups,
  toggleGroup,
  selectedSamples,
  toggleSampleSelection,
  allVisibleSelected,
  toggleSelectAll,
  visiblePendingSamples,
  sortField,
  sortDirection,
  handleSort,
  handleSingleSampleUpdate,
  handleBlendPrintClick,
  getDisplayStatus,
  getSampleTypeDisplay,
  formatUserDisplay,
  filteredSamples,
  selectAllInGroup,
  deselectAllInGroup,
  isAllGroupSelected,
  isGroupPartiallySelected,
  toggleGroupSelection,
}: SamplesTableProps) {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null)
  const [pendingGroupPrint, setPendingGroupPrint] = useState<any>(null)

  const [columnWidths, setColumnWidths] = useState({
    date: 120,
    product: 180,
    lot: 100,
    weight: 80,
    garden: 90,
    invoice: 90,
    type: 80,
    user: 100,
    notes: 80,
    status: 90,
  })

  const [isResizing, setIsResizing] = useState<string | null>(null)
  const [startX, setStartX] = useState(0)
  const [startWidth, setStartWidth] = useState(0)

  useEffect(() => {
    if (isGroup && pendingGroupPrint) {
      console.log('Processing pending group print:', pendingGroupPrint)
      handleBlendPrintClick(pendingGroupPrint)
      setPendingGroupPrint(null)
    }
  }, [isGroup, pendingGroupPrint, handleBlendPrintClick])

  const allGroupsExpanded =
    Object.keys(paginatedGroups).length > 0 &&
    Object.keys(paginatedGroups).every(
      (groupName) => !collapsedGroups.includes(groupName),
    )

  const toggleAllGroups = () => {
    if (allGroupsExpanded) {
      Object.keys(paginatedGroups).forEach((groupName) => {
        if (!collapsedGroups.includes(groupName)) {
          toggleGroup(groupName)
        }
      })
    } else {
      Object.keys(paginatedGroups).forEach((groupName) => {
        if (collapsedGroups.includes(groupName)) {
          toggleGroup(groupName)
        }
      })
    }
  }

  const handleMouseDown = useCallback(
    (e: React.MouseEvent, columnKey: string) => {
      e.preventDefault()
      setIsResizing(columnKey)
      setStartX(e.clientX)
      setStartWidth(columnWidths[columnKey as keyof typeof columnWidths])
    },
    [columnWidths],
  )

  function formatColomboMMM(value: string | number | Date) {
    try {
      if (
        typeof value === 'string' &&
        /\w{3} \d{1,2}, \d{4}, \d{1,2}:\d{2} [AP]M/.test(value)
      ) {
        const parts = value.match(
          /(\w{3}) (\d{1,2}), (\d{4}), (\d{1,2}):(\d{2}) ([AP])M/,
        )
        if (parts) {
          const monthMap: Record<string, number> = {
            Jan: 0,
            Feb: 1,
            Mar: 2,
            Apr: 3,
            May: 4,
            Jun: 5,
            Jul: 6,
            Aug: 7,
            Sep: 8,
            Oct: 9,
            Nov: 10,
            Dec: 11,
          }

          const month = monthMap[parts[1]]
          const day = parseInt(parts[2], 10)
          const year = parseInt(parts[3], 10)
          let hour = parseInt(parts[4], 10)
          const minute = parseInt(parts[5], 10)
          const isPM = parts[6] === 'P'

          if (isPM && hour < 12) hour += 12
          if (!isPM && hour === 12) hour = 0

          const localDate = new Date(year, month, day, hour, minute)
          const sriLankaDate = new Date(
            localDate.getTime() + (5 * 60 + 30) * 60 * 1000,
          )

          return new Intl.DateTimeFormat('en-LK', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          }).format(sriLankaDate)
        }
      }

      const date = new Date(value)
      if (isNaN(date.getTime())) return 'Invalid Date'

      const sriLankaDate = new Date(date.getTime() + (5 * 60 + 30) * 60 * 1000)

      return new Intl.DateTimeFormat('en-LK', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(sriLankaDate)
    } catch (error) {
      console.error('Error formatting date to Colombo time:', error)
      return typeof value === 'string' ? value : 'Invalid Date'
    }
  }

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizing) return

      const diff = e.clientX - startX
      const newWidth = Math.max(60, Math.min(400, startWidth + diff))

      setColumnWidths((prev) => ({
        ...prev,
        [isResizing]: newWidth,
      }))
    },
    [isResizing, startX, startWidth],
  )

  const handleMouseUp = useCallback(() => {
    setIsResizing(null)
  }, [])

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)

      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isResizing, handleMouseMove, handleMouseUp])

  const getSortIcon = (field: SortField) => {
    if (sortField !== field)
      return (
        <ChevronUp className="h-3 w-3 text-gray-400 opacity-0 group-hover:opacity-50" />
      )
    return sortDirection === 'asc' ? (
      <ChevronUp className="h-3 w-3 text-[#875A7B]" />
    ) : (
      <SortDown className="h-3 w-3 text-[#875A7B]" />
    )
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'done':
        return <CheckCircle className="h-3 w-3 text-green-600" />
      case 'sent':
      case 'request':
        return <Clock className="h-3 w-3 text-[#875A7B]" />
      default:
        return <AlertCircle className="h-3 w-3 text-gray-400" />
    }
  }

  const getGroupCheckboxState = (groupName: string) => {
    const groupSamples = paginatedGroups[groupName] || []
    const selectableGroupSamples = groupSamples.filter(
      (sample) => sample.status !== 'done',
    )

    if (selectableGroupSamples.length === 0) {
      return { checked: false, indeterminate: false }
    }

    const allSelected = isAllGroupSelected(groupName)
    const partiallySelected = isGroupPartiallySelected(groupName)

    return {
      checked: allSelected,
      indeterminate: partiallySelected && !allSelected,
    }
  }

  const getSelectedSamplesInGroup = (groupName: string) => {
    const groupSamples = paginatedGroups[groupName] || []
    return groupSamples.filter((sample) => selectedSamples.includes(sample.id))
  }

  const getGroupMetadata = (samples: TransformedSample[]) => {
    if (samples.length === 0)
      return { user: 'N/A', date: 'N/A', customer: 'N/A' }

    const firstSample = samples[0]
    return {
      user: formatUserDisplay(firstSample.requesting_user_email),
      date: formatColomboMMM(firstSample.creation_date),
      customer: firstSample?.originalData.customer_name || 'N/A',
    }
  }

  const getGroupPercentage = (groupName: string) => {
    const groupSamples = paginatedGroups[groupName] || []

    // Calculate percentage of samples with product_location === false in this group
    const samplesWithFalseLocation = groupSamples.filter(
      (sample) => sample.originalData?.product_location === true,
    ).length

    const locationPercentage =
      groupSamples.length > 0
        ? Math.round((samplesWithFalseLocation / groupSamples.length) * 100)
        : 0

    return locationPercentage
  }

  const handlePrintAllInGroup = (groupName: string) => {
    const selectedInGroup = getSelectedSamplesInGroup(groupName)
    // console.log(selectedInGroup)

    if (selectedInGroup.length === 0) {
      console.log('No selected samples in group')
      return
    }

    console.log('Selected samples in group:', selectedInGroup)

    setPendingGroupPrint(selectedInGroup)
    setIsGroup(true)
  }

  const ResizeHandle = ({ columnKey }: { columnKey: string }) => (
    <div
      className="absolute right-0 top-0 h-full w-2 cursor-col-resize bg-transparent transition-colors hover:bg-[#875A7B]/30"
      onMouseDown={(e) => handleMouseDown(e, columnKey)}
      style={{ zIndex: 10 }}
    />
  )

  const getRowClassName = (sample: TransformedSample) => {
    const isSelected = selectedSamples.includes(sample.id)
    const isHovered = hoveredRow === sample.id

    return `group border-b border-l-2 border-t transition-all duration-200 ${isSelected
        ? 'border-l-[#875A7B] bg-[#F3E6F0] text-[#875A7B] ring-1 ring-[#875A7B]/20'
        : 'border-l border-gray-200 bg-white hover:bg-[#F9F6F9]'
      } ${isHovered ? 'shadow-sm' : ''}`
  }

  const getLotCellClassName = (sample: TransformedSample) => {
    const hasNoLocation = sample.originalData?.product_location === false
    return hasNoLocation
      ? 'border-r border-gray-200 px-2 py-2 align-top bg-red-100 border-l-2 border-l-red-500'
      : 'border-r border-gray-200 px-2 py-2 align-top'
  }

  const getPercentage = (percentage: number): string => {
    if (percentage === 0) {
      return 'bg-red-500 text-white'
    } else if (percentage > 0 && percentage < 50) {
      return 'bg-yellow-500 text-white'
    } else if (percentage >= 50 && percentage < 100) {
      return 'bg-orange-500 text-white'
    } else if (percentage === 100) {
      return 'bg-green-500 text-white'
    }
    return 'bg-gray-500 text-white' // fallback
  }

  if (filteredSamples.length === 0) {
    return (
      <Card className="border border-[#875A7B]/20 shadow-sm">
        <CardContent className="py-16 text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#875A7B]/10">
            <Search className="h-10 w-10 text-[#875A7B]" />
          </div>
          <h3 className="mb-2 text-lg font-semibold text-gray-800">
            No samples found
          </h3>
          <p className="mx-auto max-w-sm text-sm text-gray-600">
            Try adjusting your search criteria or filters to find the samples
            you&apos;re looking for.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <TooltipProvider>
      <Card className="w-full border border-[#875A7B]/20 shadow-sm">
        <div className="border-b border-[#875A7B]/20 bg-gradient-to-r from-[#875A7B]/5 to-[#875A7B]/10 px-4 py-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Samples ({filteredSamples.length} total)
            </h2>
            <Button
              size="sm"
              variant="outline"
              onClick={toggleAllGroups}
              className="border-[#875A7B]/30 bg-white text-[#875A7B] hover:bg-[#875A7B]/10"
            >
              {allGroupsExpanded ? (
                <>
                  <Shrink className="mr-2 h-4 w-4" />
                  Collapse All
                </>
              ) : (
                <>
                  <Expand className="mr-2 h-4 w-4" />
                  Expand All
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="w-full">
          <table className="w-full border-collapse border border-gray-200">
            <thead>
              <tr className="border-b border-[#875A7B]/20 bg-gradient-to-r from-[#875A7B]/5 to-[#875A7B]/10">
                <th className="w-[50px] border-r border-gray-200 px-2 py-3 text-left">
                  <Checkbox
                    checked={allVisibleSelected}
                    onCheckedChange={toggleSelectAll}
                    disabled={visiblePendingSamples.length === 0}
                    className="border-2 border-[#875A7B]/40 data-[state=checked]:border-[#875A7B] data-[state=checked]:bg-[#875A7B]"
                  />
                </th>

                <th
                  className="group relative cursor-pointer px-2 py-3 text-left transition-all duration-200 hover:bg-[#875A7B]/10"
                  style={{ width: `${columnWidths.product}px` }}
                  onClick={() => handleSort('product_display_name')}
                >
                  <div className="flex items-center space-x-1 text-xs font-semibold uppercase tracking-wide text-[#875A7B]">
                    <Package className="h-3 w-3" />
                    <span>Product</span>
                    {getSortIcon('product_display_name')}
                  </div>
                  <ResizeHandle columnKey="product" />
                </th>

                <th
                  className="group relative cursor-pointer px-2 py-3 text-left transition-all duration-200 hover:bg-[#875A7B]/10"
                  style={{ width: `${columnWidths.lot}px` }}
                  onClick={() => handleSort('description')}
                >
                  <div className="flex items-center space-x-1 text-xs font-semibold uppercase tracking-wide text-[#875A7B]">
                    <FileText className="h-3 w-3" />
                    <span>Lot</span>
                    {getSortIcon('description')}
                  </div>
                  <ResizeHandle columnKey="lot" />
                </th>

                <th
                  className="group relative cursor-pointer px-2 py-3 text-left transition-all duration-200 hover:bg-[#875A7B]/10"
                  style={{ width: `${columnWidths.weight}px` }}
                  onClick={() => handleSort('quantity')}
                >
                  <div className="flex items-center space-x-1 text-xs font-semibold uppercase tracking-wide text-[#875A7B]">
                    <span>Weight</span>
                    {getSortIcon('quantity')}
                  </div>
                  <ResizeHandle columnKey="weight" />
                </th>

                <th
                  className="relative px-2 py-3 text-left"
                  style={{ width: `${columnWidths.garden}px` }}
                >
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#875A7B]">
                    Garden
                  </span>
                  <ResizeHandle columnKey="garden" />
                </th>

                <th
                  className="relative px-2 py-3 text-left"
                  style={{ width: `${columnWidths.invoice}px` }}
                >
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#875A7B]">
                    Invoice
                  </span>
                  <ResizeHandle columnKey="invoice" />
                </th>

                <th
                  className="group relative cursor-pointer px-2 py-3 text-left transition-all duration-200 hover:bg-[#875A7B]/10"
                  style={{ width: `${columnWidths.type}px` }}
                  onClick={() => handleSort('sample_type')}
                >
                  <div className="flex items-center space-x-1 text-xs font-semibold uppercase tracking-wide text-[#875A7B]">
                    <span>Type</span>
                    {getSortIcon('sample_type')}
                  </div>
                  <ResizeHandle columnKey="type" />
                </th>

                <th
                  className="relative px-2 py-3 text-left"
                  style={{ width: `${columnWidths.notes}px` }}
                >
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#875A7B]">
                    Notes
                  </span>
                  <ResizeHandle columnKey="notes" />
                </th>

                <th
                  className="group relative cursor-pointer px-2 py-3 text-left transition-all duration-200 hover:bg-[#875A7B]/10"
                  style={{ width: `${columnWidths.status}px` }}
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center space-x-1 text-xs font-semibold uppercase tracking-wide text-[#875A7B]">
                    <span>Status</span>
                    {getSortIcon('status')}
                  </div>
                  <ResizeHandle columnKey="status" />
                </th>

                <th className="w-[120px] px-2 py-3 text-center">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#875A7B]">
                    Actions
                  </span>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 bg-white">
              {Object.entries(paginatedGroups).map(([headerName, samples]) => {
                const groupCheckboxState = getGroupCheckboxState(headerName)
                const selectableGroupSamples = samples.filter(
                  (sample) => sample.status !== 'done',
                )
                const selectedInGroup = getSelectedSamplesInGroup(headerName)
                const hasSelectedSamples = selectedInGroup.length > 0
                const printableSamples = selectedInGroup.filter(
                  (sample) =>
                    sample.description && sample.description.trim() !== '',
                )
                const groupMetadata = getGroupMetadata(samples)

                return (
                  <React.Fragment key={headerName}>
                    <tr className="border-b border-t border-[#875A7B]/20 bg-gradient-to-r from-[#875A7B]/5 to-[#875A7B]/10">
                      <td className="border-r border-gray-200 px-2 py-2">
                        {selectableGroupSamples.length > 0 && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div
                                className="flex cursor-pointer items-center"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  toggleGroupSelection(headerName)
                                }}
                              >
                                <Checkbox
                                  checked={groupCheckboxState.checked}
                                  // @ts-expect-error - indeterminate is a valid prop
                                  indeterminate={
                                    groupCheckboxState.indeterminate
                                  }
                                  className="border-2 border-[#875A7B]/40 data-[state=checked]:border-[#875A7B] data-[state=checked]:bg-[#875A7B]"
                                />

                                {groupCheckboxState.indeterminate && (
                                  <Minus className="pointer-events-none absolute h-3 w-3 text-[#875A7B]" />
                                )}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              {groupCheckboxState.checked
                                ? 'Deselect all samples in group'
                                : groupCheckboxState.indeterminate
                                  ? 'Select all remaining samples in group'
                                  : 'Select all samples in group'}
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </td>

                      <td colSpan={11} className="px-2 py-2">
                        <div className="flex items-center justify-between rounded-md px-2 py-1 transition-all duration-200 hover:bg-white/50">
                          <div className="flex items-center gap-4">
                            <button
                              onClick={() => toggleGroup(headerName)}
                              className="group flex items-center space-x-2 text-left"
                            >
                              <div
                                className={`flex h-5 w-5 items-center justify-center rounded-full transition-all duration-200 ${collapsedGroups.includes(headerName)
                                    ? 'bg-[#875A7B]/20 text-[#875A7B]'
                                    : 'bg-[#875A7B] text-white'
                                  }`}
                              >
                                {collapsedGroups.includes(headerName) ? (
                                  <ChevronRight className="h-3 w-3" />
                                ) : (
                                  <ChevronDown className="h-3 w-3" />
                                )}
                              </div>
                              <h3 className="text-sm font-semibold text-gray-900">
                                {headerName}
                              </h3>
                            </button>

                            <div className="flex items-center gap-3 text-xs text-gray-600">
                              <div className="flex items-center gap-1">
                                <Users className="h-3 w-3 text-[#875A7B]" />
                                <span className="font-medium">
                                  {groupMetadata.customer}
                                </span>
                              </div>
                              <div className="h-3 w-px bg-gray-300" />
                              <div className="flex items-center gap-1">
                                <User className="h-3 w-3 text-[#875A7B]" />
                                <span>{groupMetadata.user}</span>
                              </div>
                              <div className="h-3 w-px bg-gray-300" />
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3 text-[#875A7B]" />
                                <span>{groupMetadata.date}</span>
                              </div>
                              <div className="h-3 w-px bg-gray-300" />
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3 text-[#875A7B]" />
                                <span>Availability </span>
                                <Badge
                                  className={getPercentage(
                                    getGroupPercentage(headerName),
                                  )}
                                >
                                  <span>
                                    {getGroupPercentage(headerName)} %
                                  </span>
                                </Badge>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3">
                            {hasSelectedSamples &&
                              printableSamples.length > 0 && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        handlePrintAllInGroup(headerName)
                                      }}
                                      className="h-6 border-green-200 bg-green-50 px-2 text-green-700 hover:border-green-300 hover:bg-green-100"
                                    >
                                      <PrinterIcon className="mr-1 h-3 w-3" />
                                      <span className="text-xs">
                                        Print All ({printableSamples.length})
                                      </span>
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    Print stickers for all selected samples in
                                    this group
                                  </TooltipContent>
                                </Tooltip>
                              )}

                            <Badge className="border-[#875A7B]/20 bg-[#875A7B]/10 px-2 py-0.5 text-xs text-[#875A7B]">
                              {
                                samples.filter((s) => s.status !== 'done')
                                  .length
                              }
                              /{samples.length}
                            </Badge>

                            {selectableGroupSamples.length > 0 && (
                              <Badge
                                variant="outline"
                                className={`text-xs ${groupCheckboxState.checked
                                    ? 'border-green-200 bg-green-50 text-green-700'
                                    : groupCheckboxState.indeterminate
                                      ? 'border-yellow-200 bg-yellow-50 text-yellow-700'
                                      : 'border-gray-200 bg-gray-50 text-gray-600'
                                  }`}
                              >
                                {groupCheckboxState.checked
                                  ? 'All Selected'
                                  : groupCheckboxState.indeterminate
                                    ? `${selectedInGroup.length} Selected`
                                    : 'None Selected'}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>

                    {!collapsedGroups.includes(headerName) &&
                      samples.map((sample) => (
                        <tr
                          key={sample.id}
                          className={getRowClassName(sample)}
                          onMouseEnter={() => setHoveredRow(sample.id)}
                          onMouseLeave={() => setHoveredRow(null)}
                        >
                          <td className="border-r border-gray-200 px-2 py-2 align-top">
                            <Checkbox
                              checked={selectedSamples.includes(sample.id)}
                              onCheckedChange={() =>
                                toggleSampleSelection(sample.id)
                              }
                              disabled={sample.status === 'done'}
                              className="border-2 border-[#875A7B]/40 data-[state=checked]:border-[#875A7B] data-[state=checked]:bg-[#875A7B]"
                            />
                          </td>

                          <td
                            className="border-r border-gray-200 px-2 py-2 align-top"
                            style={{ width: `${columnWidths.product}px` }}
                          >
                            <div className="break-words text-xs font-medium text-gray-900">
                              {sample.product_display_name}
                            </div>
                          </td>

                          <td
                            className={getLotCellClassName(sample)}
                            style={{ width: `${columnWidths.lot}px` }}
                          >
                            <div className="break-words font-mono text-xs text-gray-900">
                              {sample.description}
                            </div>
                          </td>

                          <td
                            className="border-r border-gray-200 px-2 py-2 align-top"
                            style={{ width: `${columnWidths.weight}px` }}
                          >
                            <span className="inline-flex items-center rounded-full bg-[#875A7B]/10 px-2 py-1 text-xs font-semibold text-[#875A7B]">
                              {sample.quantity.toFixed(0)}g
                            </span>
                          </td>

                          <td
                            className="border-r border-gray-200 px-2 py-2 align-top"
                            style={{ width: `${columnWidths.garden}px` }}
                          >
                            <span className="block break-words text-xs text-gray-700">
                              {sample?.garden_mark || 'N/A'}
                            </span>
                          </td>

                          <td
                            className="border-r border-gray-200 px-2 py-2 align-top"
                            style={{ width: `${columnWidths.invoice}px` }}
                          >
                            <span className="block break-words font-mono text-xs text-gray-700">
                              {sample?.invoice_number || 'N/A'}
                            </span>
                          </td>

                          <td
                            className="border-r border-gray-200 px-2 py-2 align-top"
                            style={{ width: `${columnWidths.type}px` }}
                          >
                            <Badge
                              variant="outline"
                              className="border-[#875A7B]/30 text-xs text-[#875A7B]"
                            >
                              {getSampleTypeDisplay(sample.sample_type)}
                            </Badge>
                          </td>

                          <td
                            className="border-r border-gray-200 px-2 py-2 align-top"
                            style={{ width: `${columnWidths.notes}px` }}
                          >
                            {sample.notes && sample.notes !== 'N/A' ? (
                              <span className="block break-words text-xs text-gray-600">
                                {sample.notes}
                              </span>
                            ) : (
                              <span className="text-xs text-gray-400">—</span>
                            )}
                          </td>

                          <td
                            className="border-r border-gray-200 px-2 py-2 align-top"
                            style={{ width: `${columnWidths.status}px` }}
                          >
                            <div className="flex items-center space-x-1">
                              {getStatusIcon(sample.status)}
                              <Badge
                                className={`text-xs font-medium ${sample.status === 'done'
                                    ? 'border-green-200 bg-green-100 text-green-800'
                                    : 'border-[#875A7B]/20 bg-[#875A7B]/10 text-[#875A7B]'
                                  }`}
                              >
                                {getDisplayStatus(sample.status)}
                              </Badge>
                            </div>
                          </td>

                          <td className="px-2 py-2 align-top">
                            <div className="flex items-center justify-center space-x-1">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    size="sm"
                                    disabled={sample.status === 'done'}
                                    className={`h-7 px-2 text-xs transition-all duration-200 ${sample.status === 'done'
                                        ? 'cursor-not-allowed bg-gray-100 text-gray-400'
                                        : 'bg-[#875A7B] text-white hover:bg-[#875A7B]/90'
                                      }`}
                                    onClick={() =>
                                      handleSingleSampleUpdate(sample)
                                    }
                                  >
                                    {sample.status === 'done' ? 'Done' : 'Mark'}
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  {sample.status === 'done'
                                    ? 'Sample completed'
                                    : 'Mark as completed'}
                                </TooltipContent>
                              </Tooltip>

                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    size="sm"
                                    disabled={
                                      !sample.description ||
                                      sample.description.trim() === ''
                                    }
                                    className={`h-7 w-7 p-0 transition-all duration-200 ${!sample.description ||
                                        sample.description.trim() === ''
                                        ? 'cursor-not-allowed bg-gray-100 text-gray-400'
                                        : 'bg-green-600 text-white hover:bg-green-700'
                                      }`}
                                    onClick={() =>
                                      handleBlendPrintClick(sample)
                                    }
                                  >
                                    <Printer className="h-3 w-3" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  {sample.description &&
                                    sample.description.trim() !== ''
                                    ? 'Print sticker'
                                    : 'No description'}
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </React.Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </TooltipProvider>
  )
}
