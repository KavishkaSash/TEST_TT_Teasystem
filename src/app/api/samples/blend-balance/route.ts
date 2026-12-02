import { apiClient } from '@/lib/serverApiClient'
import { NextApiRequest } from 'next'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Get Customers
export async function GET() {
    try {
        const response = await apiClient({
            url: '/tea/blend_balance',
            method: 'GET',
        })

        return NextResponse.json(response.data)
    } catch (err) {
        return NextResponse.json(
            { error: 'An error occurred while fetching Blend Balance.' },
            { status: 500 },
        )
    }
}
