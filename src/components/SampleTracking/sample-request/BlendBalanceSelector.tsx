'use client'
import React, { useState } from 'react'
import { X } from 'lucide-react'
import { BlendBalance } from './types/indext'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Input } from '@/components/ui/input'


interface BlendBalanceSelectorProps {
    selectedBlendBalances: BlendBalance[]
    blendBalanceOpen: boolean
    blendBalanceOptions: BlendBalance[]

    handleBlendBalanceSelect: (blendBalance: BlendBalance) => void
    setBlendBalanceOpen: (open: boolean) => void
    setSelectedBlendBalances: (
        blendBalances: BlendBalance[] | ((prev: BlendBalance[]) => BlendBalance[])
    ) => void
}

export const BlendBalanceSelector: React.FC<BlendBalanceSelectorProps> = ({
    selectedBlendBalances,
    blendBalanceOpen,
    blendBalanceOptions,

    handleBlendBalanceSelect,
    setBlendBalanceOpen,
    setSelectedBlendBalances,
}) => {
    const [blendBalanceSearch, setBlendBalanceSearch] = useState("")

    const filteredBlendBalances = blendBalanceSearch.trim()
        ? blendBalanceOptions.filter(bb =>
            String(bb.name ?? "").toLowerCase().includes(blendBalanceSearch.trim().toLowerCase()) ||
            String(typeof bb.standard === "string" ? bb.standard : (bb.standard ?? "")).toLowerCase().includes(blendBalanceSearch.trim().toLowerCase())
        )
        : blendBalanceOptions

    return (
        <div className="space-y-4">
            <Label className="text-[#875A7B] font-semibold text-base flex items-center gap-2">
                <div className="h-5 w-5 bg-[#875A7B] rounded-lg flex items-center justify-center">
                    <span className="text-white text-xs">B</span>
                </div>
                Blend Balance
            </Label>

            {/* Compact Selected Blend Balances Display */}
            {selectedBlendBalances.length > 0 && (
                <div className="p-3 bg-green-50/50 rounded-lg border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-green-700">
                            {selectedBlendBalances.length} selected
                        </span>
                        <span className="text-xs text-green-600 font-bold">
                            {selectedBlendBalances.reduce((total, blendBalance) => total + (blendBalance.weight || 1), 0)}g total
                        </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {selectedBlendBalances.map((blendBalance, index) => (
                            <Badge
                                key={index}
                                variant="secondary"
                                className="gap-2 pl-3 pr-2 py-2 bg-green-100 text-green-800 border border-green-200 text-sm max-w-none"
                            >
                                <span
                                    className="font-medium truncate max-w-[120px]"
                                    title={blendBalance.name}
                                >
                                    {blendBalance.name}
                                </span>
                                <span className="text-xs font-bold">({blendBalance.weight}g)</span>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-5 w-5 p-0 hover:bg-green-200 rounded-full ml-1"
                                    onClick={() => {
                                        setSelectedBlendBalances(prev => prev.filter(bb => bb.id !== blendBalance.id))
                                    }}
                                >
                                    <X className="h-3 w-3 text-green-600" />
                                </Button>
                            </Badge>
                        ))}
                    </div>
                </div>
            )}

            <Popover open={blendBalanceOpen} onOpenChange={setBlendBalanceOpen}>
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full justify-between h-10 border-[#875A7B]/20 hover:border-[#875A7B]/40 hover:bg-[#875A7B]/5 text-sm transition-all duration-200"
                    >
                        <div className="flex items-center gap-2">
                            <div className="h-5 w-5 bg-[#875A7B]/10 rounded flex items-center justify-center">
                                <span className="text-[#875A7B] text-xs font-bold">{selectedBlendBalances.length}</span>
                            </div>
                            <span>
                                {selectedBlendBalances.length > 0
                                    ? `Manage ${selectedBlendBalances.length} balance${selectedBlendBalances.length > 1 ? 's' : ''}`
                                    : "Select blend balance"
                                }
                            </span>
                        </div>
                        <span className={`transition-transform duration-200 ${blendBalanceOpen ? 'rotate-180' : ''}`}>▼</span>
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                    <Command>
                        <CommandInput
                            placeholder="Search blend balance..."
                            className="border-none h-9"
                            value={blendBalanceSearch}
                            onValueChange={setBlendBalanceSearch}
                        />
                        <CommandList>
                            <CommandEmpty>No blend balance found.</CommandEmpty>
                            <CommandGroup>
                                {filteredBlendBalances.map((blendBalance) => {
                                    const isSelected = selectedBlendBalances.some(bb => bb.id === blendBalance.id)
                                    const selectedItem = selectedBlendBalances.find(bb => bb.id === blendBalance.id)
                                    return (
                                        <div
                                            key={blendBalance.id}
                                            className={`flex items-center justify-between p-3 hover:bg-gray-50 transition-colors border-l-4 ${isSelected ? 'bg-green-50 border-green-500' : 'border-transparent'}`}
                                        >
                                            <CommandItem
                                                value={blendBalance.name}
                                                onSelect={() => handleBlendBalanceSelect(blendBalance)}
                                                className="flex-1 cursor-pointer hover:bg-transparent"
                                            >
                                                <div className="flex items-center gap-3 w-full">
                                                    <div className={`h-4 w-4 rounded border-2 flex items-center justify-center transition-colors ${isSelected ? 'border-green-600 bg-green-600' : 'border-gray-300 hover:border-green-400'}`}>
                                                        {isSelected && (
                                                            <svg className="h-2.5 w-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                            </svg>
                                                        )}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="font-semibold">
                                                            {blendBalance.name}
                                                            {blendBalance.standard ? ` | ${blendBalance.standard}` : ""}
                                                        </div>
                                                    </div>
                                                </div>
                                            </CommandItem>

                                            {/* Weight Input in Dropdown */}
                                            {isSelected && (
                                                <div className="ml-3 flex items-center gap-2 bg-white rounded-lg border border-green-200 px-2 py-1">
                                                    <Label className="text-xs font-medium text-green-700">Weight:</Label>
                                                    <Input
                                                        type="number"
                                                        min="1"
                                                        max="9999"
                                                        value={selectedItem?.weight || 1}
                                                        className="w-16 h-6 text-xs border-green-200 focus:border-green-400 focus:ring-green-400/20"
                                                        onClick={(e) => e.stopPropagation()}
                                                        onChange={(e) => {
                                                            const newWeight = parseInt(e.target.value) || 1
                                                            setSelectedBlendBalances(prev =>
                                                                prev.map(bb =>
                                                                    bb.id === blendBalance.id ? { ...bb, weight: newWeight } : bb
                                                                )
                                                            )
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (['ArrowUp', 'ArrowDown', 'Enter'].includes(e.key)) {
                                                                e.stopPropagation()
                                                            }
                                                        }}
                                                    />
                                                    <span className="text-xs text-green-600 font-medium">g</span>
                                                </div>
                                            )}
                                        </div>
                                    )
                                })}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    )
}