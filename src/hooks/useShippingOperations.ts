import { useState, useEffect, useMemo } from 'react'
import { useToast } from '@/components/ui/use-toast'
import { useDhlApiMethods } from '@/hooks/useDhlApiMethods'
import { useFedexApiMethods } from '@/hooks/useFedexApiMethods'

// Import services and types
import {
    TrackingInfo,
    SampleData,
    PackageDimensions,
    ShipmentResponse,
    ShipmentData,
    PickupData,
    PickupResponse,
    createPackageTypes,
    ValidationService,
    DataExtractor,
    TrackingExtractor,
    ShipmentDataBuilder,
    ResponseProcessor
} from './shipping'

/**
 * useShippingOperations Hook
 * 
 * Provides comprehensive shipping operations for DHL and FedEx including:
 * - Shipment creation and tracking
 * - Pickup scheduling with provider-specific formatting
 * 
 * FedEx Pickup Structure:
 * The hook automatically transforms generic PickupData to FedEx-specific format:
 * {
 *   associatedAccountNumber: { value: "123456789" },
 *   originDetail: {
 *     pickupLocation: { 
 *       contact: { personName: "Contact Name", phoneNumber: "1234567890" }, 
 *       address: { streetLines: ["10 Fedex Pkwy"], city: "Collierville", stateOrProvinceCode: "TN", postalCode: "38017", countryCode: "US" } 
 *     },
 *     readyDateTimestamp: "2023-06-21T11:00:00Z",
 *     customerCloseTime: "17:00:00"
 *   },
 *   carrierCode: "FDXE"
 * }
 * 
 * Usage:
 * const { createPickup, createFedexPickupData } = useShippingOperations()
 * 
 * // For automated pickup creation:
 * await createPickup(pickupData, "fedex")
 * 
 * // For manual data transformation:
 * const fedexFormatted = createFedexPickupData(pickupData, customConfig)
 */

