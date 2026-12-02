import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const odooBaseUrl = process.env.SERVER_API_BASE_URL
    const odooApiKey = process.env.SERVER_API_KEY

    if (!odooBaseUrl || !odooApiKey) {
      throw new Error("Odoo configuration missing")
    }

    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("Request timeout")), 8000)
    })

    const fetchPromise = fetch(`${odooBaseUrl}/compliance/assignments/${params.id}/mark-completed`, {
      method: "POST",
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
    console.error("Error marking assignment as completed:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
