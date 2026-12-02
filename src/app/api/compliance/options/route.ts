import { type NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const odooBaseUrl = process.env.SERVER_API_BASE_URL
    const odooApiKey = process.env.SERVER_API_KEY

    if (!odooBaseUrl || !odooApiKey) {
      throw new Error("Odoo configuration missing")
    }

    // Create a timeout promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("Request timeout")), 8000)
    })

    // Make the actual request
    const fetchPromise = fetch(`${odooBaseUrl}/compliance/options`, {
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
      data: data,
    })
  } catch (error) {
    console.error("Error in compliance options API:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        data: {
          statuses: [
            { value: "pending", label: "Pending" },
            { value: "completed", label: "Completed" },
          ],
          compliance_requirements: [],
          shipments: [],
          users: [],
        },
      },
      { status: 500 },
    )
  }
}
