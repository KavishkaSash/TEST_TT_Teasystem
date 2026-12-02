// 'all' or a category key served by GET /api/contract_tracking/categories
export type ContractCategory = string

export interface ContractCategoryOption {
  key: ContractCategory
  label: string
}
export type RiskFilter = '' | 'at_risk'
export type ShowFilter = 'issues' | 'all'
export type StatusFilter = 'open' | 'completed' | 'invoiced' | 'all'
export type PaymentFilter = '' | 'full' | 'partially' | 'not paid' | 'none'
export type IssueCode = 'overdue' | 'material_shortage' | 'blend_not_released'
export type PaymentStatus = 'Full' | 'Partially' | 'Not Paid' | ''

// Raw shape returned by GET /api/contract_tracking
export interface ContractTrackingRaw {
  order_id: number
  Customers: string
  'Contract No': string
  'Sales Team': string
  'Tea Availability': {
    'Blend Sheet Release': boolean
    'Blend Closed': boolean
    Blends: unknown[]
    // Per-SKU blend check; percentages are 0-100
    SKUs?: number
    'SKUs Released'?: number
    'SKUs Closed'?: number
    'Release Percentage'?: number
    'Closed Percentage'?: number
  }
  'Material Availability': { Percentage: number; 'PO Need': boolean; 'Short Components': number }
  'Production Start': { Started: boolean; Date: string; 'MO Count': number }
  'Production Done': { Done: boolean; Date: string; 'MO Done': number }
  'Delivery Date': string
  'Shipped Out': { Shipped: boolean; Date: string; DO: string[] }
  Invoiced: { Invoiced: boolean; Invoices: string[] }
  'Payment Received': PaymentStatus
  'Risk Status': 'at_risk' | ''
  Bottlenecks: string
}

export interface ContractTrackingPage {
  limit: number | null
  offset: number
  returned: number
  total: number
}

export interface ContractTrackingResponse {
  page?: ContractTrackingPage
  filters: { category: string; status: string; risk: string; customer_id: number | null }
  summary: {
    'Open Contracts': number
    'On Track': number
    'At Risk': number
    // Counted before the issue filter is applied
    'Total Contracts'?: number
    'With Issues'?: number
  }
  data: ContractTrackingRaw[]
}

export interface ContractTrackingCustomer {
  id: number
  name: string
}

export type StageState = 'done' | 'current' | 'pending'

// GET /api/contract_tracking/sku_stages?order_id=
export interface SkuPreShipment {
  'Pre Shipment': string
  State: string
  Date: string
  'Qty Planned': number
  'Qty Delivered': number
  'Qty Invoiced': number
  'Vessel Date': string
  'Container No': string
  'Container Status'?: string
  Vessel?: string
  'Voyage No'?: string
  // Shape of these entries isn't fixed yet; strings or objects carrying a name/reference
  Transfers?: unknown[]
  Invoices?: unknown[]
  'Port of Loading': string
  'Port of Discharge': string
}

export interface SkuShortage {
  Component: string
  Category: string
  UoM: string
  Required: number
  Available: number
  Short: number
  // 'Blend allocation' for tea blend components, otherwise 'Stock'
  Source: string
}

export interface SkuTransferred {
  component_id: number
  Component: string
  'Qty Transferred': number
  Locations: string[]
}

export interface SkuManufacturingOrder {
  name: string
  state: string
  qty: number
  pre_shipment: string
}

export interface ContractSku {
  order_line_id: number
  'Line Ref': string
  SKU: string
  Product: string
  'Qty Ordered': number
  UoM: string
  'Current Stage': string
  Blend: { Released: boolean; Closed: boolean; Blends: string[] }
  Material: {
    Percentage: number
    'Short Components': number
    'Material Issued': boolean
    Shortages?: SkuShortage[]
    Basis?: string
    Transferred?: SkuTransferred[]
  }
  Production: {
    Started: boolean
    'Start Date': string
    Done: boolean
    'Done Date': string
    'MO Count': number
    'MO Done': number
    MOs?: SkuManufacturingOrder[]
    'Qty Manufactured': number
  }
  Shipping: { Shipped: boolean; 'Qty Ordered': number; 'Qty Delivered': number }
  Invoicing: { Invoiced: boolean; 'Qty Invoiced': number; Invoices: string[]; 'Payment Received': string }
  'Pre Shipments': SkuPreShipment[]
}

export interface ContractSkuStages {
  order_id: number
  'Contract No': string
  'Overdue Days': number
  'Pre Shipment Count': number
  SKUs: ContractSku[]
}

export interface ContractSkuStagesResponse {
  data: ContractSkuStages[]
}

export interface ContractTrackingRow {
  orderId: number
  customer: string
  contractNo: string
  salesTeam: string
  blendSheetRelease: boolean
  blendClosed: boolean
  skuCount: number
  skusReleased: number
  skusClosed: number
  blendReleasePct: number
  blendClosedPct: number
  materialPct: number
  poNeed: boolean
  productionStarted: boolean
  productionStartDate: string | null
  productionDone: boolean
  productionDoneDate: string | null
  deliveryDate: string | null
  shipped: boolean
  shippedDate: string | null
  invoiced: boolean
  payment: PaymentStatus
  atRisk: boolean
  bottleneck: string | null
  stageStates: StageState[]
}
