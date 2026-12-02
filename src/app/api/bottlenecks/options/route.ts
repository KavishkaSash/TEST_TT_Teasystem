import { type NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const ODOO_BASE_URL = process.env.SERVER_API_BASE_URL || "http://localhost:8069"
const SERVER_API_KEY = process.env.SERVER_API_KEY || ""

async function odooRequest(endpoint: string, options: RequestInit = {}) {
  const url = `${ODOO_BASE_URL}${endpoint}`
 
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SERVER_API_KEY}`,
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "Pragma": "no-cache",
      "Expires": "0",
      ...options.headers,
    },
    // Disable fetch cache
    cache: "no-store",
  })
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.details || `HTTP ${response.status}: ${response.statusText}`)
  }
  
  return response.json()
}

export async function GET(request: NextRequest) {
  try {
    // Forward request to your Odoo controller
    const response = await odooRequest("/bottlenecks/options")
    console.log("Bottleneck options fetched successfully:", response)
    
    // Create response with no-cache headers
    const nextResponse = NextResponse.json(response)
    
    // Set cache control headers to prevent caching
    nextResponse.headers.set("Cache-Control", "no-cache, no-store, must-revalidate")
    nextResponse.headers.set("Pragma", "no-cache")
    nextResponse.headers.set("Expires", "0")
    
    return nextResponse
    
  } catch (error) {
    console.error("Error fetching bottleneck options:", error)
    
    const errorResponse = NextResponse.json({
      success: false,
      error: "Failed to fetch options",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
    
    // Also set no-cache headers for error responses
    errorResponse.headers.set("Cache-Control", "no-cache, no-store, must-revalidate")
    errorResponse.headers.set("Pragma", "no-cache")
    errorResponse.headers.set("Expires", "0")
    
    return errorResponse
  }
}
