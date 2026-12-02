import { NextResponse } from "next/server"

export async function GET() {
  try {
    const odooBaseUrl = process.env.SERVER_API_BASE_URL
    const odooApiKey = process.env.SERVER_API_KEY

    if (!odooBaseUrl || !odooApiKey) {
      return NextResponse.json({
        success: false,
        error: "Odoo configuration missing",
      })
    }

    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("Connection timeout")), 5000)
    })

    const fetchPromise = fetch(`${odooBaseUrl}/compliance/options`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${odooApiKey}`,
        "Content-Type": "application/json",
      },
    })

    const response = (await Promise.race([fetchPromise, timeoutPromise])) as Response

    return NextResponse.json({
      success: response.ok,
      status: response.status,
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Connection failed",
    })
  }
}
