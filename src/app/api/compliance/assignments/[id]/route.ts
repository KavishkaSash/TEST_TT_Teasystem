import { type NextRequest, NextResponse } from "next/server"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const odooBaseUrl = process.env.SERVER_API_BASE_URL
    const odooApiKey = process.env.SERVER_API_KEY
    
    if (!odooBaseUrl || !odooApiKey) {
      throw new Error("Odoo configuration missing")
    }

    // Parse the request body
    const body = await request.json()

    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("Request timeout")), 8000)
    })

    const fetchPromise = fetch(`${odooBaseUrl}/compliance/assignments/${params.id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${odooApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })

    const response = (await Promise.race([fetchPromise, timeoutPromise])) as Response

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(`Odoo API error: ${response.status} - ${errorData.error || 'Unknown error'}`)
    }

    const data = await response.json()

    return NextResponse.json({
      success: true,
      data: data.data,
      message: data.message || "Assignment updated successfully",
    })

  } catch (error) {
    console.error("Error updating compliance assignment:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const odooBaseUrl = process.env.SERVER_API_BASE_URL
    const odooApiKey = process.env.SERVER_API_KEY

    if (!odooBaseUrl || !odooApiKey) {
      throw new Error("Odoo configuration missing")
    }

    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("Request timeout")), 8000)
    })

    const fetchPromise = fetch(`${odooBaseUrl}/compliance/assignments/${params.id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${odooApiKey}`,
        "Content-Type": "application/json",
      },
    })

    const response = (await Promise.race([fetchPromise, timeoutPromise])) as Response

    if (!response.ok) {
      throw new Error(`Odoo API error: ${response.status}`)
    }

    return NextResponse.json({
      success: true,
      message: "Assignment deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting compliance assignment:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
