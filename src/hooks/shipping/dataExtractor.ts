// Utility functions for data extraction and processing
export class DataExtractor {
    static extractNameFromEmail(email: string): string {
        if (!email || typeof email !== 'string') return 'Unknown User'

        const username = email.split('@')[0]
        // Convert underscores and dots to spaces, then capitalize each word
        return username
            .replace(/[._-]/g, ' ')
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
    }



    static calculateWeight(sampleLines: any[]): number {
        return sampleLines.reduce((total, line) => total + (line.quantity || 0), 0) / 1000
    }

    static createExportLineItems(sampleLines: any[], unitPrice: number = 10): any[] {
        // Ensure minimum unit price of $1.00 for DHL compliance
        const validUnitPrice = Math.max(unitPrice || 1, 1.00)
        console.log('Creating export line items with :', sampleLines)
        return sampleLines.map((line, index) => ({
            commodityCode: line.commodityCode || "TEA001",
            exportReasonType: "PERMANENT",
            itemNumber: index + 1,
            quantity: 1,
            quantityUnit: "PCS",
            itemDescription: "Tea Sample",
            unitPrice: validUnitPrice,
            netWeight: (line.quantity || 1) / 1000, // Convert grams to kg
            grossWeight: (line.shipment_weight || 1) / 1000, // Add packaging weight
            manufacturingCountryCode: "LK"
        }))
    }



    static formatShipDate(): string {
        return new Date().toISOString().split('T')[0]
    }
}