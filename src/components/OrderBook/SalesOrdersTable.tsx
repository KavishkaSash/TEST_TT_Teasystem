'use client'

import React from 'react'
import { useState, useEffect, useCallback } from 'react'
import {
  ChevronDown,
  ChevronRight,
  Package,
  AlertTriangle,
  CheckCircle,
  Loader2,
  Eye,
  EyeOff,
  Users,
  Calendar,
  Tag,
  MapPin,
  Filter,
  FileText,
} from 'lucide-react'
import {
  useInfiniteShipments,
  useCustomers,
  usePrefetchFinishGood,
  useShipmentBottlenecks,
  useShipmentCompliance,
} from './hooks/useOrderBookQueries'
import { OrderDetailsExpanded } from './OrderDetailsExpanded'
import { LoadingSpinner } from './LoadingSpinner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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
import { useToast } from '@/hooks/use-toast'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  getStatusColor,
  getConditionColor,
  formatDate,
  formatNumber,
  debounce,
} from './utils/orderBookHelpers'
import type { Shipment } from './types'

interface SalesOrdersTableProps {
  searchQuery: string
}

// State options for the dropdown
const STATE_OPTIONS = [
  { value: 'all', label: 'All States' },
  { value: 'draft', label: 'Draft' },
  { value: 'planning', label: 'Planning' },
  { value: 'confirmed', label: 'Confirmed' },
] as const

const TYPE_OPTIONS = [
  { value: 'all', label: 'All Types' },
  { value: 'value_addition', label: 'Value Addition' },
  { value: 'bulk', label: 'Bulk' },
] as const

