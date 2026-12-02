import { TrackingInfo } from './types'

export class TrackingExtractor {
    static extractDhlTracking(dhlResponse: any, trackingNumber: string): TrackingInfo {
        try {
            const awbInfo = this.extractDhlAwbInfo(dhlResponse)

            if (this.isDhlErrorResponse(awbInfo)) {
                return this.createDhlErrorResponse(awbInfo, trackingNumber)
            }

            if (this.isDhlSuccessResponse(awbInfo)) {
                const pieceEvent = this.extractDhlPieceEvent(awbInfo)
                if (pieceEvent) {
                    return this.parseDhlTrackingData(pieceEvent, awbInfo, trackingNumber)
                }
            }

            return this.createDefaultDhlResponse(trackingNumber)
        } catch (error) {
            console.error('Error extracting DHL tracking info:', error)
            return this.createDhlErrorTrackingInfo(trackingNumber)
        }
    }

    static extractFedexTracking(fedexResponse: any, trackingNumber: string): TrackingInfo {
        try {
            if (!this.isFedexResponseValid(fedexResponse)) {
                return this.createDefaultFedexResponse(trackingNumber)
            }

            const trackResult = this.findFedexTrackResult(fedexResponse, trackingNumber)
            if (!trackResult) {
                return this.createFedexNotFoundResponse(trackingNumber)
            }

            const trackData = trackResult.trackResults[0]
            const latestStatus = trackData.latestStatusDetail
            const scanEvents = trackData.scanEvents || []
            const latestEvent = scanEvents.length > 0 ? scanEvents[0] : null

            const location = this.extractFedexLocation(latestStatus, latestEvent)
            const status = this.determineFedexStatus(latestStatus)
            const eventDescription = this.buildFedexEventDescription(latestStatus)
            const { eventDate, eventTime } = this.extractFedexDateTime(latestEvent, trackData)

            return {
                trackingNumber: trackData.trackingNumberInfo?.trackingNumber || trackingNumber,
                eventDescription,
                eventDate,
                eventTime,
                location: location || 'Unknown location',
                serviceProvider: 'FedEx',
                status
            }
        } catch (error) {
            console.error('Error extracting FedEx tracking info:', error)
            return this.createFedexErrorTrackingInfo(trackingNumber)
        }
    }

    // DHL Helper Methods
    private static extractDhlAwbInfo(dhlResponse: any): any {
        return dhlResponse.raw?.["SOAP-ENV:Envelope"]?.["SOAP-ENV:Body"]?.["ser-root:trackShipmentRequestResponse"]?.trackingResponse?.["ns:TrackingResponse"]?.AWBInfo?.ArrayOfAWBInfoItem
    }

    private static isDhlErrorResponse(awbInfo: any): boolean {
        return awbInfo?.Status?.ActionStatus === "Failure"
    }

    private static isDhlSuccessResponse(awbInfo: any): boolean {
        return awbInfo && awbInfo.Status?.ActionStatus === "Success"
    }

    private static extractDhlErrorMessage(awbInfo: any): string {
        const condition = awbInfo.Status?.Condition?.ArrayOfConditionItem
        return condition?.ConditionData || `DHL API Error - Code: ${condition?.ConditionCode || 'Unknown'}`
    }

    private static extractDhlPieceEvent(awbInfo: any): any {
        return awbInfo.Pieces?.PieceInfo?.ArrayOfPieceInfoItem?.PieceEvent?.ArrayOfPieceEventItem
    }

    private static parseDhlTrackingData(pieceEvent: any, awbInfo: any, trackingNumber: string): TrackingInfo {
        const eventCode = pieceEvent.ServiceEvent?.EventCode
        const description = pieceEvent.ServiceEvent?.Description
        const date = pieceEvent.Date
        const time = pieceEvent.Time
        const location = pieceEvent.ServiceArea?.Description

        const status = this.determineDhlStatus(eventCode, description)

        return {
            trackingNumber: awbInfo.AWBNumber || trackingNumber,
            eventDescription: description || 'No description available',
            eventDate: date || '',
            eventTime: time || '',
            location: location || 'Unknown location',
            serviceProvider: 'DHL',
            status
        }
    }

    private static determineDhlStatus(eventCode: string, description: string): TrackingInfo['status'] {
        if (eventCode === 'OK' || description?.toLowerCase().includes('delivered')) {
            return 'delivered'
        } else if (description?.toLowerCase().includes('transit') || description?.toLowerCase().includes('shipment')) {
            return 'in-transit'
        } else if (description?.toLowerCase().includes('pending')) {
            return 'pending'
        }
        return 'unknown'
    }

    private static createDhlErrorResponse(awbInfo: any, trackingNumber: string): TrackingInfo {
        const errorMessage = this.extractDhlErrorMessage(awbInfo)
        return {
            trackingNumber,
            eventDescription: `DHL Error: ${errorMessage}`,
            eventDate: '',
            eventTime: '',
            location: 'Unknown',
            serviceProvider: 'DHL',
            status: 'unknown'
        }
    }

