import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const shipmentId = searchParams.get("shipment_id")

    const odooBaseUrl = process.env.SERVER_API_BASE_URL
    const odooApiKey = process.env.SERVER_API_KEY

    if (!odooBaseUrl || !odooApiKey) {
      throw new Error("Odoo configuration missing")
    }

    const url = shipmentId
      ? `${odooBaseUrl}/compliance/assignments?shipment_id=${shipmentId}`
      : `${odooBaseUrl}/compliance/assignments`

    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("Request timeout")), 8000)
    })

    const fetchPromise = fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${odooApiKey}`,
        "Content-Type": "application/json",
      },
    })

    const response = (await Promise.race([fetchPromise, timeoutPromise])) as Response

    if (!response.ok) {
      throw new Error(`Odoo API error: ${response.status}`)
    }

    const data = await response.json()

    return NextResponse.json({
      success: true,
      data: data.data || [],
    })
  } catch (error) {
    console.error("Error in compliance assignments API:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        data: [],
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const odooBaseUrl = process.env.SERVER_API_BASE_URL
    const odooApiKey = process.env.SERVER_API_KEY

    if (!odooBaseUrl || !odooApiKey) {
      throw new Error("Odoo configuration missing")
    }

    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("Request timeout")), 8000)
    })

    const fetchPromise = fetch(`${odooBaseUrl}/compliance/assignments`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${odooApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })

    const response = (await Promise.race([fetchPromise, timeoutPromise])) as Response

    if (!response.ok) {
      throw new Error(`Odoo API error: ${response.status}`)
    }

    const data = await response.json()

    return NextResponse.json({
      success: true,
      data: data,
    })
  } catch (error) {
    console.error("Error creating compliance assignment:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
