'use client'
import React from 'react'
import { Plus, X } from 'lucide-react'


import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { TeaStandard } from '../types/TeaTypes'
import { TeaSelector } from '../TeaStandardSelector'
interface TeaStandardsManagerProps {
    selectedSamples: string[]
    customTeaStandards: TeaStandard[]
    setSelectedSamples: (samples: string[] | ((prev: string[]) => string[])) => void
    setCustomTeaStandards: (standards: TeaStandard[] | ((prev: TeaStandard[]) => TeaStandard[])) => void
    handleRemoveTeaStandard: (id: string) => void
    setShowMultipleStandardsDialog: (show: boolean) => void

    // Weight management props
    bulkWeight: string
    showBulkWeightInput: boolean
    editingWeightId: string | null
    tempWeight: string

    // Weight handlers
    handleBulkWeightChange: (value: string) => void
    handleBulkWeightApply: () => void
    setShowBulkWeightInput: (show: boolean) => void
    handleIndividualWeightEdit: (standardId: string) => void
    handleIndividualWeightChange: (value: string) => void
    handleIndividualWeightApply: (standardId: string) => void
    handleIndividualWeightCancel: () => void
}

export const TeaStandardsManager: React.FC<TeaStandardsManagerProps> = ({
    selectedSamples,
    customTeaStandards,
    setSelectedSamples,
    setCustomTeaStandards,
    handleRemoveTeaStandard,
    setShowMultipleStandardsDialog,

    // Weight management props
    bulkWeight,
    showBulkWeightInput,
    editingWeightId,
    tempWeight,

    // Weight handlers
    handleBulkWeightChange,
    handleBulkWeightApply,
    setShowBulkWeightInput,
    handleIndividualWeightEdit,
    handleIndividualWeightChange,
    handleIndividualWeightApply,
    handleIndividualWeightCancel,
}) => {
    return (
        <div className="space-y-4  ">

            <div className="flex items-center justify-between">
                <Label className="text-[#875A7B] font-semibold text-base flex items-center gap-2">
                    <div className="h-5 w-5 bg-[#875A7B] rounded-lg flex items-center justify-center">
                        <span className="text-white text-xs">T</span>
                    </div>
                    Straight Line
                </Label>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs text-[#875A7B] border-[#875A7B]/20 hover:bg-[#875A7B]/10 hover:border-[#875A7B]/40"
                    onClick={() => setShowMultipleStandardsDialog(true)}
                >
                    <Plus className="h-3 w-3 mr-1" />
                    New Standard
                </Button>
            </div>

            <div className="relative z-20" style={{ isolation: 'isolate' }}>
                <TeaSelector
                    selectedSamples={selectedSamples}
                    setSelectedSamples={setSelectedSamples}
                    customTeaStandards={customTeaStandards}
                    setCustomTeaStandards={setCustomTeaStandards}
                />
            </div>

            {/* Display selected standards */}
            {selectedSamples.length > 0 && (
                <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100/30 rounded-xl border border-blue-200 shadow-sm">
                    {/* Header with Stats */}
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                                <span className="text-white text-sm font-bold">{selectedSamples.length}</span>
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold text-blue-900">
                                    {selectedSamples.length} Standard{selectedSamples.length > 1 ? 's' : ''} Selected
                                </h3>
                                <p className="text-xs text-blue-600">
                                    Total Weight: {selectedSamples.reduce((total, sampleId) => {
                                        const standard = customTeaStandards.find(item => item.id === sampleId)
                                        return total + (standard?.net_weight || 1)
                                    }, 0).toFixed(2)}g
                                </p>
                            </div>
                        </div>

                        {/* Bulk Weight Control */}
                        <div className="flex items-center gap-2">
                            {showBulkWeightInput ? (
                                <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-blue-300 shadow-sm">
                                    <Label className="text-xs font-medium text-blue-700">Bulk:</Label>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        max="9999"
                                        value={bulkWeight}
                                        onChange={(e) => handleBulkWeightChange(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleBulkWeightApply()
                                            if (e.key === 'Escape') setShowBulkWeightInput(false)
                                        }}
                                        className="w-20 h-7 text-sm border-blue-200 focus:border-blue-400 focus:ring-blue-400/20"
                                        autoFocus
                                    />
                                    <span className="text-xs text-blue-600 font-medium">g</span>
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={handleBulkWeightApply}
                                        className="h-7 px-2 bg-blue-600 text-white hover:bg-blue-700 text-xs"
                                    >
                                        Apply All
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => setShowBulkWeightInput(false)}
                                        className="h-7 px-2 text-blue-600 hover:bg-blue-100 text-xs"
                                    >
                                        ✕
                                    </Button>
                                </div>
                            ) : (
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setShowBulkWeightInput(true)}
                                    className="h-8 px-3 border-blue-300 text-blue-700 hover:bg-blue-50 font-medium"
                                >
                                    <span className="text-xs">Bulk Edit</span>
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Individual Standards Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {selectedSamples.map((sampleId, index) => {
                            const standard = customTeaStandards.find(item => item.id === sampleId);
                            const isEditing = editingWeightId === sampleId;

                            return standard ? (
                                <div
                                    key={index}
                                    className="bg-white rounded-lg border border-blue-200 p-3 shadow-sm hover:shadow-md transition-shadow"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h4 className="font-semibold text-sm text-gray-900 truncate" title={standard.name}>
                                                    {standard.name}
                                                </h4>
                                                {standard.standerd_code && (
                                                    <Badge variant="outline" className="text-xs font-mono bg-gray-50">
                                                        {standard.standerd_code}
                                                    </Badge>
                                                )}
                                            </div>
                                            {/* Weight Controls */}
                                            <div className="flex items-center gap-2">
                                                {isEditing ? (
                                                    <div className="flex items-center gap-2">
                                                        <Input
                                                            type="number"
                                                            step="0.01"
                                                            min="0.01"
                                                            max="9999"
                                                            value={tempWeight}
                                                            onChange={(e) => handleIndividualWeightChange(e.target.value)}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') handleIndividualWeightApply(sampleId);
                                                                if (e.key === 'Escape') handleIndividualWeightCancel();
                                                            }}
                                                            className="w-20 h-6 text-xs border-blue-200 focus:border-blue-400 focus:ring-blue-400/20"
                                                            autoFocus
                                                            style={{ MozAppearance: 'textfield' }}
                                                        />
                                                        <span className="text-xs text-blue-600 font-medium">g</span>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            onClick={() => handleIndividualWeightApply(sampleId)}
                                                            className="h-6 w-6 p-0 bg-green-600 text-white hover:bg-green-700"
                                                        >
                                                            ✓
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={handleIndividualWeightCancel}
                                                            className="h-6 w-6 p-0 text-gray-500 hover:bg-gray-100"
                                                        >
                                                            ✕
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={() => handleIndividualWeightEdit(sampleId)}
                                                            className="h-6 px-2 text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
                                                        >
                                                            <span className="font-bold">{standard.net_weight?.toFixed(2) ?? "1.00"}g</span>
                                                            <span className="ml-1 opacity-70">✎</span>
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        {/* Remove Button */}
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-6 w-6 p-0 text-red-500 hover:bg-red-50 hover:text-red-700 ml-2"
                                            onClick={() => handleRemoveTeaStandard(sampleId)}
                                            title="Remove standard"
                                        >
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </div>
                                    {/* Additional Info */}
                                    {standard.reference && (
                                        <p className="text-xs text-gray-500 mt-2 truncate" title={standard.reference}>
                                            Ref: {standard.reference}
                                        </p>
                                    )}
                                </div>
                            ) : null;
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}