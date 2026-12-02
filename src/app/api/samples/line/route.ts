import { apiClient } from '@/lib/serverApiClient'
import { NextApiRequest } from 'next'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Get Customers
export async function POST(req: Request) {
    const data = await req.json();
    console.log(data);
    try {
        const response = await apiClient({
            url: '/api/sample-tracker/sample-request/line',
            method: 'POST',
            data: data,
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
