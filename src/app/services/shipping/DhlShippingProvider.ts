import { IShippingProvider, ITrackingInfo, IShipmentData } from '@/interfaces/IShippingProvider'
import { useDhlApiMethods } from '@/hooks/useDhlApiMethods'

export class DhlShippingProvider implements IShippingProvider {
    readonly providerName = 'DHL'
    private dhlApi: ReturnType<typeof useDhlApiMethods>

    constructor(dhlApi: ReturnType<typeof useDhlApiMethods>) {
        this.dhlApi = dhlApi
    }

    validateTrackingNumber(trackingNumber: string): boolean {
        if (!trackingNumber?.trim()) return false
        const cleanNumber = trackingNumber.replace(/\s/g, '')
        return cleanNumber.length >= 10 && /^\d+$/.test(cleanNumber)
    }

    async getTrackingInfo(trackingNumber: string): Promise<ITrackingInfo> {
        try {
            const response = await this.dhlApi.getDhlTrackingInfo(trackingNumber.trim())
            return this.extractTrackingInfo(response, trackingNumber)
        } catch (error) {
            return this.createErrorTrackingInfo(trackingNumber, 'Error retrieving DHL tracking info')
        }
    }

    async createShipment(shipmentData: IShipmentData): Promise<{ trackingNumber: string }> {
        try {
            return await this.dhlApi.createShipment(shipmentData)
        } catch (error) {
            throw new Error(`DHL shipment creation failed: ${error}`)
        }
    }

    private extractTrackingInfo(dhlResponse: any, trackingNumber: string): ITrackingInfo {
        try {
            const errorMessage = this.checkDhlResponseForErrors(dhlResponse)
            if (errorMessage) {
                return this.createErrorTrackingInfo(trackingNumber, `DHL Error: ${errorMessage}`)
            }

            const awbInfo = dhlResponse.raw?.["SOAP-ENV:Envelope"]?.["SOAP-ENV:Body"]?.["ser-root:trackShipmentRequestResponse"]?.trackingResponse?.["ns:TrackingResponse"]?.AWBInfo?.ArrayOfAWBInfoItem

            if (awbInfo?.Status?.ActionStatus === "Success") {
                const pieceEvent = awbInfo.Pieces?.PieceInfo?.ArrayOfPieceInfoItem?.PieceEvent?.ArrayOfPieceEventItem

                if (pieceEvent) {
                    return {
                        trackingNumber: awbInfo.AWBNumber || trackingNumber,
                        eventDescription: pieceEvent.ServiceEvent?.Description || 'No description available',
                        eventDate: pieceEvent.Date || '',
                        eventTime: pieceEvent.Time || '',
                        location: pieceEvent.ServiceArea?.Description || 'Unknown location',
                        serviceProvider: 'DHL',
                        status: this.determineStatus(pieceEvent.ServiceEvent?.EventCode, pieceEvent.ServiceEvent?.Description)
                    }
                }
            }

            return this.createErrorTrackingInfo(trackingNumber, 'No tracking data available')
        } catch (error) {
            return this.createErrorTrackingInfo(trackingNumber, 'Error parsing DHL response')
        }
    }

    private checkDhlResponseForErrors(dhlResponse: any): string | null {
        try {
            const awbInfo = dhlResponse.raw?.["SOAP-ENV:Envelope"]?.["SOAP-ENV:Body"]?.["ser-root:trackShipmentRequestResponse"]?.trackingResponse?.["ns:TrackingResponse"]?.AWBInfo?.ArrayOfAWBInfoItem

            if (awbInfo?.Status?.ActionStatus === "Failure") {
                const condition = awbInfo.Status?.Condition?.ArrayOfConditionItem
                return condition?.ConditionData || `DHL API Error - Code: ${condition?.ConditionCode || 'Unknown'}`
            }
            return null
        } catch {
            return "Error parsing DHL response"
        }
    }

    private determineStatus(eventCode?: string, description?: string): ITrackingInfo['status'] {
        if (eventCode === 'OK' || description?.toLowerCase().includes('delivered')) {
            return 'delivered'
        } else if (description?.toLowerCase().includes('transit') || description?.toLowerCase().includes('shipment')) {
            return 'in-transit'
        } else if (description?.toLowerCase().includes('pending')) {
            return 'pending'
        }
        return 'unknown'
    }

    private createErrorTrackingInfo(trackingNumber: string, errorMessage: string): ITrackingInfo {
        return {
            trackingNumber,
            eventDescription: errorMessage,
            eventDate: '',
            eventTime: '',
            location: 'Unknown',
            serviceProvider: 'DHL',
            status: 'unknown'
        }
    }
}