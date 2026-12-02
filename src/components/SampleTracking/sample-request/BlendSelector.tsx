'use client'
import React, { useState, useMemo } from 'react'
import { X, Filter, Info, PackageCheck } from 'lucide-react'
import { BlendBalance } from './types/indext'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import BlendDetailsTable from '../BlendDetailsTable'

interface BlendSelectorProps {
  selectedBlends: BlendBalance[]
  blendDetails: any[]
  loadingBlendDetails: boolean
  blendApiOptions: BlendBalance[]
  handleApiBlendSelect: (blend: BlendBalance) => void
  handleApiBlendWeightChange: (blendId: string, newWeight: number) => void
  setSelectedBlends: (
    blends: BlendBalance[] | ((prev: BlendBalance[]) => BlendBalance[]),
  ) => void
  onTableSelectionChange?: (selectedData: any[]) => void
  tableSelectedBlends?: BlendBalance[]
  setTableSelectedBlends?: (blends: BlendBalance[]) => void
}

export const BlendSelector: React.FC<BlendSelectorProps> = ({
  selectedBlends,
  blendDetails,
  loadingBlendDetails,
  blendApiOptions,
  handleApiBlendSelect,
  handleApiBlendWeightChange,
  setSelectedBlends,
  onTableSelectionChange,
  tableSelectedBlends = [],
  setTableSelectedBlends,
}) => {
  const [blendSearch, setBlendSearch] = useState('')
  const [blendDropdownOpen, setBlendDropdownOpen] = useState(false)
  const [blendFilter, setBlendFilter] = useState<string>('all')
  const [showBlendDetails, setShowBlendDetails] = useState(true)

  const handleApiBlendSelectExclusive = (blend: BlendBalance) => {
    handleApiBlendSelect(blend)
  }

  const handleTableSelectionChange = (selectedData: any[]) => {
    const uniqueSelectedData = selectedData.filter(
      (item, index, self) => index === self.findIndex((t) => t.id === item.id),
    )
    if (onTableSelectionChange) {
      onTableSelectionChange(uniqueSelectedData)
    }
  }

  const filteredBlendOptions = useMemo(() => {
    return blendApiOptions
      ?.filter((blend) => {
        const matchesSearch =
          !blendSearch ||
          blend.name?.toLowerCase().includes(blendSearch.toLowerCase()) ||
          blend.blendNo?.toLowerCase().includes(blendSearch.toLowerCase()) ||
          blend.standard?.toLowerCase().includes(blendSearch.toLowerCase())

        if (blendFilter === 'all') return matchesSearch
        if (blendFilter === 'selected')
          return matchesSearch && selectedBlends.some((b) => b.id === blend.id)

        return matchesSearch
      })
      .sort((a, b) => {
        const aSelected = selectedBlends.some((sb) => sb.id === a.id)
        const bSelected = selectedBlends.some((sb) => sb.id === b.id)

        if (aSelected && !bSelected) return -1
        if (!aSelected && bSelected) return 1

        return (a.blendNo || '').localeCompare(b.blendNo || '')
      })
  }, [blendApiOptions, blendSearch, blendFilter, selectedBlends])

  const totalWeight = selectedBlends.reduce(
    (total, blend) => total + (Number(blend.weight) || 1),
    0,
  )
  const totalTableWeight = tableSelectedBlends.reduce(
    (total, blend) => total + (Number(blend.weight) || 1),
    0,
  )

  return (
    <div className="space-y-4 ">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2 text-base font-semibold text-[#875A7B]">
          <div className="flex h-5 w-5 items-center justify-center rounded-lg bg-[#875A7B]">
            <span className="text-xs text-white">B</span>
          </div>
          <span>Blends</span>
          {loadingBlendDetails && (
            <div className="ml-2 h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-transparent" />
          )}
        </Label>
      </div>

      <Popover open={blendDropdownOpen} onOpenChange={setBlendDropdownOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={cn(
              'h-10 w-full justify-between border-gray-300 text-sm text-gray-900 transition-all duration-200 hover:border-gray-400 hover:bg-gray-50',
            )}
            disabled={false}
          >
            <div className="flex items-center gap-2">
              <div className="flex h-5 w-5 items-center justify-center rounded bg-gray-100">
                <span className="text-xs font-bold text-gray-800">
                  {selectedBlends.length}
                </span>
              </div>
              <span>
                {selectedBlends.length > 0
                  ? `Manage ${selectedBlends.length} blend${selectedBlends.length > 1 ? 's' : ''}`
                  : 'Select blends'}
              </span>
            </div>
            <span
              className={`transition-transform duration-200 ${blendDropdownOpen ? 'rotate-180' : ''}`}
            >
              ▼
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[320px] border-gray-200 p-0 shadow-lg"
          align="start"
        >
          <Command>
            <div className="flex items-center border-b border-gray-100">
              <CommandInput
                placeholder="Search blends..."
                className="h-9 flex-1 border-none text-gray-900"
                value={blendSearch}
                onValueChange={setBlendSearch}
              />
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mr-1 h-8 w-8 p-0 text-gray-600"
                  >
                    <Filter className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-48 border-gray-200 p-1"
                  align="end"
                >
                  <div className="space-y-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        'w-full justify-start text-xs text-gray-800',
                        blendFilter === 'all' && 'bg-gray-100 font-semibold',
                      )}
                      onClick={() => setBlendFilter('all')}
                    >
                      All Blends
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        'w-full justify-start text-xs text-gray-800',
                        blendFilter === 'selected' &&
                          'bg-gray-100 font-semibold',
                      )}
                      onClick={() => setBlendFilter('selected')}
                    >
                      Selected Only
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <CommandList className="max-h-[300px] overflow-auto">
              <CommandEmpty>
                <div className="py-6 text-center">
                  <PackageCheck className="mx-auto mb-2 h-12 w-12 text-gray-200" />
                  <p className="text-sm text-gray-500">
                    No matching blends found
                  </p>
                  <p className="text-xs text-gray-400">
                    Try a different search term
                  </p>
                </div>
              </CommandEmpty>
              <CommandGroup
                heading={
                  <div className="flex items-center justify-between pr-2">
                    <span className="text-xs font-medium text-gray-700">
                      Available Blends
                    </span>
                    <span className="text-xs text-gray-500">
                      {filteredBlendOptions.length} of {blendApiOptions.length}
                    </span>
                  </div>
                }
              >
                {filteredBlendOptions.map((blend) => {
                  const isSelected = selectedBlends.some(
                    (b) => b.id === blend.id,
                  )
                  const selectedItem = selectedBlends.find(
                    (b) => b.id === blend.id,
                  )

                  return (
                    <div
                      key={blend.id}
                      className={cn(
                        'flex items-center justify-between border-l-4 p-2 transition-colors hover:bg-gray-50',
                        isSelected
                          ? 'border-gray-400 bg-gray-50'
                          : 'border-transparent',
                      )}
                    >
                      <CommandItem
                        value={blend.name}
                        onSelect={() =>
                          handleApiBlendSelectExclusive({
                            ...blend,
                            blend_id: blend.blend_id || blend.id,
                          })
                        }
                        className="flex-1 cursor-pointer hover:bg-transparent"
                      >
                        <div className="flex w-full items-center gap-3">
                          <div
                            className={cn(
                              'flex h-4 w-4 items-center justify-center rounded border-2 transition-colors',
                              isSelected
                                ? 'border-gray-600 bg-gray-600'
                                : 'border-gray-300 hover:border-gray-400',
                            )}
                          >
                            {isSelected && (
                              <svg
                                className="h-2.5 w-2.5 text-white"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-semibold text-gray-900">
                              {blend.blendNo || 'No ID'}
                              {blend.standard && (
                                <span className="ml-1 text-gray-600">
                                  | {blend.standard}
                                </span>
                              )}
                            </div>
                            <div
                              className="truncate text-xs text-gray-500"
                              title={blend.name}
                            >
                              {blend.name || 'No name'}
                            </div>
                          </div>
                        </div>
                      </CommandItem>
                      {isSelected && (
                        <div className="ml-3 flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-2 py-1">
                          <Label className="text-xs font-medium text-gray-700">
                            Weight:
                          </Label>
                          <Input
                            type="number"
                            min="1"
                            max="9999"
                            value={selectedItem?.weight || 1}
                            className="h-6 w-16 border-gray-200 text-xs focus:border-gray-300 focus:ring-gray-200"
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              handleApiBlendWeightChange(
                                blend.id,
                                parseInt(e.target.value) || 1,
                              )
                            }
                            onKeyDown={(e) => {
                              if (
                                ['ArrowUp', 'ArrowDown', 'Enter'].includes(
                                  e.key,
                                )
                              ) {
                                e.stopPropagation()
                              }
                            }}
                          />
                          <span className="text-xs font-medium text-gray-700">
                            g
                          </span>
                        </div>
                      )}
                    </div>
                  )
                })}
              </CommandGroup>
            </CommandList>
            {selectedBlends.length > 0 && (
              <div className="border-t border-gray-100 bg-gray-50 p-2">
                <div className="flex justify-between text-xs text-gray-700">
                  <span>{selectedBlends.length} selected</span>
                  <span>{totalWeight}g total</span>
                </div>
              </div>
            )}
          </Command>
        </PopoverContent>
      </Popover>

      {selectedBlends.length > 0 && (
        <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-700">
                {selectedBlends.length} blend
                {selectedBlends.length > 1 ? 's' : ''} selected
              </span>
              <Badge
                variant="outline"
                className="border-gray-200 bg-gray-50 text-xs text-gray-700"
              >
                {totalWeight}g total
              </Badge>
            </div>
            {selectedBlends.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs text-gray-700 hover:bg-gray-100"
                onClick={() => setSelectedBlends([])}
              >
                Clear all
              </Button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedBlends.map((blend, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="group max-w-none gap-2 border border-gray-200 bg-gray-100 py-2 pl-3 pr-2 text-sm text-gray-800 transition-colors hover:bg-gray-200"
              >
                <span
                  className="max-w-[120px] truncate font-medium"
                  title={`${blend.blendNo}${blend.standard ? ` | ${blend.standard}` : ''}`}
                >
                  {blend.blendNo || 'No ID'}
                  {blend.standard ? (
                    <span className="ml-1 text-gray-600">
                      | {blend.standard}
                    </span>
                  ) : (
                    ''
                  )}
                </span>
                <span className="text-xs font-bold">({blend.weight}g)</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="ml-1 h-5 w-5 rounded-full p-0 text-gray-700 opacity-80 hover:bg-gray-200 group-hover:opacity-100"
                  onClick={() =>
                    setSelectedBlends((prev) =>
                      prev.filter((b) => b.id !== blend.id),
                    )
                  }
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {showBlendDetails && blendDetails.length > 0 && (
        <BlendDetailsTable
          blendDetails={blendDetails}
          onSelectionChange={handleTableSelectionChange}
          title="Available Blend Details"
        />
      )}
    </div>
  )
}
