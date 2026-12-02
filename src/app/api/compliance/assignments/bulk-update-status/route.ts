import { type NextRequest, NextResponse } from "next/server"
import type { ComplianceAssignmentFormData } from "@/components/OrderBook/types"
import { apiClient } from "@/lib/serverApiClient"

export async function POST(request: NextRequest) {
  try {
    const data: { assignments: ComplianceAssignmentFormData[] } = await request.json()

    const response = await apiClient({
      url: "/compliance/assignments/bulk_create",
      method: "POST",
      data,
    })

    return NextResponse.json(response.data, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while bulk updating assignment status." },
      { status: 500 }
    )
  }
}
