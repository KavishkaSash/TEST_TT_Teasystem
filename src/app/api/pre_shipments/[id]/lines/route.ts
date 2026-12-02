import { type NextRequest, NextResponse } from 'next/server'
import { apiClient } from '@/lib/serverApiClient'
import type { FinishGood, Product } from '@/components/OrderBook/types'
import type { PreShipmentLinesResponse, ShipmentLineData } from '@/lib/odoo-client-utils'

export const dynamic = 'force-dynamic'

// Get lines (products) for a pre-shipment
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const shipmentId = Number.parseInt(params.id)
    const { searchParams } = new URL(request.url)

    const queryParams: Record<string, string> = {}
    searchParams.forEach((value, key) => {
      if (value) queryParams[key] = value
    })
    queryParams.limit ||= '100'
    queryParams.offset ||= '0'
    queryParams.minimal ||= 'false'

    const response = await apiClient({
      url: `/pre_shipments/${shipmentId}/lines`,
      method: 'GET',
      params: queryParams,
    })
    const { data, shipment_info } = response.data as PreShipmentLinesResponse

    const products: Product[] = (data || []).map((line: ShipmentLineData) => ({
      id: line.id.toString(),
      finishgood_no: line.product_code || line.name || `FG-${line.id}`,
      description: line.product_name || line.name || 'Product Description',
      orderNo: line.sale_order_name || line.client_order_ref || `ORD-${line.id}`,
      qty: line.qty || 0,
      productionState: getProductionState(line),
      productionStartDate: line.mfg_start_date,
      teaMaterialAvailability: line.blend_status || 0,
      rawMaterialAvailability: line.material_status || 0,
      labourCount: line.labour_count || 0,
      materials: [], // Populated when expanded
      manufacturingOrderId: line.manufacturing_order_id?.toString() || '',
      labour_count: line.labour_count,
      trader_instructions_rcd: line.trader_instructions_rcd,
      mfg_status: line.mfg_status || 'NaN',
      bom_error: line.bom_error || false,
    }))

    const finishGood: FinishGood = {
      preshipment_number: shipment_info?.name || `PS-${shipmentId}`,
      date: shipment_info?.date || new Date().toISOString(),
      products,
    }

    return NextResponse.json(finishGood)
  } catch (err) {
    return NextResponse.json(
      { error: 'An error occurred while fetching shipment lines.' },
      { status: 500 },
    )
  }
}

function getProductionState(line: ShipmentLineData): number {
  if (line.qty_delivered && line.qty && line.qty_delivered >= line.qty) return 2 // Completed
  if (line.qty_delivered && line.qty_delivered > 0) return 1 // In Progress
  return 0 // Not Started
}
