import { apiClient } from '@/lib/serverApiClient'
import { NextResponse } from 'next/server'

// Get Blends (accepts and forwards query params)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)

    const forwardKeys = [
      'limit',
      'offset',
      'search',
      'q',
      'state',
      'status',
      'blend_no',
      'blend_name',
      'blend_number',
      'customer_id',
      'has_allocations',
      'created_from',
      'created_to',
    ] as const

    const params: Record<string, string> = {}
    for (const key of forwardKeys) {
      const val = searchParams.get(key)
      if (val !== null && val !== '') params[key] = val
    }
    if (!params.search && params.q) params.search = params.q

    const response = await apiClient({
      url: '/tea_blends',
      method: 'GET',
      params,
    })

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: 'An error occurred while fetching blends.' },
      { status: 500 },
    )
  }
}

// Create Blends
export async function POST(req: Request) {
  const data = await req.json()

  try {
    const response = await apiClient({
      url: '/create_blend',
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

// Update Blends
export async function PUT(req: Request) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  const data = await req.json()

  try {
    const response = await apiClient({
      url: `/update_blend/${id}`,
      method: 'PUT',
      data: data,
    })

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: 'An error occurred while updating the blend.' },
      { status: 500 },
    )
  }
}

// Delete Blends
export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')

  try {
    const response = await apiClient({
      url: `/delete_blend/${id}`,
      method: 'DELETE',
    })

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: 'An error occurred while updating the blend.' },
      { status: 500 },
    )
  }
}
