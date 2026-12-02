import { useState, useCallback } from 'react'

export interface TeaStandard {
    product_type: string
    blend_balance: string
    standerd_code: any
    net_weight: number
    id: string
    name: string
    // ... add any other fields you need
}

export const useTeaStandardsSearch = () => {
    const [teaStandards, setTeaStandards] = useState<TeaStandard[]>([])
    const [isLoading, setIsLoading] = useState(false)

    // The search function, receives the query string
    const searchTeaStandards = useCallback(async (searchTerm: string) => {
        try {
            setIsLoading(true)
            const url = searchTerm.trim()
                ? `/api/samples/tea-standards?name=${encodeURIComponent(searchTerm.trim())}`
                : '/api/samples/tea-standards'

            const response = await fetch(url)
            const data = await response.json()
            setTeaStandards(data?.data || data || [])
        } catch (error) {
            setTeaStandards([])
        } finally {
            setIsLoading(false)
        }
    }, [])

    return { teaStandards, searchTeaStandards, isLoading }
}