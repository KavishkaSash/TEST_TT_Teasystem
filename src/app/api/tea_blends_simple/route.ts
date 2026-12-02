import { apiClient } from '@/lib/serverApiClient'
import { NextApiRequest } from 'next'
import { NextResponse } from 'next/server'

// Get Blends
export async function GET() {
  try {
    const response = await apiClient({
      url: '/tea_blends_simple',
      method: 'GET',
    })

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: 'An error occurred while fetching blends.' },
      { status: 500 },
    )
  }
}
