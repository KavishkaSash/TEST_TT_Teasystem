import { apiClient } from '@/lib/serverApiClient'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
// Get All Auction data
export async function GET() {
    
    try {
        const response = await apiClient({
            url: `/sample-blend`,
            method: 'GET',
        })

        return NextResponse.json(response.data)
    } catch (err) {
        return NextResponse.json(
            { error: 'An error occurred while fetching data.' },
            { status: 500 },
        )
    }
}
