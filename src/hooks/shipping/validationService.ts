import { PackageDimensions } from './types'

export class ValidationService {
    static validateTrackingNumber(trackingNumber: string, provider: string): boolean {
        if (!trackingNumber || trackingNumber.trim() === '') return false

        const cleanTrackingNumber = trackingNumber.replace(/\s/g, '')

        switch (provider.toLowerCase()) {
            case 'dhl':
                return cleanTrackingNumber.length >= 10 && /^\d+$/.test(cleanTrackingNumber)
            case 'fedex':
                return cleanTrackingNumber.length >= 12 && /^\d+$/.test(cleanTrackingNumber)
            default:
                return cleanTrackingNumber.length >= 10 && /^\d+$/.test(cleanTrackingNumber)
        }
    }

    static validateDimensions(dimensions: PackageDimensions): boolean {
        return dimensions.length > 0 && dimensions.width > 0 && dimensions.height > 0
    }

    static validateShipmentData(data: any, sampleLines: any[]): { isValid: boolean; message: string } {
        if (!data || !data.customerPostalCode) {
            return { isValid: false, message: "Please provide valid customer postal code." }
        }

        if (!sampleLines || sampleLines.length === 0) {
            return { isValid: false, message: "Please provide sample lines for shipment." }
        }

        return { isValid: true, message: "" }
    }

    static validateWeight(weight: number): boolean {
        return weight > 0
    }

    static validatePickupData(pickupData: any): { isValid: boolean; message: string } {
        if (!pickupData) {
            return { isValid: false, message: "Pickup data is required." }
        }

        if (!pickupData.pickupTimestamp) {
            return { isValid: false, message: "Pickup timestamp is required." }
        }

        if (!pickupData.pickupLocationCloseTime) {
            return { isValid: false, message: "Pickup location close time is required." }
        }

        if (!pickupData.shipper?.contact?.personName || !pickupData.shipper?.address?.city) {
            return { isValid: false, message: "Valid shipper information is required." }
        }

        if (!pickupData.pickup?.contact?.personName || !pickupData.pickup?.address?.city) {
            return { isValid: false, message: "Valid pickup location information is required." }
        }

        if (!pickupData.recipient?.contact?.personName || !pickupData.recipient?.address?.city) {
            return { isValid: false, message: "Valid recipient information is required." }
        }

        if (!pickupData.weight || pickupData.weight <= 0) {
            return { isValid: false, message: "Valid package weight is required." }
        }

        if (!this.validateDimensions(pickupData.dimensions)) {
            return { isValid: false, message: "Valid package dimensions are required." }
        }

        return { isValid: true, message: "" }
    }

    static validateFedexPickupData(pickupData: any): { isValid: boolean; message: string } {
        if (!pickupData) {
            return { isValid: false, message: "Pickup data is required." }
        }

        // Validate required fields for FedEx pickup
        if (!pickupData.pickupTimestamp) {
            return { isValid: false, message: "Pickup timestamp (readyDateTimestamp) is required." }
        }

        if (!pickupData.pickupLocationCloseTime) {
            return { isValid: false, message: "Pickup location close time (customerCloseTime) is required." }
        }

        // Validate pickup location contact and address
        const pickupLocation = pickupData.pickup || pickupData.shipper
        if (!pickupLocation?.contact?.personName) {
            return { isValid: false, message: "Pickup location contact person name is required." }
        }

        if (!pickupLocation?.contact?.phoneNumber) {
            return { isValid: false, message: "Pickup location contact phone number is required." }
        }

        if (!pickupLocation?.address?.streetLines || pickupLocation.address.streetLines.length === 0) {
            return { isValid: false, message: "Pickup location street address is required." }
        }

        if (!pickupLocation?.address?.city) {
            return { isValid: false, message: "Pickup location city is required." }
        }

        if (!pickupLocation?.address?.postalCode) {
            return { isValid: false, message: "Pickup location postal code is required." }
        }

        if (!pickupLocation?.address?.countryCode) {
            return { isValid: false, message: "Pickup location country code is required." }
        }

        // Validate dimensions if provided
        if (pickupData.dimensions && !this.validateDimensions(pickupData.dimensions)) {
            return { isValid: false, message: "Valid package dimensions are required." }
        }

        return { isValid: true, message: "" }
    }

    static validateContactInfo(contact: any): boolean {
        return contact &&
            contact.personName &&
            contact.companyName &&
            contact.phoneNumber &&
            contact.emailAddress
    }

    static validateAddressInfo(address: any): boolean {
        return address &&
            address.streetLines &&
            address.city &&
            address.countryCode
    }
}