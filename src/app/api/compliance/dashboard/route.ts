import { NextResponse } from "next/server"
import { apiClient } from "@/lib/serverApiClient"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const response = await apiClient({
      url: "/compliance/dashboard",
      method: "GET",
    })

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while fetching the compliance dashboard." },
      { status: 500 }
    )
  }
}
