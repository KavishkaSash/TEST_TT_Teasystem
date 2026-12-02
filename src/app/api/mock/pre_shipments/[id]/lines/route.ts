import { NextResponse } from "next/server"
import type { FinishGood } from "@/components/OrderBook/types"

const mockFinishGoods: Record<string, FinishGood> = {

}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 300))

  const finishGood = mockFinishGoods[params.id]

  if (!finishGood) {
    return NextResponse.json({ error: "Shipment not found" }, { status: 404 })
  }

  return NextResponse.json(finishGood)
}
