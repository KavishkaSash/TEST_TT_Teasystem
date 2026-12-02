import { TrackingInfo, ShipmentResponse } from './types'

export class ResponseProcessor {
    // Helper function to extract error details from API responses
    static extractErrorDetails(error: any, serviceProvider: string): string {
        try {
            // Handle axios errors
            if (error?.response?.data) {
                const data = error.response.data

                // Check for DHL errors
                if (serviceProvider.toLowerCase() === 'dhl') {
                    // Handle DHL notifications array
                    if (data.notifications && Array.isArray(data.notifications)) {
                        const messages = data.notifications
                            .map((notif: any) => notif.message || notif.Message)
                            .filter(Boolean)
                        if (messages.length > 0) {
                            return this.formatErrorMessage(messages, 'DHL')
                        }
                    }

                    // Handle raw response with SOAP structure
                    if (data.rawResponse?.data?.['SOAP-ENV:Envelope']?.['SOAP-ENV:Body']?.['shipresp:ShipmentResponse']?.Notification) {
                        const notifications = data.rawResponse.data['SOAP-ENV:Envelope']['SOAP-ENV:Body']['shipresp:ShipmentResponse'].Notification
                        const messages = notifications.map((notif: any) => notif.Message).filter(Boolean)
                        if (messages.length > 0) {
                            return this.formatErrorMessage(messages, 'DHL')
                        }
                    }

                    if (data.message) return `DHL Error: ${data.message}`
                    if (data.error) return `DHL Error: ${data.error}`
                }

                // Check for FedEx errors
                if (serviceProvider.toLowerCase() === 'fedex') {
                    // FedEx error array: data.errors or data.output.errors
                    const errorArrays = [data.errors, data.output?.errors].filter(Array.isArray)
                    for (const arr of errorArrays) {
                        const messages = arr
                            .map((e: any) => e?.message || e?.code)
                            .filter(Boolean)
                        if (messages.length > 0) {
                            return this.formatErrorMessage(messages, 'FedEx')
                        }
                    }

                    if (data.notifications && Array.isArray(data.notifications)) {
                        const messages = data.notifications
                            .map((notif: any) => notif.message)
                            .filter(Boolean)
                        if (messages.length > 0) {
                            return this.formatErrorMessage(messages, 'FedEx')
                        }
                    }

                    if (data.Notification && Array.isArray(data.Notification)) {
                        const messages = data.Notification
                            .map((notif: any) => notif.Message)
                            .filter(Boolean)
                        if (messages.length > 0) {
                            return this.formatErrorMessage(messages, 'FedEx')
                        }
                    }

                    if (data.message) return `FedEx Error: ${data.message}`
                    if (data.error) return `FedEx Error: ${data.error}`
                }

                // Generic data handling
                if (typeof data === 'string') return data
                if (data.message) return data.message
                if (data.error) return data.error

                // Last resort - show formatted JSON but limit length
                const jsonStr = JSON.stringify(data, null, 2)
                return jsonStr.length > 500 ? `${jsonStr.substring(0, 500)}...` : jsonStr
            }

            // Handle direct error objects
            if (error?.message) return error.message
            if (error?.error) return error.error

            // Handle string errors
            if (typeof error === 'string') return error

            // Fallback to JSON representation
            const jsonStr = JSON.stringify(error, null, 2)
            return jsonStr.length > 500 ? `${jsonStr.substring(0, 500)}...` : jsonStr
        } catch (parseError) {
            console.error('Error parsing error response:', parseError)
            return `Failed to parse error response: ${error?.message || 'Unknown error'}`
        }
    }

    // Helper function to format error messages nicely
    private static formatErrorMessage(messages: string[], provider: string): string {
        if (messages.length === 1) {
            return `${provider} Error: ${messages[0]}`
        }

        // For multiple messages, format them as a list
        const formattedMessages = messages
            .map((msg, index) => `${index + 1}. ${msg}`)
            .join('\n')

        return `${provider} Errors:\n${formattedMessages}`
    }

    static processDhlResponse(response: any): { trackingInfo: TrackingInfo; shipmentResponse: ShipmentResponse } {
        // Check if response indicates an error
        if (!response?.success || response?.success === false) {
            throw new Error(this.extractErrorDetails(response, 'DHL'))
        }

        const trackingInfo: TrackingInfo = {
            trackingNumber: response.trackingNumber || '',
            eventDescription: "Shipment created successfully",
            eventDate: new Date().toISOString().split('T')[0],
            eventTime: new Date().toTimeString().split(' ')[0],
            location: "N/A",
            serviceProvider: "DHL",
            status: 'in-transit'
        }

        const shipmentResponse: ShipmentResponse = {
            labelPdf: response.labelPdf,
            invoicePdf: response.invoicePdf,
            trackingNumber: response.trackingNumber,
            shipmentId: response.shipmentId,
            shipping_label_pdf: response.labelPdf,
            shipping_invoice_pdf: response.invoicePdf
        }

        return { trackingInfo, shipmentResponse }
    }

    static processFedexResponse(response: any): { trackingInfo: TrackingInfo; shipmentResponse: ShipmentResponse } {
        // Check if response indicates an error
        if (!response?.success || response?.success === false) {
            throw new Error(this.extractErrorDetails(response, 'FedEx'))
        }

        const trackingNumber = this.extractFedexTrackingNumber(response)
        const labelPdf = this.extractFedexLabelPdf(response)
        const invoicePdf = this.extractFedexInvoicePdf(response)

        const trackingInfo: TrackingInfo = {
            trackingNumber: trackingNumber,
            eventDescription: "Shipment created successfully",
            eventDate: new Date().toISOString().split('T')[0],
            eventTime: new Date().toTimeString().split(' ')[0],
            location: "N/A",
            serviceProvider: "FedEx",
            status: 'in-transit'
        }

        const shipmentResponse: ShipmentResponse = {
            labelPdf: labelPdf,
            invoicePdf: invoicePdf,
            trackingNumber: trackingNumber,
            shipmentId: trackingNumber, // FedEx uses tracking number as shipment ID
            shipping_label_pdf: labelPdf,
            shipping_invoice_pdf: invoicePdf
        }

        return { trackingInfo, shipmentResponse }
    }

    private static extractFedexTrackingNumber(response: any): string {
        return response?.output?.completedShipmentDetail?.completedPackageDetails?.[0]?.trackingIds?.[0]?.trackingNumber || ''
    }

    private static extractFedexLabelPdf(response: any): string {
        return response?.output?.completedShipmentDetail?.completedPackageDetails?.[0]?.label?.parts?.[0]?.image || ''
    }

    private static extractFedexInvoicePdf(response: any): string {
        return response?.output?.completedShipmentDetail?.shipmentDocuments?.[0]?.parts?.[0]?.image || ''
    }
}
