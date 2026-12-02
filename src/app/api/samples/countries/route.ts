import { apiClient } from '@/lib/serverApiClient'
import { NextApiRequest } from 'next'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Get Customers
export async function GET() {
    try {
        const response = await apiClient({
            url: '/api/sample-tracker/countries?limit=300',
            method: 'GET',
        })

        return NextResponse.json(response.data)
    } catch (err) {
        return NextResponse.json(
            { error: 'An error occurred while fetching Customers.' },
            { status: 500 },
        )
    }
}
