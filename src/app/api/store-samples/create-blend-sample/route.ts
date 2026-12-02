import { apiClient } from '@/lib/serverApiClient'
import { NextResponse } from 'next/server'

// Create Blend
export async function POST(req: Request) {
    const data = await req.json()

    try {
        const response = await apiClient({
            url: '/sample-tracker/blend-sample-request',
            method: 'POST',
            data: data,
        })

        return NextResponse.json(response.data)
    } catch (err) {
        console.log(err)

        return NextResponse.json(
            { error: 'An error occurred while Creating blend.' },
            { status: 500 },
        )
    }
}
