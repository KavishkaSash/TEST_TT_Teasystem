export interface Tea {
  id: string
  name: string
  boxNumber: string
  teaStandard: string
  gardenMark: string
  grade: string
  breakGrade: string
  lotNumber: string
  invoiceNumber: string
  freeQuantity: number
  packageWeight: number
  packages: number
  buyingPrice: number
}

export type TeaBlendDetail = {
  product_id: number
  product_name: string
  quantity: number
  uom: string
}

export type OrderLine = {
  line_id: number
  product_id: number
  product_name: string
  product_uom_qty: number
  product_uom: string
  tea_blend_quantity: number
  allocated_blend_quantity: number
  tea_blend_details: TeaBlendDetail[]
}

export type SalesOrder = {
  id: number
  name: string
  partner_id: number
  partner_name: string
  date_order: string
  amount_total: number
  currency_id: string
  state: string
  order_lines: OrderLine[]
}

export type BlendAllocation = {
  id: number
  sale_order_id: number
  sale_order_name: string
  sale_order_line_id: number
  product_id: number
  product_name: string
  quantity: number
}

export type Blend = {
  id: number
  name: string
  blendName: string
  quantity: number
  status: 'draft' | 'confirmed'
  allocations: BlendAllocation[]
}

export type SelectedBlend = {
  blendName: string
  quantities: Record<number, number> // lineId: quantity
}

export type ConfirmedSaleOrder = {
  id: number
  name: string
  customer_name: string
}

export interface BlendInfo {
  id: number
  blendNo: string
  broker: string
  blend_date: string
  blendStandard: string
  propSample: number
  requiredDate: string
  status: string
  customer: number
  customerName: string
  totalAllocated: number
  averagePrice: number
  averageCostToAllocate: number
  balanceToAllocate: number
  to_allocate_quantity?: number
  teaCost: number
  prop_sample_grams: number
  manufacturing_allocations: Array<ManufacturingAllocationTableData>[]
  allocations: Array<NewCustomerOrdersTableData>[]
  export_quantity: number
  packing_type: string
  avg_to_allocate_tea_cost: number
  avg_tea_cost: number
  remark: string
}

export interface TeaAllocation {
  length: number
  init_quantity: any
  id: string
  box_number: string
  lot_no: string
  garden_mark: string
  grade: string
  net_weight: number
  bags: number
  allocated_qty: number
  free_quantity: number  // actual API field name
  free_qty?: number      // legacy alias kept for backwards compat
  allocated_packages: number
  free_packages: number
  standard: string
  sample_allowance: string
  purchased_price: number
  break: string
  invoice_no: string
  blend_line_type: string
  allocation_type?: 'p' | 'w'
}

export interface ManufacturingAllocation {
  id: number
  lot_id: number
  box_number: string
  quantity_kgs: number
  quantity_packages: number
  net_weight: number
  unit_cost: number
  last_amend_date: string
}

export interface ManufacturingAllocationTableData {
  id: number
  lot_id: number
  box_number: string
  quantity_kgs: number
  quantity_packages: number
  unit_cost: number
  net_weight: number
  package_diff: number
  weight_diff: number
  total_cost: number
  option?: string
  garden_mark?: string
  lot_no?: string
  invoice_no?: string
  standard?: string
  broker?: string
  grade?: string
  purchased_qty?: number
  init_quantity?: number
  free_quantity?: number
  allocation_type?: 'p' | 'w'
  free_packages?: number
}

interface Allocation {
  allocation_id: number
  length: any
  quantity_needed: number
  component_id: string
  quantity_allocated: number
  component_name: any
  demand_line_id: string
  sale_order: string
  id: number
  sale_order_id: number
  sale_order_name: string
  contract_number: string
  product_internal_ref: string
  allocated_blend_quantity: number
  tea_cost: number
  sale_order_line_id: number
  product_uom: string
  product_uom_qty: number
  product_id: number
  product_name: string
  quantity: number
  contract_no: string
  tea_weight: number | 0
  quantity_remaining: number | 0
}

