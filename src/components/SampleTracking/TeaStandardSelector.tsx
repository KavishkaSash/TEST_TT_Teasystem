'use client'
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  X,
  Package,
  Layers,
  Loader2,
  Search,
  CheckCircle2,
  Circle,
  AlertCircle,
  RefreshCw,
  ChevronDown,
} from 'lucide-react'
import { TeaStandard } from './types/TeaTypes'
import { useSampleApiMethods } from '@/hooks/useSampleApiMethods'

interface TeaSelectorProps {
  selectedSamples: string[]
  setSelectedSamples: (
    samples: string[] | ((prev: string[]) => string[]),
  ) => void
  customTeaStandards: TeaStandard[]
  setCustomTeaStandards: (
    standards: TeaStandard[] | ((prev: TeaStandard[]) => TeaStandard[]),
  ) => void
}

export const TeaSelector: React.FC<TeaSelectorProps> = ({
  selectedSamples,
  setSelectedSamples,
  customTeaStandards,
  setCustomTeaStandards,
}) => {
  const [teaDataOpen, setTeaDataOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'standards' | 'lots'>('standards')
  const [searchValue, setSearchValue] = useState('')
  const [debouncedSearchValue, setDebouncedSearchValue] = useState('')
  const [teaData, setTeaData] = useState<TeaStandard[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastFetch, setLastFetch] = useState<Date | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const { getTeaStandards, getTeaLots } = useSampleApiMethods()

  // Enhanced debounce effect for search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchValue(searchValue)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchValue])

  // Fetch data when debounced search value changes or tab changes
  useEffect(() => {
    if (!teaDataOpen) return

    fetchTeaData(
      debouncedSearchValue,
      activeTab === 'standards' ? 'standard' : 'lots',
    )
  }, [debouncedSearchValue, activeTab, teaDataOpen])

  // Initial load when opening dropdown
  useEffect(() => {
    if (teaDataOpen) {
      fetchTeaData('', activeTab === 'standards' ? 'standard' : 'lots')
      // Focus search input when dropdown opens
      setTimeout(() => {
        searchInputRef.current?.focus()
      }, 100)
    } else {
      // Cancel any ongoing requests and clear data when closing
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      setTeaData([])
      setError(null)
      setSearchValue('')
      setDebouncedSearchValue('')
    }
  }, [teaDataOpen])

  // Reset search when tab changes
  useEffect(() => {
    setSearchValue('')
    setDebouncedSearchValue('')
    // Focus search input when tab changes
    setTimeout(() => {
      searchInputRef.current?.focus()
    }, 50)
  }, [activeTab])

  // Simplified click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setTeaDataOpen(false)
      }
    }

    if (teaDataOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [teaDataOpen])

  const fetchTeaData = async (query: string, type: string) => {
    // Cancel previous request if it exists
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController()

    setIsLoading(true)
    setError(null)

    const startTime = Date.now()
    const searchQuery = query.trim()

    console.log('[TeaSelector] Starting fetch:', {
      query: searchQuery,
      type,
      timestamp: '2025-01-08 11:23:39',
      user: 'KavishkaSashmitha',
    })

    try {
      let data: TeaStandard[] = []

      if (type === 'standard') {
        // Fetch both standards and regulars with better error handling
        const results = await Promise.allSettled([getTeaStandards(searchQuery)])

        results.forEach((result, index) => {
          const dataType = index === 0 ? 'standards' : 'regulars'

          if (result.status === 'fulfilled' && Array.isArray(result.value)) {
            const transformed = result.value.map((item: any, idx: number) => ({
              id: item.id?.toString() || `${dataType}_${Date.now()}_${idx}`,
              name: item.name?.trim() || 'Unknown Product',
              standerd_code: item.default_code || item.standerd_code || '',
              net_weight: item.net_weight || 100,
              product_type: 'regular' as const,

              active: item.active !== false,
              blend_balance: item.display_name || item.blend_balance || '',
              reference: item.display_name || item.reference || '',
            }))
            data.push(...transformed)
          } else if (result.status === 'rejected') {
            console.warn(
              `[TeaSelector] Failed to fetch ${dataType}:`,
              result.reason,
            )
          }
        })
      } else if (type === 'lots') {
        const lotsResponse = await getTeaLots(searchQuery)

        console.log('[TeaSelector] Raw lots response:', lotsResponse)

        // Handle the nested structure: lotsResponse.data.data
        let lotsArray: any[] = []

        if (lotsResponse?.data?.data && Array.isArray(lotsResponse.data.data)) {
          lotsArray = lotsResponse.data.data
        } else if (Array.isArray(lotsResponse?.data)) {
          lotsArray = lotsResponse.data
        } else if (Array.isArray(lotsResponse)) {
          lotsArray = lotsResponse
        }

        console.log('[TeaSelector] Processed lots array:', {
          length: lotsArray.length,
          items: lotsArray.slice(0, 3), // Log first 3 items for debugging
        })

        if (lotsArray.length > 0) {
          const transformedLots = lotsArray.map((item: any, index: number) => ({
            id: item.id?.toString() || `lot_${Date.now()}_${index}`,
            product_id: item.product_id || 0,
            name:
              item.name?.trim() || item.display_name?.trim() || 'Unknown Lot',
            standerd_code: item.default_code || item.standerd_code || '',
            net_weight: item.net_weight || 100,
            product_type: 'lot' as const,
            active: item.active !== false,
            blend_balance: item.display_name || item.blend_balance,
            reference: item.display_name || item.reference || item.name || '',
          }))
          data = transformedLots

          console.log('[TeaSelector] Transformed lots:', {
            count: transformedLots.length,
            samples: transformedLots.slice(0, 2),
          })
        }
      }

      // Check if request was aborted
      if (abortControllerRef.current?.signal.aborted) {
        console.log('[TeaSelector] Request aborted')
        return
      }

      // Sort and set data
      const sortedData = data.sort((a, b) => a.name.localeCompare(b.name))
      setTeaData(sortedData)
      setLastFetch(new Date())

      const endTime = Date.now()
      console.log('[TeaSelector] Fetch completed:', {
        total: sortedData.length,
        type,
        searchQuery,
        duration: `${endTime - startTime}ms`,
        timestamp: '2025-01-08 11:23:39',
        user: 'KavishkaSashmitha',
      })
    } catch (err) {
      // Don't show error if request was aborted
      if (abortControllerRef.current?.signal.aborted) {
        return
      }

      console.error('[TeaSelector] Fetch error:', {
        error: err,
        query: searchQuery,
        type,
        timestamp: '2025-01-08 11:23:39',
        user: 'KavishkaSashmitha',
      })

      const errorMessage =
        err instanceof Error ? err.message : 'Failed to load tea data'
      setError(errorMessage)
      setTeaData([])
    } finally {
      if (!abortControllerRef.current?.signal.aborted) {
        setIsLoading(false)
      }
    }
  }

  const handleItemSelection = useCallback(
    (item: TeaStandard, event?: React.MouseEvent) => {
      // Prevent event from bubbling up and closing dropdown
      if (event) {
        event.preventDefault()
        event.stopPropagation()
      }

      const isSelected = selectedSamples.includes(item.id)

      if (isSelected) {
        setSelectedSamples((prev) => prev.filter((id) => id !== item.id))
        setCustomTeaStandards((prev) => prev.filter((ts) => ts.id !== item.id))
      } else {
        setSelectedSamples((prev) => [...prev, item.id])
        const exists = customTeaStandards.find((ts) => ts.id === item.id)
        if (!exists) {
          setCustomTeaStandards((prev) => [...prev, item])
        }
      }

      // Keep dropdown open and maintain focus
      setTimeout(() => {
        if (searchInputRef.current) {
          searchInputRef.current.focus()
        }
      }, 0)
    },
    [
      selectedSamples,
      customTeaStandards,
      setSelectedSamples,
      setCustomTeaStandards,
    ],
  )

  const renderStandardItem = (item: TeaStandard) => {
    const isSelected = selectedSamples.includes(item.id)
    const isRegular = item.product_type === 'regular'

    return (
      <div
        key={item.id}
        onClick={(e) => handleItemSelection(item, e)}
        onMouseDown={(e) => e.preventDefault()} // Prevent focus loss
        className={`group flex cursor-pointer select-none items-center gap-2 border-l-2 p-2 hover:bg-blue-50 ${
          isSelected ? 'border-blue-500 bg-blue-50' : 'border-transparent'
        }`}
      >
        <div
          className={`flex-shrink-0 ${isSelected ? 'text-blue-600' : 'text-gray-400'}`}
        >
          {isSelected ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <Circle className="h-3.5 w-3.5" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h4 className="truncate text-xs font-medium" title={item.name}>
              {item.name}
            </h4>
            {item.standerd_code && (
              <Badge variant="outline" className="px-1 py-0 text-[10px]">
                {item.standerd_code}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2 text-[10px] text-gray-500">
            <span>{item.net_weight}g</span>
            {item.blend_balance && (
              <>
                <span>•</span>
                <span className="truncate" title={item.blend_balance}>
                  {item.blend_balance}
                </span>
              </>
            )}
          </div>
        </div>

        <Badge
          variant="secondary"
          className={`text-[10px] ${
            isRegular
              ? 'bg-purple-50 text-purple-700'
              : 'bg-green-50 text-green-700'
          }`}
        >
          {isRegular ? 'Regular' : 'Standard'}
        </Badge>
      </div>
    )
  }

  const renderLotItem = (item: TeaStandard) => {
    const isSelected = selectedSamples.includes(item.id)
    const lotDetails = item.lot_details

    return (
      <div
        key={item.id}
        onClick={(e) => handleItemSelection(item, e)}
        onMouseDown={(e) => e.preventDefault()} // Prevent focus loss
        className={`group flex cursor-pointer select-none items-center gap-3 rounded-r-lg border-l-4 p-3 transition-all duration-200 hover:bg-orange-50 ${
          isSelected
            ? 'border-orange-500 bg-orange-50 shadow-sm'
            : 'border-transparent hover:border-orange-200'
        }`}
      >
        <div
          className={`flex-shrink-0 transition-all duration-200 ${
            isSelected
              ? 'text-orange-600'
              : 'text-gray-400 group-hover:text-orange-500'
          }`}
        >
          {isSelected ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Circle className="h-4 w-4" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4
              className={`truncate text-sm font-semibold transition-colors duration-200 ${
                isSelected ? 'text-orange-900' : 'text-gray-900'
              }`}
              title={item.name}
            >
              {item.name}
            </h4>

            {item.standerd_code && (
              <Badge
                variant="outline"
                className="border-gray-300 bg-gray-50 font-mono text-xs text-gray-700"
              >
                {item.standerd_code}|{item.blend_balance}
              </Badge>
            )}

            <Badge
              variant="secondary"
              className="bg-orange-100 text-xs font-medium text-orange-800"
            >
              Lot
            </Badge>
          </div>

          <div className="space-y-1">
            {lotDetails && (
              <div className="flex items-center gap-3 text-xs text-gray-500">
                {lotDetails.lotNo && (
                  <span className="flex items-center gap-1">
                    <span className="font-medium">Lot:</span>
                    <span>
                      {lotDetails.lotNo}|{lotDetails.display_name}
                    </span>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {isSelected && (
          <Badge className="bg-orange-600 px-2 py-1 text-xs font-medium text-white">
            Selected
          </Badge>
        )}
      </div>
    )
  }

  // Enhanced filtering and counting
  const getFilteredData = () => {
    if (activeTab === 'standards') {
      return teaData.filter(
        (item) =>
          item.product_type === 'standard' || item.product_type === 'regular',
      )
    } else {
      return teaData.filter((item) => item.product_type === 'lot')
    }
  }

  const filteredData = getFilteredData()
  const standardsCount = teaData.filter(
    (item) =>
      item.product_type === 'standard' || item.product_type === 'regular',
  ).length
  const lotsCount = teaData.filter((item) => item.product_type === 'lot').length

  const retryFetch = () => {
    const searchType = activeTab === 'standards' ? 'standard' : 'lots'
    fetchTeaData(debouncedSearchValue, searchType)
  }

  return (
    <div className="w-full">
      {/* IMPORTANT FIX: Set position-relative to the parent container */}
      <div className="relative">
        <DropdownMenu open={teaDataOpen} onOpenChange={setTeaDataOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full justify-between border border-gray-300 text-sm hover:bg-gray-50"
            >
              <div className="flex items-center gap-2">
                <Badge
                  variant="secondary"
                  className="flex h-6 w-6 items-center justify-center rounded-full p-0"
                >
                  {selectedSamples.length}
                </Badge>
                <span className="text-sm">
                  {selectedSamples.length > 0
                    ? `${selectedSamples.length} selected`
                    : 'Select products'}
                </span>
              </div>
              <ChevronDown className="h-4 w-4 text-gray-400" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            ref={dropdownRef}
            className="z-50 max-h-[450px] w-[600px] overflow-hidden p-0"
            align="start"
            sideOffset={4}
            // Add this important prop:
            style={{
              zIndex: 50,
              position: 'relative',
              boxShadow:
                '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            }}
          >
            {/* Header */}
            <div className="border-b bg-gray-50 px-3 py-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-700">
                  Select Tea Products
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    setTeaDataOpen(false)
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              {/* Tabs */}
              <Tabs
                value={activeTab}
                onValueChange={(value) =>
                  setActiveTab(value as 'standards' | 'lots')
                }
                className="w-full"
              >
                <TabsList className="mb-4 grid w-full grid-cols-2 rounded-lg bg-gray-100 p-1">
                  <TabsTrigger
                    value="standards"
                    className="text-sm font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:shadow-sm"
                  >
                    <span className="flex items-center gap-2">
                      <Layers className="h-4 w-4" />
                      Standards
                      {!isLoading && (
                        <Badge
                          variant="outline"
                          className="border-gray-300 bg-white text-xs text-gray-600"
                        >
                          {standardsCount}
                        </Badge>
                      )}
                    </span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="lots"
                    className="text-sm font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:shadow-sm"
                  >
                    <span className="flex items-center gap-2">
                      <Package className="h-4 w-4" />
                      Lots
                      {!isLoading && (
                        <Badge
                          variant="outline"
                          className="border-gray-300 bg-white text-xs text-gray-600"
                        >
                          {lotsCount}
                        </Badge>
                      )}
                    </span>
                  </TabsTrigger>
                </TabsList>

                {/* Search Bar */}
                <div className="mb-4 rounded-lg border-2 border-gray-300 bg-white p-3 shadow-sm">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder={`Search ${activeTab}...`}
                      className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-10 text-sm outline-none transition-colors duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                      onFocus={(e) => e.stopPropagation()}
                    />
                    {isLoading && searchValue && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                      </div>
                    )}
                  </div>
                  {searchValue && (
                    <div className="mt-2 text-sm font-medium text-gray-600">
                      {isLoading
                        ? `🔍 Searching for "${searchValue}"...`
                        : `📊 ${filteredData.length} result${filteredData.length !== 1 ? 's' : ''} found`}
                    </div>
                  )}
                </div>

                {/* Content Area */}
                <TabsContent value="standards" className="mt-0">
                  <div
                    ref={scrollContainerRef}
                    className="max-h-72 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50"
                  >
                    {isLoading ? (
                      <div className="bg-white p-6 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
                          <div>
                            <p className="text-sm font-medium text-gray-700">
                              Loading standards...
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {searchValue
                                ? `Searching for "${searchValue}"`
                                : 'Loading all items'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : error ? (
                      <div className="bg-white p-6 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <AlertCircle className="h-8 w-8 text-red-400" />
                          <div>
                            <p className="text-sm font-semibold text-red-700">
                              Error loading data
                            </p>
                            <p className="mt-1 text-xs text-red-600">{error}</p>
                            <Button
                              variant="outline"
                              size="sm"
                              className="mt-3 flex items-center gap-2"
                              onClick={retryFetch}
                            >
                              <RefreshCw className="h-3 w-3" />
                              Try Again
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white py-1">
                        {filteredData.length === 0 ? (
                          <div className="p-6 text-center">
                            <div className="flex flex-col items-center gap-3">
                              <Layers className="h-12 w-12 text-gray-300" />
                              <div>
                                <p className="text-sm font-medium text-gray-600">
                                  No standards found
                                </p>
                                {searchValue && (
                                  <p className="mt-1 text-xs text-gray-500">
                                    Try adjusting your search terms
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            {filteredData.map(renderStandardItem)}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="lots" className="mt-0">
                  <div
                    ref={scrollContainerRef}
                    className="max-h-72 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50"
                  >
                    {isLoading ? (
                      <div className="bg-white p-6 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
                          <div>
                            <p className="text-sm font-medium text-gray-700">
                              Loading lots...
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {searchValue
                                ? `Searching for "${searchValue}"`
                                : 'Loading all items'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : error ? (
                      <div className="bg-white p-6 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <AlertCircle className="h-8 w-8 text-red-400" />
                          <div>
                            <p className="text-sm font-semibold text-red-700">
                              Error loading data
                            </p>
                            <p className="mt-1 text-xs text-red-600">{error}</p>
                            <Button
                              variant="outline"
                              size="sm"
                              className="mt-3 flex items-center gap-2"
                              onClick={retryFetch}
                            >
                              <RefreshCw className="h-3 w-3" />
                              Try Again
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white py-1">
                        {filteredData.length === 0 ? (
                          <div className="p-6 text-center">
                            <div className="flex flex-col items-center gap-3">
                              <Package className="h-12 w-12 text-gray-300" />
                              <div>
                                <p className="text-sm font-medium text-gray-600">
                                  No lots found
                                </p>
                                {searchValue && (
                                  <p className="mt-1 text-xs text-gray-500">
                                    Try adjusting your search terms
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            {filteredData.map(renderLotItem)}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
