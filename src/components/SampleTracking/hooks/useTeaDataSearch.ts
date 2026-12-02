import { useState, useCallback } from 'react'

interface TeaStandard {
    id: string
    name: string
    standerd_code: string
    net_weight: number
    product_type: 'standard' | 'regular' | 'lot'
    blend_balance?: string
    active: boolean
    lot_details?: any
}

export const useTeaStandardsSearch = () => {
    const [teaStandards, setTeaStandards] = useState<TeaStandard[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const searchTeaStandards = useCallback(async (query: string = '', type: string = 'standard') => {
        setIsLoading(true)
        setError(null)

        try {
            const params = new URLSearchParams()
            if (query.trim()) params.append('search', query.trim())
            params.append('type', type)

            const response = await fetch(`/api/sample-tracker/products?${params}`)

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }

            const result = await response.json()

            if (result.success) {
                setTeaStandards(result.data || [])
            } else {
                throw new Error(result.error || 'Failed to fetch data')
            }

        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Network error'
            setError(errorMessage)
            setTeaStandards([])
            console.error('Search error:', err)
        } finally {
            setIsLoading(false)
        }
    }, [])

    return {
        teaStandards,
        isLoading,
        error,
        searchTeaStandards
    }
}