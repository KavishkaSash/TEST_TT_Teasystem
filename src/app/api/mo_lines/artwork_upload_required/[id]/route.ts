import { type NextRequest, NextResponse } from "next/server"
import { apiClient } from "@/lib/serverApiClient"
import type { OdooApiResponse } from "@/lib/odoo-client-utils"

interface ArtworkUploadRequiredData {
  move_id: number
  is_artwork_upload_required: boolean
  previous_status?: boolean
  move_name?: string
  product_name?: string
  product_code?: string
  product_id?: number
  origin?: string
  state?: string
  updated_by?: string
  updated_at?: string
  last_updated?: string
}

interface ArtworkUploadRequiredResponse extends OdooApiResponse {
  data: ArtworkUploadRequiredData
  message?: string
  changed?: boolean
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const moveId = Number.parseInt(params.id)
    if (isNaN(moveId)) {
      return NextResponse.json({ error: "Invalid move ID" }, { status: 400 })
    }

    const apiResponse = await apiClient({
      url: `/stock_moves/${moveId}/artwork_upload_required`,
      method: "GET",
    })
    const response = apiResponse.data as ArtworkUploadRequiredResponse

    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while fetching artwork upload required status." },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const moveId = Number.parseInt(params.id)
    if (isNaN(moveId)) {
      return NextResponse.json({ error: "Invalid move ID" }, { status: 400 })
    }

    const requestBody = await request.text().then((body) => (body ? JSON.parse(body) : {}))

    const apiResponse = await apiClient({
      url: `/stock_moves/${moveId}/artwork_upload_required`,
      method: "POST",
      data: requestBody,
    })
    const response = apiResponse.data as ArtworkUploadRequiredResponse

    return NextResponse.json({
      success: true,
      data: response.data,
      message: response.message,
      changed: response.changed,
    })
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while updating artwork upload required status." },
      { status: 500 }
    )
  }
}
