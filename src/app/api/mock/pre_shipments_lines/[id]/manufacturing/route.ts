import { NextResponse } from "next/server"
import type { ManufacturingData } from "@/components/OrderBook/types"

const mockManufacturingData: Record<string, ManufacturingData> = {

}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 200))

  const manufacturingData = mockManufacturingData[params.id]

  if (!manufacturingData) {
    return NextResponse.json({ error: "Manufacturing data not found" }, { status: 404 })
  }

  return NextResponse.json(manufacturingData)
}
