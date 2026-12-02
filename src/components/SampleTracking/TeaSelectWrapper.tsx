'use client'
import React from 'react'
import { TeaSelector } from './TeaStandardSelector'
import { TeaStandard } from './types/TeaTypes'

interface TeaSelectorWrapperProps {
    selectedSamples: string[]
    setSelectedSamples: (samples: string[] | ((prev: string[]) => string[])) => void
    customTeaStandards: TeaStandard[]
    setCustomTeaStandards: (standards: TeaStandard[] | ((prev: TeaStandard[]) => TeaStandard[])) => void
}

export const TeaSelectorWrapper: React.FC<TeaSelectorWrapperProps> = ({
    selectedSamples,
    setSelectedSamples,
    customTeaStandards,
    setCustomTeaStandards
}) => {
    return (
        <div className="relative z-20">
            <TeaSelector
                selectedSamples={selectedSamples}
                setSelectedSamples={setSelectedSamples}
                customTeaStandards={customTeaStandards}
                setCustomTeaStandards={setCustomTeaStandards}
            />
        </div>
    )
}