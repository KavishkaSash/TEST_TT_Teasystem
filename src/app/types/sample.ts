export interface TrackingStage {
  date: string
  completed: boolean
}

export interface TrackingStages {
  handover_to_courier: TrackingStage
  package_to_collection: TrackingStage
  package_shipped: TrackingStage
  package_arrived: TrackingStage
  picked_by_clearance: TrackingStage
}

export interface RequestedSample {
  name: string
  standerd_code: string
  product_name: string
  net_weight: number
  reference: string
  store_stat: string
}

export interface CourierService {
  name: string
  charges: number
}

export interface Trader {
  id: string
  name: string
  phone: string
  email: string
  contact_address_complete: string
  country_id: [number, string] | false
}

export interface Customer {
  type: string
  opportunity_id: null | undefined
  lead_id?: number | null
  id: null | undefined
  name: string
  address: string
  country: string
  email: string
  phone: string
}

export interface Sample {
  customer_postal_code: string
  customerPostalCode: any
  customer_email: string
  customer_phone: string
  email: string
  mobile: string
  courierService_id: any
  customer_country_code: any
  zip: string
  unit_price?: number
  name?: string
  status_changed_at?: string
  packaging_type: string
  package_dimension_width: number
  package_dimension_length: number
  package_dimension_height: number
  courier_service_name: string
  requesting_user_email: string | null | undefined
  service_provider: string
  total_lines: number
  create_date: string
  trader_name: string
  customer_country: string
  customer_name: string
  customer_address: string
  customer_city?: string
  customer_state?: string
  sample_type: any
  trader_id: any
  customer_id: any
  trader_id_name: string
  request_date: string
  customer_id_name: string
  id: number
  reference: string
  creation_date: string
  expected_delivery: string
  customer: Customer
  status: string
  requested_samples: RequestedSample[]
  courier_service: CourierService
  sample_storing_area: string
  trader: string
  tracking_number: string
  tracking_stages: TrackingStages
  shipmentId?: string
  shipping_label_pdf?: string | boolean
  shipping_invoice_pdf?: string | boolean
  customer_postcode?: string
  pickup_confirmation_number?: string
  pickup_date?: string
  pickup_location?: string
  pickup_instructions?: string
  pickup_close_time?: string
}

export interface ApiResponse<T> {
  data?: T
  error?: string
}

export interface StatusType {
  status: 'sent' | 'draft' | 'done' | 'cancel' | string | null | undefined
}

interface Sample1 {
  id: string
  reference: string
  creationdate: string
  ed: string
  customer: {
    name: string
    address: string
    country: string
  }
  status: string
  requested_samples: {
    name: string
    standerd: string
    net_weight: number
    reference: string
    store_stat: string
  }[]
  courier_service: {
    name: string
    charges: number
  }
  sample_storing_area: string
  trader: string
  tracking_number: string
  tracking_stages: {
    handover_to_courier: {
      date: string
      completed: boolean
    }
    package_to_collection: {
      date: string
      completed: boolean
    }
    package_shipped: {
      date: string
      completed: boolean
    }
    package_arrived: {
      date: string
      completed: boolean
    }
    picked_by_clearance: {
      date: string
      completed: boolean
    }
  }
}
