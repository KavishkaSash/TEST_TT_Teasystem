import { type NextRequest, NextResponse } from 'next/server'

// Since we're using your Odoo controller directly, we'll proxy the requests
const ODOO_BASE_URL = process.env.SERVER_API_BASE_URL || 'http://localhost:8069'
const SERVER_API_KEY = process.env.SERVER_API_KEY || ''

async function odooRequest(endpoint: string, options: RequestInit = {}) {
  const url = `${ODOO_BASE_URL}${endpoint}`

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${SERVER_API_KEY}`,
      ...options.headers,
    },
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      errorData.details || `HTTP ${response.status}: ${response.statusText}`,
    )
  }

  return response.json()
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // Build query parameters from the request
    const params = new URLSearchParams()

    // Forward all search parameters to the Odoo controller
    searchParams.forEach((value, key) => {
      params.append(key, value)
    })

    // Make request to your Odoo controller
    const response = await odooRequest(`/bottlenecks?${params.toString()}`)

    return NextResponse.json(response)
  } catch (error) {
    console.error('Error fetching bottlenecks:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch bottlenecks',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Forward the request to your Odoo controller
    const response = await odooRequest('/bottlenecks', {
      method: 'POST',
      body: JSON.stringify(body),
    })

    return NextResponse.json(response)
  } catch (error) {
    console.error('Error creating bottleneck:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create bottleneck',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    )
  }
}
