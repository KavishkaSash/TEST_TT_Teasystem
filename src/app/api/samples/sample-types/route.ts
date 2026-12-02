import { apiClient } from '@/lib/serverApiClient'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Get Customers
export async function GET() {
    try {
        const response = await apiClient({
            url: '/api/sample-tracker/sample-types',
            method: 'GET',
        })
        console.log(response.data)
        return NextResponse.json(response.data)
    } catch (err) {
        return NextResponse.json(
            { error: 'An error occurred while fetching Customers.' },
            { status: 500 },
        )
    }
}