export function SalesOrdersTable({ searchQuery }: SalesOrdersTableProps) {
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null)
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery)
  const [selectedState, setSelectedState] = useState<string>('planning')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [selectedPartnerIds, setSelectedPartnerIds] = useState<number[]>([])
  const [customerSearch, setCustomerSearch] = useState('')
  const {
    data: customers = [],
    isLoading: customersLoading,
    error: customersError,
    refetch: refetchCustomers,
  } = useCustomers()

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
    refetch,
  } = useInfiniteShipments(
    debouncedSearch,
    selectedState === 'all' ? '' : selectedState,
    selectedType === 'all' ? '' : selectedType,
    selectedPartnerIds,
  )

  useEffect(() => {
    refetch()
    console.log('Ay eee')
  }, [selectedType])

  const prefetchFinishGood = usePrefetchFinishGood()
  const { toast } = useToast()

  // Load bottlenecks and compliance for expanded order
  const { data: bottlenecks, isLoading: bottlenecksLoading } =
    useShipmentBottlenecks(expandedOrder, !!expandedOrder)
  const { data: compliance, isLoading: complianceLoading } =
    useShipmentCompliance(expandedOrder, !!expandedOrder)

  // Debounce search to avoid too many API calls
  const debouncedSetSearch = useCallback(
    debounce((search: string) => {
      setDebouncedSearch(search)
    }, 500),
    [],
  )

  useEffect(() => {
    debouncedSetSearch(searchQuery)
  }, [searchQuery, debouncedSetSearch, selectedType])

  // Flatten all pages into a single array and merge with on-demand data
  const allShipments =
    data?.pages.flat().map((shipment) => {
      if (shipment.id === expandedOrder) {
        return {
          ...shipment,
          bottleNeck: bottlenecks || shipment.bottleNeck,
          compliances: compliance || shipment.compliances,
        }
      }
      return shipment
    }) || []

  const filteredCustomers = customers.filter((customer) =>
    customer.name.toLowerCase().includes(customerSearch.trim().toLowerCase()),
  )

  // Filter shipments based on search query (client-side filtering)
  // Filter shipments based on search query (client-side filtering)
  const filteredShipments = allShipments.filter((shipment) => {
    if (!debouncedSearch) return true

    const searchLower = debouncedSearch.toLowerCase()

    // Search in customer name
    if (shipment.customer?.toLowerCase().includes(searchLower)) return true

    // Search in shipment number
    if (shipment.shipmentNo?.toLowerCase().includes(searchLower)) return true

    // Search in trader name
    if (shipment.trader?.toLowerCase().includes(searchLower)) return true

    // Search in country
    if (shipment.country?.toLowerCase().includes(searchLower)) return true

    // Search in sale orders (which contain contract numbers)
    if (
      shipment.unique_sale_orders?.some((order) =>
        order.toLowerCase().includes(searchLower),
      )
    )
      return true

    return false
  })

  const handleOrderToggle = (orderId: number) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId)
  }

  const handleOrderHover = (orderId: number) => {
    prefetchFinishGood(orderId)
  }

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }

  const getSaleOrderDisplay = (saleOrder: any, totalCount: any) => {
    return totalCount > 3 ? saleOrder.slice(-3) : saleOrder
  }

  const handleStateChange = (value: string) => {
    setSelectedState(value)
    setExpandedOrder(null) // Close any expanded orders when changing state
  }
  const [hoveredBadge, setHoveredBadge] = useState<string | null>(null)

  const handleTypeChange = (value: string) => {
    setSelectedType(value)
    setExpandedOrder(null)
  }

  const handleCustomerToggle = (customerId: number, checked: boolean) => {
    setSelectedPartnerIds((selectedIds) =>
      checked
        ? [...selectedIds, customerId]
        : selectedIds.filter((id) => id !== customerId),
    )
    setExpandedOrder(null)
  }

  const showNotification = (
    message: string,
    type: 'success' | 'error' | 'warning' = 'success',
  ) => {
    toast({
      title:
        type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Warning',
      description: message,
      variant: type === 'error' ? 'destructive' : 'default',
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" text="Loading shipments..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-red-500" />
          <h3 className="mb-2 text-lg font-semibold text-gray-900">
            Failed to load shipments
          </h3>
          <p className="mb-4 text-gray-600">{error.message}</p>
          <Button onClick={() => refetch()}>Try Again</Button>
        </div>
      </div>
    )
  }

  if (!filteredShipments.length) {
    const selectedCustomerNames = customers
      .filter((customer) => selectedPartnerIds.includes(customer.id))
      .map((customer) => customer.name)

    return (
      <div className="flex items-center justify-center px-6 py-16">
        <div className="max-w-lg rounded-xl border border-dashed border-gray-300 bg-gray-50 px-8 py-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm">
            <Package className="h-7 w-7 text-gray-400" />
          </div>
          <h3 className="mb-2 text-lg font-semibold text-gray-900">
            {selectedPartnerIds.length
              ? 'No shipments for this customer'
              : 'No shipments found'}
          </h3>
          <p className="text-sm leading-6 text-gray-600">
            {selectedPartnerIds.length ? (
              <>
                There are no shipments matching the current filters for{' '}
                <span className="font-medium text-gray-800">
                  {selectedCustomerNames.join(', ') || 'the selected customer'}
                </span>
                . Clear the customer filter to choose another customer.
              </>
            ) : debouncedSearch || selectedState !== 'all' || selectedType !== 'all' ? (
              'Try changing your search or filters to find shipments.'
            ) : (
              'No shipments are available right now.'
            )}
          </p>
          {selectedPartnerIds.length > 0 && (
            <Button
              className="mt-5"
              onClick={() => setSelectedPartnerIds([])}
            >
              Choose another customer
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden">
      {/* Filters and Search Results Info */}
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* State Filter Dropdown */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">
                Filter by State or Type:
              </span>
            </div>
            <Select value={selectedState} onValueChange={handleStateChange}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select state..." />
              </SelectTrigger>
              <SelectContent>
                {STATE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* 2nd */}

            <Select value={selectedType} onValueChange={handleTypeChange}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select state..." />
              </SelectTrigger>
              <SelectContent>
                {TYPE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  disabled={customersLoading || !!customersError}
                  aria-label="Filter shipments by customer"
                >
                  {customersLoading
                    ? 'Loading customers...'
                    : selectedPartnerIds.length
                      ? `Customers (${selectedPartnerIds.length})`
                      : 'All customers'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-72 p-3" align="start">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">Filter by customer</span>
                  {selectedPartnerIds.length > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedPartnerIds([])}
                    >
                      Clear
                    </Button>
                  )}
                </div>
                <Input
                  value={customerSearch}
                  onChange={(event) => setCustomerSearch(event.target.value)}
                  placeholder="Search customers..."
                  aria-label="Search customers"
                  className="mb-2"
                />
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {filteredCustomers.map((customer) => (
                    <label
                      key={customer.id}
                      className="flex cursor-pointer items-center gap-2 text-sm"
                    >
                      <Checkbox
                        checked={selectedPartnerIds.includes(customer.id)}
                        onCheckedChange={(checked) =>
                          handleCustomerToggle(customer.id, checked === true)
                        }
                      />
                      <span>{customer.name}</span>
                    </label>
                  ))}
                  {!filteredCustomers.length && (
                    <p className="text-sm text-gray-500">
                      {customers.length
                        ? 'No customers match your search.'
                        : 'No customers found.'}
                    </p>
                  )}
                </div>
              </PopoverContent>
            </Popover>
            {customersError && (
              <div className="flex items-center gap-2 text-sm text-red-600" role="alert">
                <span>Unable to load customers: {customersError.message}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => refetchCustomers()}
                >
                  Retry
                </Button>
              </div>
            )}
          </div>

          {/* Results Info */}
          <div className="flex items-center gap-4 text-sm text-gray-600">
            {selectedState !== 'all' && (
              <Badge variant="secondary" className="font-normal">
                State:{' '}
                {
                  STATE_OPTIONS.find((opt) => opt.value === selectedState)
                    ?.label
                }
              </Badge>
            )}

            {selectedType !== 'all' && (
              <Badge variant="secondary" className="font-normal">
                Type:{' '}
                {TYPE_OPTIONS.find((opt) => opt.value === selectedType)?.label}
              </Badge>
            )}
            {selectedPartnerIds.length > 0 && (
              <Badge variant="secondary" className="font-normal">
                Customers: {selectedPartnerIds.length}
              </Badge>
            )}
            <span>
              {filteredShipments.length} shipment
              {filteredShipments.length !== 1 ? 's' : ''} found
            </span>
          </div>
        </div>

        {/* Search Results Info */}
        {debouncedSearch && (
          <div className="mt-3 border-t border-gray-100 pt-3">
            <p className="text-sm text-blue-700">
              Showing results for &quot;{debouncedSearch}&quot;
            </p>
          </div>
        )}
      </div>

      {/* Table with Page B Design */}
      <Card className="shadow-lg">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-b-2 bg-gray-50">
                <TableHead className=" min-w-44 font-semibold">
                  <div className="flex items-center space-x-2">
                    <Package className="h-4 w-4" />
                    <span>SHIPMENT NO</span>
                  </div>
                </TableHead>
                <TableHead className="min-w-80 font-semibold">
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4" />
                    <span>CUSTOMER</span>
                  </div>
                </TableHead>
                <TableHead className="min-w-44 font-semibold">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>SHIPMENT DATE</span>
                  </div>
                </TableHead>
                <TableHead className="font-semibold">
                  <div className="flex items-center space-x-2">
                    <Tag className="h-4 w-4" />
                    <span>STATUS</span>
                  </div>
                </TableHead>
                <TableHead className="font-semibold">
                  <div className="flex items-center space-x-2">
                    <Package className="h-4 w-4" />
                    <span>TYPE</span>
                  </div>
                </TableHead>
                <TableHead className="font-semibold">
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4" />
                    <span>TRADER</span>
                  </div>
                </TableHead>
                <TableHead className="font-semibold">
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4" />
                    <span>COUNTRY</span>
                  </div>
                </TableHead>
                <TableHead className="font-semibold">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredShipments.map((shipment: Shipment) => (
                <React.Fragment key={shipment.id}>
                  <TableRow
                    className={`cursor-pointer border-b transition-all duration-200 ${
                      expandedOrder === shipment.id
                        ? 'border-l-4 border-l-[#875A7B] bg-gradient-to-r from-[#875A7B]/10 to-purple-50 shadow-md hover:from-[#875A7B]/15 hover:to-purple-100'
                        : 'hover:bg-gray-50'
                    }`}
                    onClick={() => {
                      console.log(shipment)
                      handleOrderToggle(shipment.id)
                    }}
                    onMouseEnter={() => handleOrderHover(shipment.id)}
                  >
                    <TableCell
                      className={`font-mono font-medium ${expandedOrder === shipment.id ? 'font-bold text-[#875A7B]' : ''}`}
                    >
                      {shipment.shipmentNo}
                    </TableCell>
                    <TableCell
                      className={`font-medium ${expandedOrder === shipment.id ? 'font-semibold' : ''}`}
                    >
                      <div className="space-y-2">
                        <div>{shipment.customer}</div>
                        {shipment.unique_sale_orders &&
                          shipment.unique_sale_orders.length > 0 && (
                            <div className="grid grid-cols-4 gap-1 sm:grid-cols-6 md:grid-cols-7 lg:grid-cols-12">
                              {shipment.unique_sale_orders.map(
                                (saleOrder, index) => (
                                  <Badge
                                    key={index}
                                    variant="secondary"
                                    className="cursor-pointer justify-self-start text-xs transition-all duration-200 hover:scale-105 hover:bg-gray-300"
                                    onMouseEnter={() =>
                                      setHoveredBadge(`${shipment.id}-${index}`)
                                    }
                                    onMouseLeave={() => setHoveredBadge(null)}
                                    title={saleOrder} // Tooltip showing full text
                                  >
                                    {hoveredBadge === `${shipment.id}-${index}`
                                      ? saleOrder
                                      : (shipment.unique_sale_orders?.length ??
                                            0) > 3
                                        ? saleOrder.slice(-3)
                                        : saleOrder}
                                  </Badge>
                                ),
                              )}
                            </div>
                          )}
                      </div>
                    </TableCell>
                    <TableCell
                      className={
                        expandedOrder === shipment.id ? 'font-medium' : ''
                      }
                    >
                      {formatDate(shipment.orderDate)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`${getStatusColor(shipment.status)} ${
                          expandedOrder === shipment.id
                            ? 'ring-2 ring-[#875A7B]/30'
                            : ''
                        }`}
                        variant="outline"
                      >
                        {shipment.status.charAt(0).toUpperCase() +
                          shipment.status.slice(1).replace(/_/g, ' ')}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <Badge
                        className={`${getConditionColor(shipment.condition)} ${
                          expandedOrder === shipment.id
                            ? 'ring-2 ring-[#875A7B]/30'
                            : ''
                        }`}
                        variant="outline"
                      >
                        {shipment.type
                          ? shipment.type.charAt(0).toUpperCase() +
                            shipment.type.slice(1).replace(/_/g, ' ')
                          : 'Unknown'}
                      </Badge>
                    </TableCell>
                    <TableCell
                      className={`font-medium ${expandedOrder === shipment.id ? 'font-semibold' : ''}`}
                    >
                      {shipment.trader}
                    </TableCell>
                    <TableCell
                      className={`font-medium ${expandedOrder === shipment.id ? 'font-semibold' : ''}`}
                    >
                      {shipment.country}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`transition-all duration-200 ${
                          expandedOrder === shipment.id
                            ? 'bg-[#875A7B] text-white shadow-sm hover:bg-[#6d4862]'
                            : 'text-[#875A7B] hover:bg-[#875A7B]/10'
                        }`}
                      >
                        {expandedOrder === shipment.id ? (
                          <>
                            <EyeOff className="mr-2 h-4 w-4" />
                            Hide
                          </>
                        ) : (
                          <>
                            <Eye className="mr-2 h-4 w-4" />
                            View
                          </>
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>

                  {/* Expanded Order Details */}
                  {expandedOrder === shipment.id && (
                    <TableRow className="duration-300 animate-in slide-in-from-top-2">
                      <TableCell
                        colSpan={8}
                        className="border-4 border-[#875A7B] bg-gray-50 p-0 shadow-inner"
                      >
                        <div className="p-8">
                          {expandedOrder === shipment.id &&
                          (bottlenecksLoading || complianceLoading) ? (
                            <div className="flex items-center justify-center py-8">
                              <div className="flex items-center space-x-3">
                                <Loader2 className="h-6 w-6 animate-spin text-[#875A7B]" />
                                <span className="font-medium text-[#875A7B]">
                                  Loading order details...
                                </span>
                              </div>
                            </div>
                          ) : (
                            <OrderDetailsExpanded
                              shipment={shipment}
                              onShowNotification={showNotification}
                            />
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Load More Button */}
      {hasNextPage && (
        <div className="flex justify-center border-t bg-gray-50 py-6">
          <Button
            onClick={handleLoadMore}
            disabled={isFetchingNextPage}
            variant="outline"
            size="lg"
          >
            {isFetchingNextPage ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading more...
              </>
            ) : (
              <>
                Load More Shipments
                {data?.pages && (
                  <span className="ml-2 text-xs text-gray-500">
                    ({allShipments.length} loaded)
                  </span>
                )}
              </>
            )}
          </Button>
        </div>
      )}

      {/* End of Results */}
      {!hasNextPage && filteredShipments.length > 0 && (
        <div className="flex justify-center border-t bg-gray-50 py-4">
          <p className="text-sm text-gray-500">
            All shipments loaded • {filteredShipments.length} total
          </p>
        </div>
      )}
    </div>
  )
}