export const useShippingOperations = (sampleData?: SampleData) => {
    const { toast } = useToast()
    const { getDhlTrackingInfo, createShipment: createDhlShipment, getDhlShippingLabels, createPickup: createDhlPickup } = useDhlApiMethods()
    const { getFedexTrackingInfo, createFedexShipment, scheduleFedexPickup } = useFedexApiMethods()

    // FedEx configuration - this should ideally come from environment variables or app config
    const fedexConfig = useMemo(() => ({
        accountNumber: "123456789", // Replace with actual FedEx account number
        carrierCode: "FDXE"
    }), [])

    // Create package types with optional SampleData
    const packageTypes = useMemo(() => createPackageTypes(sampleData), [sampleData])

    // Set default package type from sampleData if available
    const defaultPackageType = useMemo(() =>
        sampleData?.packaging_type?.id && packageTypes.some(pkg => pkg.id === sampleData.packaging_type?.id)
            ? sampleData.packaging_type.id
            : "",
        [sampleData, packageTypes]
    )

    // State management
    const [selectedPackageType, setSelectedPackageType] = useState<string>(defaultPackageType)
    const [packageDimensions, setPackageDimensions] = useState<PackageDimensions>(() => ({
        length: defaultPackageType
            ? packageTypes.find(pkg => pkg.id === defaultPackageType)?.length ?? 0
            : 0,
        width: defaultPackageType
            ? packageTypes.find(pkg => pkg.id === defaultPackageType)?.width ?? 0
            : 0,
        height: defaultPackageType
            ? packageTypes.find(pkg => pkg.id === defaultPackageType)?.height ?? 0
            : 0
    }))
    const [trackingInfo, setTrackingInfo] = useState<TrackingInfo | null>(null)
    const [trackingLoading, setTrackingLoading] = useState(false)
    const [shipmentResponse, setShipmentResponse] = useState<ShipmentResponse | null>(null)
    const [pickupResponse, setPickupResponse] = useState<PickupResponse | null>(null)
    const [pickupLoading, setPickupLoading] = useState(false)

    // Update selectedPackageType and dimensions if sampleData changes
    useEffect(() => {
        if (
            sampleData?.packaging_type?.id &&
            packageTypes.some(pkg => pkg.id === sampleData.packaging_type?.id)
        ) {
            setSelectedPackageType(sampleData.packaging_type.id)
            setPackageDimensions({
                length: sampleData.packaging_type.length ?? 0,
                width: sampleData.packaging_type.width ?? 0,
                height: sampleData.packaging_type.height ?? 0,
            })
        }
    }, [sampleData, packageTypes])

    // Handler functions
    const handlePackageTypeChange = (packageTypeId: string) => {
        setSelectedPackageType(packageTypeId)
        const packageType = packageTypes.find(pkg => pkg.id === packageTypeId)
        if (packageType && packageTypeId !== "custom") {
            setPackageDimensions({
                length: packageType.length,
                width: packageType.width,
                height: packageType.height
            })
        } else if (packageTypeId === "custom") {
            setPackageDimensions({
                length: 0,
                width: 0,
                height: 0
            })
        }
    }

    const handleDimensionChange = (dimension: 'length' | 'width' | 'height', value: number) => {
        setPackageDimensions(prev => ({
            ...prev,
            [dimension]: value
        }))
    }

    // Fetch tracking information using the new service
    const fetchTrackingInfo = async (trackingNumber: string, serviceProvider: string) => {
        if (!trackingNumber) {
            toast({
                variant: "destructive",
                title: "Invalid Tracking Number",
                description: "Please provide a valid tracking number.",
            })
            return
        }

        try {
            setTrackingLoading(true)
            let response
            let extractedInfo

            switch (serviceProvider.toLowerCase()) {
                case "dhl":
                    response = await getDhlTrackingInfo(trackingNumber.trim())
                    console.log("DHL Response:", response)
                    extractedInfo = TrackingExtractor.extractDhlTracking(response, trackingNumber)
                    break

                case "fedex":
                    response = await getFedexTrackingInfo(trackingNumber.trim())
                    console.log("FedEx Response:", response)
                    extractedInfo = TrackingExtractor.extractFedexTracking(response, trackingNumber)
                    break

                default:
                    toast({
                        variant: "destructive",
                        title: "Unsupported Provider",
                        description: `${serviceProvider} is not supported.`,
                    })
                    return
            }

            setTrackingInfo(extractedInfo)

            if (extractedInfo.eventDescription?.startsWith('Error')) {
                toast({
                    variant: "destructive",
                    title: "Tracking Error",
                    description: extractedInfo.eventDescription,
                })
            } else {
                toast({
                    variant: "default",
                    title: "Tracking Updated",
                    description: `Status: ${extractedInfo.eventDescription}`,
                })
            }
        } catch (error) {
            console.error("Error fetching tracking info:", error)
            const errorDetails = ResponseProcessor.extractErrorDetails(error, serviceProvider)
            toast({
                variant: "destructive",
                title: "Tracking Error",
                description: errorDetails || "Failed to fetch tracking information. Please check the tracking number and try again.",
            })
        } finally {
            setTrackingLoading(false)
        }
    }

    // Create shipment using the new services
    const createShipment = async (data: any, sampleLines: any[], serviceProvider: string) => {
        console.log("Creating shipment with data:", data)

        // Validate shipment data
        const validationResult = ValidationService.validateShipmentData(data, sampleLines)
        if (!validationResult.isValid) {
            toast({
                variant: "destructive",
                title: "Invalid Data",
                description: validationResult.message,
            })
            return
        }

        if (!selectedPackageType || !ValidationService.validateDimensions(packageDimensions)) {
            toast({
                variant: "destructive",
                title: "Package Dimensions Required",
                description: "Please select a package type and ensure all dimensions are greater than 0.",
            })
            return
        }

        // Use packageWeight from form if available, otherwise calculate from sampleLines
        const totalWeight = data.packageWeight || DataExtractor.calculateWeight(sampleLines)
        if (!ValidationService.validateWeight(totalWeight)) {
            toast({
                variant: "destructive",
                title: "Invalid Weight",
                description: "Total weight must be greater than 0 kg.",
            })
            return
        }

        console.log("Using weight for shipment:", {
            packageWeight: data.packageWeight,
            calculatedWeight: DataExtractor.calculateWeight(sampleLines),
            finalWeight: totalWeight
        })

        try {
            const exportLineItems = DataExtractor.createExportLineItems(sampleLines, data.unitPrice)
            console.log("Selected courier service ID:", data.courier_service_id)

            let response
            let processedResult

            if (serviceProvider.toLowerCase() === "dhl") {
                const shipmentData = ShipmentDataBuilder.buildDhlShipmentData(
                    data as ShipmentData,
                    totalWeight,
                    packageDimensions,
                    exportLineItems
                )
                response = await createDhlShipment(shipmentData)
                console.log("DHL Shipment Response:", response)

                processedResult = ResponseProcessor.processDhlResponse(response)

                toast({
                    variant: "default",
                    title: "Shipment Created",
                    description: "Your DHL shipment has been created successfully.",
                })
            }
            else if (serviceProvider.toLowerCase() === "fedex") {
                const fedexData = ShipmentDataBuilder.buildFedexShipmentData(
                    data as ShipmentData,
                    totalWeight,
                    packageDimensions,
                    exportLineItems
                )
                response = await createFedexShipment(fedexData)
                console.log("FedEx Shipment Response:", response)

                // Handle FedEx response directly since it's already properly structured
                processedResult = {
                    shipmentResponse: response,
                    trackingInfo: {
                        trackingNumber: response.trackingNumber || '',
                        serviceProvider: 'fedex',
                        eventDescription: 'Shipment created successfully',
                        eventDate: new Date().toISOString().split('T')[0],
                        eventTime: new Date().toLocaleTimeString(),
                        location: 'Origin',
                        status: 'in-transit' as const
                    }
                }

                toast({
                    variant: "default",
                    title: "Shipment Created",
                    description: "Your FedEx shipment has been created successfully.",
                })
            } else {
                throw new Error(`Unsupported service provider: ${serviceProvider}`)
            }

            // Update state with processed results
            if (processedResult) {
                setShipmentResponse(processedResult.shipmentResponse)
                setTrackingInfo(processedResult.trackingInfo)
            }

            return {
                ...response,
                trackingNumber: processedResult?.trackingInfo.trackingNumber || response.trackingNumber,
                success: response.success !== false, // Ensure success is properly set
                downloadUrl: response.downloadUrl,
                labelPdf: response.labelPdf,
                invoicePdf: response.invoicePdf,
                warnings: response.warnings || []
            }
        } catch (error) {
            console.error(`Error creating ${serviceProvider} shipment:`, error)
            const errorDetails = ResponseProcessor.extractErrorDetails(error, serviceProvider)
            toast({
                variant: "destructive",
                title: "Shipment Error",
                description: errorDetails || `Failed to create ${serviceProvider} shipment. Please try again.`,
            })
            throw error
        }
    }

    // Create pickup request
    const createPickup = async (pickupData: PickupData, serviceProvider: string) => {
        console.log("Creating pickup with data:", pickupData)

        // Use service-specific validation
        let validationResult
        if (serviceProvider.toLowerCase() === "fedex") {
            validationResult = ValidationService.validateFedexPickupData(pickupData)
        } else {
            // Default validation for other providers (like DHL)
            validationResult = ValidationService.validatePickupData(pickupData)
        }

        if (!validationResult.isValid) {
            toast({
                variant: "destructive",
                title: "Invalid Pickup Data",
                description: validationResult.message,
            })
            return
        }

        try {
            setPickupLoading(true)
            let response: PickupResponse

            if (serviceProvider.toLowerCase() === "dhl") {
                const dhlResponse = await createDhlPickup(pickupData)
                console.log("DHL Pickup Response:", dhlResponse)

                // Transform DHL response to PickupResponse format
                response = {
                    success: dhlResponse.success,
                    message: dhlResponse.message,
                    confirmationNumber: dhlResponse.confirmationNumber,
                    data: dhlResponse.data
                }

                if (response.success) {
                    const description = response.confirmationNumber
                        ? `Your DHL pickup has been scheduled successfully. Confirmation: ${response.confirmationNumber}`
                        : "Your DHL pickup has been scheduled successfully."

                    toast({
                        variant: "default",
                        title: "Pickup Scheduled",
                        description,
                    })
                } else {
                    toast({
                        variant: "destructive",
                        title: "Pickup Failed",
                        description: response.message || "Failed to schedule pickup.",
                    })
                }
            } else if (serviceProvider.toLowerCase() === "fedex") {
                console.log("Scheduling FedEx pickup with data:", pickupData)

                // Transform pickup data to FedEx-specific format using configuration
                const fedexPickupData = ShipmentDataBuilder.buildFedexPickupData(pickupData, fedexConfig)
                console.log("Transformed FedEx pickup data:", fedexPickupData)

                const fedexResponse = await scheduleFedexPickup(fedexPickupData)
                console.log("FedEx Pickup Response:", fedexResponse)

                // Transform FedEx response to PickupResponse format
                response = {
                    success: fedexResponse.success,
                    message: fedexResponse.message,
                    confirmationNumber: fedexResponse.confirmationNumber || fedexResponse.pickupId,
                    data: fedexResponse.data
                }

                if (response.success) {
                    const description = response.confirmationNumber
                        ? `Your FedEx pickup has been scheduled successfully. Confirmation: ${response.confirmationNumber}`
                        : "Your FedEx pickup has been scheduled successfully."

                    toast({
                        variant: "default",
                        title: "Pickup Scheduled",
                        description,
                    })
                } else {
                    toast({
                        variant: "destructive",
                        title: "Pickup Failed",
                        description: response.message || "Failed to schedule FedEx pickup.",
                    })
                }
            } else {
                toast({
                    variant: "destructive",
                    title: "Unsupported Provider",
                    description: `${serviceProvider} pickup is not supported yet.`,
                })
                return
            }

            setPickupResponse(response)
            return response
        } catch (error) {
            console.error(`Error creating ${serviceProvider} pickup:`, error)
            const errorMessage = error instanceof Error ? error.message : `Failed to create ${serviceProvider} pickup. Please try again.`
            toast({
                variant: "destructive",
                title: "Pickup Error",
                description: errorMessage,
            })
            throw error
        } finally {
            setPickupLoading(false)
        }
    }

    // Helper function to create FedEx-formatted pickup data
    const createFedexPickupData = (pickupData: PickupData, customConfig?: any) => {
        const config = customConfig ? { ...fedexConfig, ...customConfig } : fedexConfig
        return ShipmentDataBuilder.buildFedexPickupData(pickupData, config)
    }

    // PDF download helpers (works with base64 from FedEx endpoints)
    const base64PdfToBlob = (base64: string) => {
        const cleaned = base64.replace(/^data:application\/pdf;base64,/, '')
        const byteChars = typeof atob === 'function' ? atob(cleaned) : Buffer.from(cleaned, 'base64').toString('binary')
        const byteNumbers = new Array(byteChars.length)
        for (let i = 0; i < byteChars.length; i++) {
            byteNumbers[i] = byteChars.charCodeAt(i)
        }
        const byteArray = new Uint8Array(byteNumbers)
        return new Blob([byteArray], { type: 'application/pdf' })
    }

    const triggerDownload = (blob: Blob, filename: string) => {
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
    }

    const downloadPdf = (base64: string | null | undefined, filename: string) => {
        if (!base64) {
            toast({
                variant: 'destructive',
                title: 'Download Not Available',
                description: 'No PDF content to download.'
            })
            return
        }
        try {
            const blob = base64PdfToBlob(base64)
            triggerDownload(blob, filename)
            toast({ title: 'Download Completed', description: `${filename} downloaded.` })
        } catch (error: any) {
            console.error('Error downloading PDF:', error)
            toast({
                variant: 'destructive',
                title: 'Download Failed',
                description: error?.message || 'Failed to download PDF.'
            })
        }
    }

    return {
        trackingInfo,
        trackingLoading,
        selectedPackageType,
        packageDimensions,
        packageTypes,
        supportedProviders: ['dhl', 'fedex'],
        shipmentResponse,
        pickupResponse,
        pickupLoading,
        handlePackageTypeChange,
        handleDimensionChange,
        fetchTrackingInfo,
        createShipment,
        createPickup,
        setTrackingInfo,
        getDhlShippingLabels,
        createFedexPickupData,
        downloadPdf,
        fedexConfig
    }
}