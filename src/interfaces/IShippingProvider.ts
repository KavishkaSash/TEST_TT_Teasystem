export interface ITrackingInfo {
    trackingNumber: string
    eventDescription: string
    eventDate: string
    eventTime: string
    location: string
    serviceProvider: string
    status: 'delivered' | 'in-transit' | 'pending' | 'unknown'
}

export interface IShipmentData {
    accountNumber: string
    shipperPhoneNumber: any
    shipperCity: any
    shipperStateCode: any
    shipperCountryCode: any
    shipperStreetLine: any
    recipientPhoneNumber: any
    recipientCompanyName: any
    recipientCity: any
    recipientStateCode: any
    recipientCountryCode: any
    recipientStreetLine: any
    shipDate: any
    recipientPostalCode: string
    shipperPostalCode: string
    shipperPersonName: string
    shipperCompanyName: string
    shipperEmail: string
    recipientPersonName: string
    recipientEmail: string
    weight: number
    length: number
    width: number
    height: number
    exportLineItems: IExportLineItem[]
}

export interface IExportLineItem {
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

export interface IShippingProvider {
    readonly providerName: string
    getTrackingInfo(trackingNumber: string): Promise<ITrackingInfo>
    createShipment(shipmentData: IShipmentData): Promise<{ trackingNumber: string }>
    validateTrackingNumber(trackingNumber: string): boolean
}