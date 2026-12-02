// Shipping operation types and interfaces
export interface TrackingInfo {
    trackingNumber: string
    eventDescription: string
    eventDate: string
    eventTime: string
    location: string
    serviceProvider: string
    status: 'delivered' | 'in-transit' | 'pending' | 'unknown'
}

export interface PackageType {
    id: string
    name: string
    description: string
    length: number
    width: number
    height: number
}

export interface PackageDimensions {
    length: number
    width: number
    height: number
}

export interface SampleData {
    packaging_type?: {
        id?: string
        name?: string
        description?: string
        length?: number
        width?: number
        height?: number
    }
}

export interface ShipmentResponse {
    labelPdf?: string
    invoicePdf?: string
    trackingNumber?: string
    shipmentId?: string
    shipping_label_pdf?: string
    shipping_invoice_pdf?: string
}

export interface ShipmentData {
    customerPostalCode: string
    customerName: string
    customerEmail: string
    customerPhone: string
    customerAddress: string
    customerCity?: string
    customerState?: string
    customerCountryCode: string
    requestingUser: string
    unitPrice?: number
    packageWeight?: number
    reference?: string
    fedexAccountNumber?: string
    courier_service_id?: string
    sampleData?: any
    total_weight: number
}

export interface ExportLineItem {
    commodityCode: string
    exportReasonType: string
    itemNumber: number
    quantity: number
    quantityUnit: string
    itemDescription: string
    unitPrice: number
    netWeight: number
    grossWeight: number
    manufacturingCountryCode: string
}

export interface ContactInfo {
    personName: string
    companyName: string
    phoneNumber: string
    emailAddress: string
}

export interface AddressInfo {
    streetLines: string
    streetLines2?: string
    streetLines3?: string
    city: string
    postalCode: string
    countryCode: string
}

export interface PickupData {
    pickupTimestamp: string
    pickupLocationCloseTime: string
    specialPickupInstruction?: string
    pickupLocation: string
    numberOfPieces: number
    description: string
    shipper: {
        contact: ContactInfo
        address: AddressInfo
    }
    pickup: {
        contact: ContactInfo
        address: AddressInfo
    }
    recipient: {
        contact: ContactInfo
        address: AddressInfo
    }
    weight: number
    dimensions: PackageDimensions
    customerReferences?: string
}

export interface PickupResponse {
    success: boolean
    message?: string
    pickupNumber?: string
    confirmationNumber?: string
    data?: any
}