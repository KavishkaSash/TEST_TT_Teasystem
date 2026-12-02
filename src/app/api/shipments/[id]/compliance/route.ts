import { type NextRequest, NextResponse } from "next/server"
import { apiClient } from "@/lib/serverApiClient"
import type { ComplianceResponse, ComplianceData } from "@/lib/odoo-client-utils"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const shipmentId = Number.parseInt(params.id)

    const response = await apiClient({
      url: "/compliance/assignments",
      method: "GET",
      params: {
        shipment_id: shipmentId,
        minimal: "true",
      },
    })
    const { data } = response.data as ComplianceResponse

    const compliances = (data || []).map((compliance: ComplianceData) => ({
      id: compliance.id.toString(),
      name: compliance.compliance_name || "Compliance Requirement",
      status: compliance.status === "completed" ? "approved" : "pending",
      documentUrl: undefined,
    }))

    return NextResponse.json(compliances)
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while fetching compliance." },
      { status: 500 }
    )
  }
}
