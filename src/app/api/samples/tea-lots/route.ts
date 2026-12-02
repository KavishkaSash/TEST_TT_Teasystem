import { apiClient } from '@/lib/serverApiClient'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Get Tea Lots with search support
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const searchQuery = searchParams.get('search')

        // Build the API URL with search parameter
        let apiUrl = '/api/sample-tracker/lots'
        if (searchQuery && searchQuery.trim()) {
            const params = new URLSearchParams()
            params.append('search', searchQuery.trim())
            apiUrl += `?${params.toString()}`
        }

        const response = await apiClient({
            url: apiUrl,
            method: 'GET',
        })

        console.log('[API] Tea Lots Response:', {
            searchQuery,
            resultCount: response.data?.length || 0,
            timestamp: new Date().toISOString(),
            user: 'KavishkaSashmitha'
        })

        return NextResponse.json({
            data: response.data || [],
            success: true,
            message: searchQuery
                ? `Found ${response.data?.length || 0} lots matching "${searchQuery}"`
                : `Retrieved ${response.data?.length || 0} lots`
        })
    } catch (err) {
        console.error('[API] Tea Lots Error:', err)
        return NextResponse.json(
            {
                error: 'An error occurred while fetching tea lots.',
                data: [],
                success: false
            },
            { status: 500 }
        )
    }
}