    private static createDefaultDhlResponse(trackingNumber: string): TrackingInfo {
        return {
            trackingNumber,
            eventDescription: 'No tracking data available',
            eventDate: '',
            eventTime: '',
            location: 'Unknown location',
            serviceProvider: 'DHL',
            status: 'unknown'
        }
    }

    private static createDhlErrorTrackingInfo(trackingNumber: string): TrackingInfo {
        return {
            trackingNumber,
            eventDescription: 'Error retrieving tracking info',
            eventDate: '',
            eventTime: '',
            location: 'Unknown',
            serviceProvider: 'DHL',
            status: 'unknown'
        }
    }

    // FedEx Helper Methods
    private static isFedexResponseValid(fedexResponse: any): boolean {
        return fedexResponse?.output?.completeTrackResults && fedexResponse.output.completeTrackResults.length > 0
    }

    private static findFedexTrackResult(fedexResponse: any, trackingNumber: string): any {
        const trackResult = fedexResponse.output.completeTrackResults.find((result: any) =>
            result.trackingNumber === trackingNumber
        )
        return trackResult?.trackResults && trackResult.trackResults.length > 0 ? trackResult : null
    }

    private static extractFedexLocation(latestStatus: any, latestEvent: any): string {
        if (latestStatus?.scanLocation) {
            const scanLoc = latestStatus.scanLocation
            return this.formatLocationString(scanLoc.city, scanLoc.stateOrProvinceCode, scanLoc.countryCode)
        } else if (latestEvent?.scanLocation) {
            const eventLoc = latestEvent.scanLocation
            return this.formatLocationString(eventLoc.city, eventLoc.stateOrProvinceCode, eventLoc.countryCode)
        }
        return 'Unknown location'
    }

    private static formatLocationString(city?: string, state?: string, country?: string): string {
        return `${city || ''}, ${state || ''}, ${country || ''}`.replace(/^,\s*|,\s*$/g, '')
    }

    private static determineFedexStatus(latestStatus: any): TrackingInfo['status'] {
        const statusCode = latestStatus?.code || latestStatus?.derivedCode
        return this.mapFedexStatusCode(statusCode) || this.analyzeDescriptionForStatus(latestStatus?.description)
    }

    private static mapFedexStatusCode(statusCode: string): TrackingInfo['status'] | null {
        switch (statusCode) {
            case 'DL':
                return 'delivered'
            case 'IT':
            case 'OD':
            case 'AR':
            case 'DP':
            case 'AO':
            case 'PU':
                return 'in-transit'
            case 'IN':
            case 'OC':
                return 'pending'
            default:
                return null
        }
    }

    private static analyzeDescriptionForStatus(description?: string): TrackingInfo['status'] {
        if (!description) return 'unknown'

        const desc = description.toLowerCase()
        if (desc.includes('delivered')) {
            return 'delivered'
        } else if (desc.includes('transit') || desc.includes('vehicle') || desc.includes('facility') || desc.includes('picked')) {
            return 'in-transit'
        } else if (desc.includes('initiated') || desc.includes('information sent')) {
            return 'pending'
        }
        return 'unknown'
    }

    private static buildFedexEventDescription(latestStatus: any): string {
        let eventDescription = latestStatus?.description || 'No description available'

        if (latestStatus?.ancillaryDetails && latestStatus.ancillaryDetails.length > 0) {
            const additionalInfo = latestStatus.ancillaryDetails[0].reasonDescription
            if (additionalInfo) {
                eventDescription += ` - ${additionalInfo}`
            }
        }

        return eventDescription
    }

    private static extractFedexDateTime(latestEvent: any, trackData: any): { eventDate: string; eventTime: string } {
        let eventDate = ''
        let eventTime = ''

        if (latestEvent?.date) {
            const dateTime = new Date(latestEvent.date)
            eventDate = dateTime.toISOString().split('T')[0]
            eventTime = dateTime.toTimeString().split(' ')[0]
        } else {
            const deliveryDateTime = trackData.dateAndTimes?.find((dt: any) => dt.type === 'ACTUAL_DELIVERY')
            if (deliveryDateTime?.dateTime) {
                const dateTime = new Date(deliveryDateTime.dateTime)
                eventDate = dateTime.toISOString().split('T')[0]
                eventTime = dateTime.toTimeString().split(' ')[0]
            }
        }

        return { eventDate, eventTime }
    }

    private static createDefaultFedexResponse(trackingNumber: string): TrackingInfo {
        return {
            trackingNumber,
            eventDescription: 'No tracking data available',
            eventDate: '',
            eventTime: '',
            location: 'Unknown',
            serviceProvider: 'FedEx',
            status: 'unknown'
        }
    }

    private static createFedexNotFoundResponse(trackingNumber: string): TrackingInfo {
        return {
            trackingNumber,
            eventDescription: 'Tracking number not found',
            eventDate: '',
            eventTime: '',
            location: 'Unknown',
            serviceProvider: 'FedEx',
            status: 'unknown'
        }
    }

    private static createFedexErrorTrackingInfo(trackingNumber: string): TrackingInfo {
        return {
            trackingNumber,
            eventDescription: 'Error retrieving tracking info',
            eventDate: '',
            eventTime: '',
            location: 'Unknown',
            serviceProvider: 'FedEx',
            status: 'unknown'
        }
    }
}