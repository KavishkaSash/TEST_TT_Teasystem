import { type NextRequest, NextResponse } from "next/server"
import { apiClient } from "@/lib/serverApiClient"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const params: Record<string, string> = {}
    searchParams.forEach((value, key) => {
      if (value) params[key] = value
    })

    const response = await apiClient({
      url: "/compliance/requirements",
      method: "GET",
      params,
    })

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while fetching compliance requirements." },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    const response = await apiClient({
      url: "/compliance/requirements",
      method: "POST",
      data,
    })

    return NextResponse.json(response.data, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while creating the compliance requirement." },
      { status: 500 }
    )
  }
}
