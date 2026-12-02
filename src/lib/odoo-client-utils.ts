// src/lib/odoo-client-utils.ts
// Type definitions for the Odoo API responses used by the OrderBook routes.
// Requests themselves go through the shared `apiClient` in `serverApiClient.ts`.
export interface OdooApiResponse<T = any> {
  success: boolean
  error?: string
  data: T
}

// Common response types
export interface PreShipmentData {
  partner_country: string
  trader: string
  id: number
  name?: string
  partner_id?: number | [number, string] | null
  partner_name?: string
  date?: string
  state?: string
  create_uid?: string
  fcl?: boolean
  origin_country?: string
  labor_count_sum?: number
  type?: string
  avg_blend_completion?: number
  avg_pm_completion?: number
  first_shipment_date: string
  unique_sale_orders?:string[]

}

export interface BottleneckData {
  id: number
  pre_shipment_id: number
  category_name?: string
  priority?: string
  description?: string
  name?: string
  status?: string
}

export interface ComplianceData {
  id: number
  shipment_id: number
  compliance_name?: string
  status?: string
}

export interface ShipmentLineData {
  manufacturing_order_id: any
  id: number
  product_code?: string
  name?: string
  product_name?: string
  sale_order_name?: string
  client_order_ref?: string
  qty?: number
  qty_delivered?: number
  sale_order_date?: string
  labour_count?: number,
  trader_instructions_rcd?: boolean,
  blend_status?: number
  mfg_status?: string
  material_status?: number
  mfg_start_date?: string
  bom_error?: boolean

}

// Typed response aliases
export type PreShipmentsResponse = OdooApiResponse<PreShipmentData[]>
export type BottlenecksResponse = OdooApiResponse<BottleneckData[]>
export type ComplianceResponse = OdooApiResponse<ComplianceData[]>
export type PreShipmentLinesResponse = OdooApiResponse<ShipmentLineData[]> & {
  shipment_info?: {
    name?: string
    date?: string
  }
}
