import { NextResponse } from "next/server"
import type { Shipment } from "@/components/OrderBook/types"

// Mock data for development
const mockShipments: Shipment[] = [

]

export async function GET() {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500))

  return NextResponse.json(mockShipments)
}
