import { apiClient } from '@/lib/serverApiClient'
import { NextApiRequest } from 'next'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Get Customers
export async function GET(req: Request) {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    console.log('ID:', id)
    try {
        const response = await apiClient({
            url: `/api/sample-tracker/companies?id=${id}`,
            method: 'GET',
        })

        return NextResponse.json(response.data)
    } catch (err) {
        return NextResponse.json(
            { error: 'An error occurred while fetching Company Details.' },
            { status: 500 },
        )
    }
}
