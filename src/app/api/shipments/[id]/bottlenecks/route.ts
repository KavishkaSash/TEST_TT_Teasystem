import { type NextRequest, NextResponse } from "next/server"

import { apiClient } from "@/lib/serverApiClient"
import type { BottlenecksResponse, BottleneckData } from "@/lib/odoo-client-utils"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const shipmentId = Number.parseInt(params.id)

    const response = await apiClient({
      url: "/bottlenecks",
      method: "GET",
      params: {
        pre_shipment_id: shipmentId,
        minimal: "true",
      },
    })
    const { data } = response.data as BottlenecksResponse

    const bottlenecks = (data || []).map((bottleneck: BottleneckData) => ({
      id: bottleneck.id.toString(),
      department: mapOdooCategory(bottleneck.category_name),
      priority: mapOdooPriority(bottleneck.priority),
      description: bottleneck.description || bottleneck.name || "",
      status: bottleneck.status === "resolved" ? "solved" : "open",
    }))

    return NextResponse.json(bottlenecks)
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while fetching bottlenecks." },
      { status: 500 }
    )
  }
}

function mapOdooCategory(categoryName?: string): "Production" | "Logistics" | "Quality" | "Other" {
  if (!categoryName) return "Other"

  const category = categoryName.toLowerCase()
  if (category.includes("production") || category.includes("manufacturing")) return "Production"
  if (category.includes("logistics") || category.includes("shipping")) return "Logistics"
  if (category.includes("quality") || category.includes("inspection")) return "Quality"
  return "Other"
}

function mapOdooPriority(priority?: string): "high" | "medium" | "low" {
  if (!priority) return "medium"

  const priorityMap: Record<string, "high" | "medium" | "low"> = {
    "0": "low",
    "1": "medium",
    "2": "high",
    "3": "high",
  }
  return priorityMap[priority] || "medium"
}
