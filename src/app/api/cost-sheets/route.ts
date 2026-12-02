import { apiClient } from '@/lib/serverApiClient'
import { NextApiRequest } from 'next'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

//  Create samples
export async function POST(req: Request) {
  const data = await req.json()
  console.log(data)
  try {
    const response = await apiClient({
      url: '/cost-sheets',
      method: 'POST',
      data: data,
    })

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: 'An error occurred while Creating samples.' },
      { status: 500 },
    )
  }
}

// Get Customers
export async function GET() {
  try {
    const response = await apiClient({
      url: '/cost-sheets',
      method: 'GET',
    })

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: 'An error occurred while fetching Customers.' },
      { status: 500 },
    )
  }
}
