import { type NextRequest, NextResponse } from "next/server"
import { apiClient } from "@/lib/serverApiClient"
import type { ComplianceRequirementFormData } from "@/components/OrderBook/types"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const requirementId = Number.parseInt(params.id)

    const response = await apiClient({
      url: `/compliance/requirements/${requirementId}`,
      method: "GET",
    })

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while fetching the compliance requirement." },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const requirementId = Number.parseInt(params.id)
    const data: Partial<ComplianceRequirementFormData> = await request.json()

    const response = await apiClient({
      url: `/compliance/requirements/${requirementId}`,
      method: "PUT",
      data,
    })

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while updating the compliance requirement." },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const requirementId = Number.parseInt(params.id)

    const response = await apiClient({
      url: `/compliance/requirements/${requirementId}`,
      method: "DELETE",
    })

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while deleting the compliance requirement." },
      { status: 500 }
    )
  }
}
