// Core Data Structures
export interface Shipment {
  date: string
  id: number
  shipmentNo: string
  customer: string
  customerId?: number
  orderDate: string
  status: "confirmed" | "draft" | "planning" | "cancelled" | "completed"
  trader: string
  condition: "Bulk" | "Value Addition" | "Premium"
  country: string
  customerAddress: string
  teaMaterialAvailable: number
  anotherMaterialAvailable: number
  products: Product[]
  bottleNeck: Bottleneck[]
  compliances: Compliance[]
  labor_count_sum?:number,
  type?: string,
  trader_instructions_rcd?: boolean
  state?: string
  first_shipment_date: string
  unique_sale_orders?:string[]
}

export interface Product {
  manufacturingOrderId: number
  id: string
  finishgood_no: string
  description: string
  orderNo: string
  qty: number
  productionState?: number
  productionStartDate?: string
  teaMaterialAvailability?: number
  rawMaterialAvailability?: number
  labourCount?: number
  materials?: Material[],
  labour_count?: number,
  trader_instructions_rcd?: boolean,
mfg_status?: string,
bom_error?: boolean,
}

export interface Material {
  id: number
  stockMoveId: number
  code: string
  uom: string
  orderNo: string
  orderDate?: string
  description: string
  handOnQty: number
  poNumber?: string
  orderQty?: number
  recevedQty?: number
  expDeliveryDate?: string
  availability?: string
  availabilityStatus?: string
  shortageQty?: number
  allocatedQty?: number
  currentStock?: number
  isOverdue?: boolean
  deliveryStatus?: string
  is_artwork_required?: boolean
 latest_artwork_date?: string
 is_artwork_upload_required?: boolean
}

// API Response Structures
export interface FinishGood {
  preshipment_number: string
  date: string
  products: Product[]
}

export interface ManufacturingData {
  product_code: string
  product_name: string
  product: Material[]
}

// Supporting Data Structures
export interface Bottleneck {
  id: string
  department: "Production" | "Logistics" | "Quality" | "Other"
  priority: "high" | "medium" | "low"
  description: string
  status: "open" | "solved"
  productId?: string
  materialCode?: string
}

// Enhanced Compliance Types
export interface ComplianceRequirement {
  id: number
  name: string
  description?: string
  active: boolean
  create_date: string
  write_date: string
  create_uid: string
  write_uid: string
  assignments_count?: number
}

export interface ComplianceAssignment {
  id: number
  shipment_id: number
  shipment_name: string
  shipment_partner_id: number
  shipment_partner_name: string
  compliance_id: number
  compliance_name: string
  description?: string
  due_date?: string
  responsible_user_id?: number
  responsible_user_name?: string
  status: "pending" | "completed"
  completion_date?: string
  create_date: string
  write_date: string
  create_uid: string
  write_uid: string
  is_overdue?: boolean
}

export interface Compliance {
  id: string
  name: string
  status: "pending" | "approved" | "rejected"
  documentUrl?: string
}

// Form Data Types
export interface ComplianceRequirementFormData {
  name: string
  description?: string
  active: boolean
}

export interface ComplianceAssignmentFormData {
  compliance_id: number
  shipment_id?: number
  description?: string
  due_date?: string
  responsible_user_id?: number
  status: "pending" | "completed"
}

// Dashboard Types
export interface ComplianceDashboard {
  statistics: {
    total_assignments: number
    pending_assignments: number
    completed_assignments: number
    overdue_assignments: number
    due_today: number
    completion_rate: number
  }
  charts: {
    assignments_by_compliance: Array<{
      compliance_id: number
      compliance_id_count: number
    }>
    assignments_by_status: Array<{
      status: string
      status_count: number
    }>
  }
  recent_assignments: ComplianceAssignment[]
}

// Options Types
export interface ComplianceOptions {
  statuses: Array<{ value: string; label: string }>
  compliance_requirements: Array<{ id: number; name: string }>
  shipments: Array<{ id: number; name: string; partner_id: number[] }>
  users: Array<{ id: number; name: string }>
}

export class OrderBookApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public endpoint?: string,
  ) {
    super(message)
    this.name = "OrderBookApiError"
  }
}
