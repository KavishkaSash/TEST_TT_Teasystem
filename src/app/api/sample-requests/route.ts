import { apiClient } from '@/lib/serverApiClient'
import { NextApiRequest } from 'next'
import { NextResponse } from 'next/server'

// Create Blends
export async function POST(req: Request) {
  const data = await req.json()

  try {
    const response = await apiClient({
      url: '/api/create/sample/labels',
      method: 'POST',
      data: data,
    })

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: 'An error occurred while Creating blends.' },
      { status: 500 },
    )
  }
}
