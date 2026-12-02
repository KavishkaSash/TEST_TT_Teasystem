import { apiClient } from '@/lib/serverApiClient'
import { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Get Customers
export async function GET(request: NextRequest) {
  try {
    // Extract search parameters from the URL
    const { searchParams } = new URL(request.url)
    const name = searchParams.get('name')

    // Build the URL with query parameters
    let apiUrl = '/api/sample-tracker/customers'
    if (name) {
      apiUrl += `?name=${encodeURIComponent(name)}`
    }

    const response = await apiClient({
      url: apiUrl,
      method: 'GET',
    })

    return NextResponse.json(response.data)
  } catch (err) {
    console.error('Error fetching customers:', err)
    return NextResponse.json(
      { error: 'An error occurred while fetching Customers.' },
      { status: 500 },
    )
  }
}

// Alternative approach if you need to handle multiple query parameters
export async function GET_ALTERNATIVE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // Extract all possible query parameters
    const queryParams = {
      name: searchParams.get('name'),

      // Add other parameters as needed
    }

    // Filter out null/undefined values and build query string
    const filteredParams = Object.entries(queryParams)
      .filter(([_, value]) => value !== null && value !== undefined)
      .map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`)
      .join('&')

    // Build the final URL
    const apiUrl = `/api/sample-tracker/customers${filteredParams ? `?${filteredParams}` : ''}`

    const response = await apiClient({
      url: apiUrl,
      method: 'GET',
    })

    return NextResponse.json(response)
  } catch (err) {
    console.error('Error fetching customers:', err)
    return NextResponse.json(
      { error: 'An error occurred while fetching Customers.' },
      { status: 500 },
    )
  }
}
