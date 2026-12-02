import { apiClient } from '@/lib/serverApiClient'
import { NextApiRequest } from 'next'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Get Customers
export async function GET() {
  console.log('))))))))))))))')
  try {
    const response = await apiClient({
      url: '/gatepass/replenishment_notification_o2es',
      method: 'GET',
    })

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: 'An error occurred while fetching o2es Data.' },
      { status: 500 },
    )
  }
}
