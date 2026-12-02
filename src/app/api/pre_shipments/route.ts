import { type NextRequest, NextResponse } from 'next/server'
import { apiClient } from '@/lib/serverApiClient'
import type { Shipment } from '@/components/OrderBook/types'
import type { PreShipmentsResponse, PreShipmentData } from '@/lib/odoo-client-utils'

export const dynamic = 'force-dynamic'

// Get pre-shipments (order book)
export async function GET(request: NextRequest) {
  try {
    const externalUser = request.headers.get('x-external-user')
    const userRole = request.headers.get('x-user-role')
    const { searchParams } = new URL(request.url)

    const params: Record<string, string> = {}
    searchParams.forEach((value, key) => {
      if (value) params[key] = value
    })
    params.limit ||= '20'
    params.offset ||= '0'
    params.minimal ||= 'false'
    params.is_active ||= 'true'
    if (userRole) params.user_role = userRole
    if (userRole === 'trader' && externalUser) params.user_email = externalUser

    const response = await apiClient({
      url: '/pre_shipments',
      method: 'GET',
      params,
    })
    const { data } = response.data as PreShipmentsResponse

    const shipments: Shipment[] = (data || []).map((item: PreShipmentData) => ({
      id: item.id,
      shipmentNo: item.name || `PS-${item.id}`,
      customer: item.partner_name || 'Unknown Customer',
      customerId: Array.isArray(item.partner_id)
        ? item.partner_id[0]
        : item.partner_id ?? undefined,
      orderDate: item.date ? `${item.date}T00:00:00Z` : '',
      date: item.date || new Date().toISOString(),
      status: mapOdooStatus(item.state),
      trader: item.trader || '',
      condition: item.fcl ? 'Bulk' : 'Premium',
      country: item.partner_country || 'Unknown',
      customerAddress: `${item.partner_name || ''}, ${item.origin_country || ''}`,
      teaMaterialAvailable: item.avg_blend_completion || 0,
      anotherMaterialAvailable: item.avg_pm_completion || 0,
      products: [],
      bottleNeck: [], // Loaded on-demand
      compliances: [], // Loaded on-demand
      labor_count_sum: item.labor_count_sum || 0,
      type: item.type || '',
      first_shipment_date: item.first_shipment_date || new Date().toISOString(),
      unique_sale_orders: item.unique_sale_orders || [],
    }))

    return NextResponse.json(shipments)
  } catch (err) {
    return NextResponse.json(
      { error: 'An error occurred while fetching shipments.' },
      { status: 500 },
    )
  }
}

function mapOdooStatus(odooState?: string): Shipment['status'] {
  const statusMap: Record<string, Shipment['status']> = {
    draft: 'draft',
    confirmed: 'confirmed',
    planning: 'planning',
    done: 'completed',
    cancel: 'cancelled',
  }
  return statusMap[odooState || ''] || 'draft'
}
