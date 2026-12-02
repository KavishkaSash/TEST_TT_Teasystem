import { type NextRequest, NextResponse } from "next/server"
import { apiClient } from "@/lib/serverApiClient"
import type { OdooApiResponse } from "@/lib/odoo-client-utils"

export const dynamic = "force-dynamic"

interface TraderInstructionData {
  line_id: number
  trader_instructions_rcd: boolean
  previous_status?: boolean
  line_name?: string
  product_name?: string
  shipment_name?: string
  updated_by?: string
  updated_at?: string
  last_updated?: string
}

interface TraderInstructionResponse extends OdooApiResponse {
  data: TraderInstructionData
  message?: string
  changed?: boolean
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const lineId = Number.parseInt(params.id)
    if (isNaN(lineId)) {
      return NextResponse.json({ error: "Invalid line ID" }, { status: 400 })
    }

    const apiResponse = await apiClient({
      url: `/pre_shipment_lines/${lineId}/rcd_trader`,
      method: "GET",
    })
    const response = apiResponse.data as TraderInstructionResponse

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while fetching trader instruction status." },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const lineId = Number.parseInt(params.id)
    if (isNaN(lineId)) {
      return NextResponse.json({ error: "Invalid line ID" }, { status: 400 })
    }

    const requestBody = await request.text().then((body) => (body ? JSON.parse(body) : {}))

    const apiResponse = await apiClient({
      url: `/pre_shipment_lines/${lineId}/rcd_trader`,
      method: "POST",
      data: requestBody,
    })
    const response = apiResponse.data as TraderInstructionResponse

    return NextResponse.json({
      success: true,
      data: response.data,
      message: response.message,
      changed: response.changed,
    })
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while updating trader instruction status." },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const lineId = Number.parseInt(params.id)
    if (isNaN(lineId)) {
      return NextResponse.json({ error: "Invalid line ID" }, { status: 400 })
    }

    const requestBody = await request.json()
    if (typeof requestBody.trader_instructions_rcd !== "boolean") {
      return NextResponse.json(
        { error: "trader_instructions_rcd field is required and must be a boolean" },
        { status: 400 }
      )
    }

    const apiResponse = await apiClient({
      url: `/pre_shipment_lines/${lineId}/rcd_trader`,
      method: "POST",
      data: requestBody,
    })
    const response = apiResponse.data as TraderInstructionResponse

    return NextResponse.json({
      success: true,
      data: response.data,
      message: response.message,
      changed: response.changed,
    })
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while updating trader instruction status." },
      { status: 500 }
    )
  }
}
