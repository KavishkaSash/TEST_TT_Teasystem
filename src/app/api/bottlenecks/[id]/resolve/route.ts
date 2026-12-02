import { type NextRequest, NextResponse } from "next/server"

const ODOO_BASE_URL = process.env.SERVER_API_BASE_URL || "http://localhost:8069"
const SERVER_API_KEY = process.env.SERVER_API_KEY || ""

async function odooRequest(endpoint: string, options: RequestInit = {}) {
  const url = `${ODOO_BASE_URL}${endpoint}`
  
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SERVER_API_KEY}`,
      ...options.headers,
    },
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.details || `HTTP ${response.status}: ${response.statusText}`)
  }

  return response.json()
}

interface RouteParams {
  params: {
    id: string
  }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const bottleneckId = params.id
    
    if (!bottleneckId || isNaN(parseInt(bottleneckId))) {
      return NextResponse.json({ 
        success: false,
        error: "Invalid bottleneck ID" 
      }, { status: 400 })
    }

    // Parse optional resolution data
    let body = {}
    try {
      body = await request.json()
    } catch {
      // If no body or invalid JSON, use empty object
      body = {}
    }

    // Forward request to your Odoo controller
    const response = await odooRequest(`/bottlenecks/${bottleneckId}/resolve`, {
      method: "POST",
      body: JSON.stringify(body),
    })

    return NextResponse.json(response)

  } catch (error) {
    console.error("Error resolving bottleneck:", error)
    return NextResponse.json({ 
      success: false,
      error: "Failed to resolve bottleneck",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}