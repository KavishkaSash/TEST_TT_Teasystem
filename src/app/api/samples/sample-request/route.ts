import { apiClient } from '@/lib/serverApiClient'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Get Customers
export async function POST(req: Request) {
    const data = await req.json();
    const id = data?.id;

    if (!id) {
        return NextResponse.json(
            { error: 'Sample request id is required.' },
            { status: 400 },
        )
    }

    try {
        const response = await apiClient({
            url: `/api/sample-tracker/sample-request/${id}/workflow/cancel`,
            method: 'POST',

        })
        return NextResponse.json(response.data)
    } catch (err) {
        return NextResponse.json(
            { error: 'An error occurred while fetching Customers.' },
            { status: 500 },
        )
    }
}
