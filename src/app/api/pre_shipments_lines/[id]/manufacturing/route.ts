import { type NextRequest, NextResponse } from "next/server"
import { apiClient } from "@/lib/serverApiClient"
import type { ManufacturingData, Material } from "@/components/OrderBook/types"
import type { OdooApiResponse } from "@/lib/odoo-client-utils"

export const dynamic = "force-dynamic"


interface ComponentData {
  id: number
  product_code?: string
  name?: string
  product_name?: string
  product_id?: number
  quantity_done?: number
  product_qty?: number
  quantity?: number
  state?: string
  location_id?: number
  location_name?: string
  location_dest_id?: number
  location_dest_name?: string
  lot_producing_id?: number
  lot_producing_name?: string
  create_date?: string
  write_date?: string
  actual_inventory_qty?: number
  product_uom?: string
  art_work_required?: boolean
  latest_artwork_date?: string
  is_artwork_upload_required?: boolean
  // Change this from raw_material_availability to material_availability
  material_availability?: {
    required_qty?: number
    allocated_qty?: number
    shortage_qty?: number
    current_stock?: number
    availability_status?: string
    material_on_hand_qty?: number
    material_reserved_qty?: number
    material_available_qty?: number
    last_updated?: string
    expected_arrival?: string
    po_date?: string
  }
  
  purchase_orders?: Array<{
    id: number
    name?: string
    po_number?: string
    po_id?: number
    po_date?: string
    po_status?: string
    product_name?: string
    product_code?: string
    product_id?: number
    product_qty?: number
    qty_received?: number
    qty_invoiced?: number
    qty_remaining?: number
    qty_to_invoice?: number
    product_uom?: string
    product_uom_id?: number
    price_unit?: number
    price_subtotal?: number
    price_total?: number
    date_planned?: string
    expected_delivery_date?: string
    partner_name?: string
    partner_id?: number
    currency?: string
    currency_id?: number
    create_date?: string
    write_date?: string
    delivery_status?: string
    delivery_percentage?: number
    is_overdue?: boolean
    cached_po_qty?: number
    cached_delivery_date?: string
    cached_expected_arrival?: string
  }>
  po_count?: number
  po_summary?: {
    total_ordered: number
    total_received: number
    total_pending: number
    earliest_delivery: string | null
    latest_delivery: string | null
    all_delivered: boolean
    any_overdue: boolean
  }
}



interface MrpOrderData {
  id: number
  name?: string
  product_name?: string
  product_code?: string
  product_id?: number
  product_qty?: number
  product_uom?: string
  product_uom_id?: number
  qty_produced?: number
  state?: string
  priority?: string
  date_deadline?: string
  user_id?: string
  user_id_id?: number
  company?: string
  company_id?: number
  location_src?: string
  location_src_id?: number
  location_dest?: string
  location_dest_id?: number
  bom_id?: number
  bom_name?: string
  origin?: string
  create_date?: string
  write_date?: string
  components?: ComponentData[]
  components_count?: number
  total_po_records?: number
}

interface ManufacturingResponse extends OdooApiResponse {
  data: MrpOrderData[]
  sol_info?: {
    id: number
    name?: string
    product_name?: string
    product_uom_qty?: number
    sale_order_name?: string
    sale_order_id?: number
    customer_name?: string
  }
  metadata?: {
    total_count: number
    returned_count: number
    total_mrp_productions: number
    total_components: number
    total_po_records: number
  }
  raw_material_availability_summary?: {
    sol_id: number
    sale_order?: string
    customer_name?: string
    line_reference?: string
    manufacturing_order?: string
    finished_product?: string
    manufacturing_qty?: number
    planned_date?: string
    pre_shipment?: string
    pre_shipment_status?: string
    materials_count: number
  }
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const lineId = Number.parseInt(params.id)
    const { searchParams } = new URL(request.url)
    const queryParams: Record<string, string> = {
      include_components: searchParams.get("include_components") || "true",
      include_po_details: searchParams.get("include_po_details") || "true",
      include_raw_material_availability: searchParams.get("include_raw_material_availability") || "true",
    }
    const state = searchParams.get("state")
    if (state) queryParams.state = state

    const apiResponse = await apiClient({
      url: `/pre_shipment_lines/${lineId}/manufacturing`,
      method: "GET",
      params: queryParams,
    })
    const response = apiResponse.data as ManufacturingResponse

    // Transform MRP production data to materials format
    const materials: Material[] = []

    // Process each MRP production order
for (const mrpOrder of response.data || []) {
  if (mrpOrder.components) {
    for (const component of mrpOrder.components) {
      // Use material_availability data (not raw_material_availability)
      const materialAvailability = component.material_availability
      const purchaseOrders = component.purchase_orders || []
      
      // Get the most recent PO for delivery date
      const latestPO = purchaseOrders.length > 0 
        ? purchaseOrders.sort((a, b) => 
            new Date(b.date_planned || '').getTime() - new Date(a.date_planned || '').getTime()
          )[0]
        : null

      materials.push({
        code: component.product_code || `MAT-${component.id}`,
        orderNo: mrpOrder.name || `MO-${mrpOrder.id}`,
        orderDate: materialAvailability?.po_date || undefined,
        description: component.product_name || "Material Description",
        handOnQty: materialAvailability?.material_on_hand_qty || component.actual_inventory_qty || 0,
        poNumber: latestPO?.po_number || purchaseOrders[0]?.po_number || undefined,
        orderQty: materialAvailability?.required_qty || component.product_qty || component.quantity || 0,
        recevedQty: component.quantity_done || 0,
        expDeliveryDate: materialAvailability?.expected_arrival || undefined,
        id: mrpOrder.id || 0,
        stockMoveId: component.id || 0,
        uom: component.product_uom || "Units",
        // Additional fields you might want to include
        availabilityStatus: materialAvailability?.availability_status || 'Unknown',
        shortageQty: materialAvailability?.shortage_qty || 0,
        allocatedQty: materialAvailability?.allocated_qty || 0,
        currentStock: materialAvailability?.current_stock || 0,
        isOverdue: latestPO?.is_overdue || false,
        deliveryStatus: latestPO?.delivery_status || 'N/A',
        is_artwork_required: component.art_work_required || false,
        is_artwork_upload_required: component.is_artwork_upload_required || false,

      })
    }
  }
}



    const manufacturingData: ManufacturingData = {
      product_code: response.sol_info?.name || `LINE-${lineId}`,
      product_name: response.sol_info?.product_name || "Product",
      product: materials,
      // Additional metadata from Odoo response

     
    }

    return NextResponse.json(manufacturingData)
  } catch (err) {
    return NextResponse.json(
      { error: "An error occurred while fetching manufacturing data." },
      { status: 500 }
    )
  }
}
