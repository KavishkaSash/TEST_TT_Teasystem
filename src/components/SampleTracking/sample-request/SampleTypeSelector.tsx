'use client'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import React from 'react'
import { SampleType } from './types/indext'


interface SampleTypeSelectorProps {
    selectedsampleType: string
    selectedsampleTypeName: string
    sampleTypeOpen: boolean
    sampleTypes: SampleType[]
    handleSampleTypeSelect: (sampleType: SampleType) => void
    setSampleTypeOpen: (open: boolean) => void
}

export const SampleTypeSelector: React.FC<SampleTypeSelectorProps> = ({
    selectedsampleType,
    selectedsampleTypeName,
    sampleTypeOpen,
    sampleTypes,
    handleSampleTypeSelect,
    setSampleTypeOpen,
}) => {
    return (
        <div className="space-y-3 border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
            <span className="inline-block text-large font-bold text-[#875A7B] uppercase tracking-wide mb-1">
                Step 2
            </span>
            <div className="space-y-1">
                <Label className="text-[#875A7B] font-semibold text-base flex items-center gap-2">
                    <div className="h-4 w-4 bg-[#875A7B] rounded flex items-center justify-center">
                        <span className="text-white text-xs">T</span>
                    </div>
                    Sample Type
                </Label>
                <p className="text-xs text-gray-600">Select the type of tea sample you need</p>
            </div>

            <Popover open={sampleTypeOpen} onOpenChange={setSampleTypeOpen}>
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        role="combobox"
                        aria-expanded={sampleTypeOpen}
                        className="w-full justify-between h-12 border-[#875A7B]/20 hover:border-[#875A7B]/40 hover:bg-[#875A7B]/5 text-sm transition-all duration-200"
                    >
                        <div className="flex items-center gap-3">
                            <div className="h-6 w-6 bg-[#875A7B]/10 rounded-lg flex items-center justify-center">
                                <span className="text-[#875A7B] text-sm font-bold">S</span>
                            </div>
                            <div className="text-left">
                                <div className="font-medium">
                                    {selectedsampleType ? selectedsampleTypeName : 'Select sample type'}
                                </div>
                                {selectedsampleType && (
                                    <div className="text-xs text-gray-500 mt-0.5">Type selected</div>
                                )}
                            </div>
                        </div>
                        <span className={`transition-transform duration-200 ${sampleTypeOpen ? 'rotate-180' : ''}`}>▼</span>
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                    <Command>
                        <CommandInput placeholder="Search sample types..." className="border-none h-9" />
                        <CommandList>
                            <CommandEmpty>No sample type found.</CommandEmpty>
                            <CommandGroup>
                                {sampleTypes.map((sampleType) => (
                                    <CommandItem
                                        key={sampleType.key}
                                        value={sampleType.key}
                                        onSelect={() => handleSampleTypeSelect(sampleType)}
                                        className="p-3  rounded-xl hover:bg-[#875A7B]/5 cursor-pointer transition-colors border border-transparent hover:border-[#875A7B]/20"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="h-6 w-6 bg-[#875A7B]/10 rounded-lg flex items-center justify-center">
                                                <span className="text-[#875A7B] text-sm font-bold">
                                                    {sampleType.label.charAt(0)}
                                                </span>
                                            </div>
                                            <span className="font-medium">{sampleType.label}</span>
                                        </div>
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    )
}