export interface TeaBlend {
  id: number
  name: string
  product_id: number
  product_name: string
  customer_id: number
  customer_name: string
  broker: string
  quantity: number
  blend_date: string
  status: string
  export_quantity: number
  allocated_quantity: number
  blended_quantity: number
  to_allocate_quantity: number
  average_cost: number
  manufacturing_allocations: ManufacturingAllocation[]
  allocations: NewCustomerOrdersTableData[]
  propSample?: number
  packing_type: string
  prop_sample_grams: number
  avg_tea_cost: number
  avg_to_allocate_tea_cost: number
  remark: string
}

export interface AddAllocationObject {
  blend_id: number
  lot_id: number
  quantity_packages: number
  quantity_kgs: number
}

export interface AddAllocationArray {
  allocations: [AddAllocationObject]
}

export interface AddSalesAllocation {
  blend_id: number
  demand_line_id: number
  quantity: number
}

export interface StockLot {
  id: number
  box_number: string
  blend_standard_id: number
  standard: string
  package_count: number
  net_weight: number
  free_packages: number
  free_quantity: number
  garden_mark: string
  grade: string
  sample_allowance: string
  purchased_price: number
  break: string
  invoice_no: string
  blend_line_type: string
}

export interface Customer {
  id: number
  name: string
}

export interface CustomerOrder {
  id: number
  name: string
  contract_number: string
  partner_id: number
  partner_name: string
  date_order: string
  amount_total: number
  currency_id: string
  state: string
  total_tea_cost: number
  order_lines: ContractLine[]
}

export interface ContractLine {
  line_reference: string
  line_id: number
  contract_line_no: number
  product_id: number
  product_internal_ref: string
  product_name: string
  product_uom_qty: number
  product_uom: string
  tea_blend_quantity: number
  allocated_blend_quantity: number
  tea_cost: number
  tea_blend_details: OrderBlendDetail[]
}

export interface OrderBlendDetail {
  product_id: number
  product_name: string
  product_internal_ref: string
  tea_weight: number
  uom: string
}

export interface CustomerOrdersTableData {
  id: number
  contract_number: string
  contract_line_no: number
  product_internal_ref: string
  product_uom_qty: number
  product_uom: string
  product_name: string
  product_blend_internal_ref: string
  blend_details: string
  tea_weight: number
  allocated_blend_quantity: number
  product_id: number
  release_number: number
  blending_qty: number
  standard: string
  line_id: number
  allocation_id: number
  quantity_remaining: number
  quantity: number
  line_reference: string
}
export interface NewCustomerOrdersTableData {
  line_reference: string
  finished_product_id: number
  finished_product_name: string
  demand_id: number
  demand_reference: null
  sales_qty: number
  customer_id: number
  customer_name: string
  sale_order: string
  demand_line_id: number
  component_id: number
  component_name: string
  quantity_needed: number
  quantity_allocated: number
  quantity_remaining: number
  quantity: number
  allocations: []
  id: number
  contract_number: string
  contract_line_no: string
  product_internal_ref: string
  product_uom_qty: number
  product_uom: string
  product_name: string
  product_blend_internal_ref: string
  blend_details: string
  tea_weight: number
  allocated_blend_quantity: number
  product_id: number
  release_number: number
  blending_qty: number
  standard: string
  line_id: number
  allocation_id: number
}

export interface BlendCreateReq {
  partner_id: number
  products: [
    {
      product_id: number
      quantity: number
      allocations: [
        {
          sale_order_line_id: number
          quantity: number
        },
      ]
    },
  ]
}

export interface AllocationUpdate {
  allocation_id: number
  quantity: number
}

export interface BatchAllocationUpdateRequest {
  allocations: AllocationUpdate[]
}


export interface Address {
  id: number
  name: string
  address_line_1: string
  address_line_2: string
  city: string
  state: string
  country: string
  postal_code: string
}

export interface Courier {

  id: number
  shipper_address: Address
  shipper_postal_code: string
  recipient_postal_codes: string
  recipient_address: Address
  parcel_weight: number
  parcel_length: number
  parcel_width: number
  parcel_height: number
  service_type: string


}