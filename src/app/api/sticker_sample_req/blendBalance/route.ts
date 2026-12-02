import { apiClient } from '@/lib/serverApiClient'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Get Blend data by id
export async function GET(request: NextRequest) {
  console.log('Blend Balance')
  console.log('Successfully entered the route')

  // Proper way to get query parameters in Next.js App Router
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('type_id')

  // Validate the ID parameter
  if (!id) {
    return NextResponse.json(
      { error: 'type_id parameter is required' },
      { status: 400 },
    )
  }

  try {
    console.log('Making API call with ID:', id)

    const response = await apiClient({
      url: `/tea/blend_balance_by/${id}`, // âœ… Use the dynamic ID
      method: 'GET',
    })

    console.log('API call successful')
    return NextResponse.json(response.data)
  } catch (err) {
    console.error('API call failed:', err)
    return NextResponse.json(
      { error: 'An error occurred while getting blend data.' },
      { status: 500 },
    )
  }
}
