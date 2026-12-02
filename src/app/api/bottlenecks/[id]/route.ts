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

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const bottleneckId = params.id
    
    if (!bottleneckId || isNaN(parseInt(bottleneckId))) {
      return NextResponse.json({ 
        success: false,
        error: "Invalid bottleneck ID" 
      }, { status: 400 })
    }

    // Forward request to your Odoo controller
    const response = await odooRequest(`/bottlenecks/${bottleneckId}`)
    
    return NextResponse.json(response)

  } catch (error) {
    console.error("Error fetching bottleneck details:", error)
    return NextResponse.json({ 
      success: false,
      error: "Failed to fetch bottleneck details",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const bottleneckId = params.id
    
    if (!bottleneckId || isNaN(parseInt(bottleneckId))) {
      return NextResponse.json({ 
        success: false,
        error: "Invalid bottleneck ID" 
      }, { status: 400 })
    }

    const body = await request.json()

    // Forward request to your Odoo controller
    const response = await odooRequest(`/bottlenecks/${bottleneckId}`, {
      method: "PUT",
      body: JSON.stringify(body),
    })

    return NextResponse.json(response)

  } catch (error) {
    console.error("Error updating bottleneck:", error)
    return NextResponse.json({ 
      success: false,
      error: "Failed to update bottleneck",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const bottleneckId = params.id
    
    if (!bottleneckId || isNaN(parseInt(bottleneckId))) {
      return NextResponse.json({ 
        success: false,
        error: "Invalid bottleneck ID" 
      }, { status: 400 })
    }

    // Forward request to your Odoo controller
    const response = await odooRequest(`/bottlenecks/${bottleneckId}`, {
      method: "DELETE",
    })

    return NextResponse.json(response)

  } catch (error) {
    console.error("Error deleting bottleneck:", error)
    return NextResponse.json({ 
      success: false,
      error: "Failed to delete bottleneck",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}