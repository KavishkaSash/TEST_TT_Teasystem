import { apiClient } from '@/lib/serverApiClient'
import { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const search = searchParams.get('search') || ''

        console.log('[Tea Regulars API] Request:', {
            search,
            timestamp: '2025-01-08 05:52:27',
            user: 'KavishkaSashmitha'
        })

        // Build query parameters for regular products only
        const queryParams = new URLSearchParams()
        queryParams.append('type', 'regular') // Only get regular products
        if (search.trim()) {
            queryParams.append('search', search.trim())
        }

        const apiUrl = `/api/sample-tracker/products?${queryParams.toString()}`
        console.log('[Tea Regulars API] Calling:', apiUrl)

        const response = await apiClient({
            url: apiUrl,
            method: 'GET',
        })

        if (!response || !response?.data.success) {
            return NextResponse.json({
                success: true,
                data: { data: [] },
                meta: {
                    total: 0,
                    message: 'No regular products available',
                    timestamp: '2025-01-08 05:52:27'
                }
            })
        }

        const dataArray = Array.isArray(response.data) ? response.data : []

        // Transform regular products data
        const transformedData = dataArray
            .filter((item: any) => item.product_type === 'regular')
            .map((item: any, index: number) => ({
                id: item.id?.toString() || `reg_${Date.now()}_${index}`,
                name: item.name || 'Unknown Regular Product',
                standerd_code: item.standerd_code || item.default_code || '',
                net_weight: item.net_weight || 100,
                product_type: 'regular',
                active: item.active !== false,
                blend_balance: item.blend_balance || '',
                reference: item.reference || ''
            }))

        console.log('[Tea Regulars API] Final data:', transformedData.length, 'items')

        return NextResponse.json({
            success: true,
            data: { data: transformedData },
            meta: {
                total: transformedData.length,
                search: search,
                timestamp: '2025-01-08 05:52:27',
                user: 'KavishkaSashmitha'
            }
        })

    } catch (err) {
        console.error('[Tea Regulars API] Error:', err)
        return NextResponse.json(
            {
                success: false,
                error: 'Error fetching regular tea products',
                details: err instanceof Error ? err.message : 'Unknown error'
            },
            { status: 500 }
        )
    }
}
