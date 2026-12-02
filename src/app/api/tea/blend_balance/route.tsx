import { apiClient } from '@/lib/serverApiClient'
import { NextApiRequest } from 'next'
import { NextResponse } from 'next/server'

// Get Blend_balance
export async function GET() {
  try {
    const response = await apiClient({
      url: '/tea/blend_balance',
      method: 'GET',
    })
    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: 'An error occurred while fetching blend_balances.' },
      { status: 500 },
    )
  }
}
