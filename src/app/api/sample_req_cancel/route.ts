import { apiClient } from '@/lib/serverApiClient'
import { NextApiRequest } from 'next'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Get Customers
export async function POST(req: Request) {
  const id = await req.json()
  console.log(id)
  try {
    const response = await apiClient({
      url: `/api/sample-tracker/sample-request/line/${id}/workflow/cancel`,
      method: 'POST',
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
