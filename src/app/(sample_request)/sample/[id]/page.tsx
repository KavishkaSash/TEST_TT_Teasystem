'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSampleApiMethods } from '@/hooks/useSampleApiMethods'
import { useToast } from '@/components/ui/use-toast'
import { SampleHeader } from '@/components/SampleTracking/SampleHeader'
import { SampleInfoCards } from '@/components/SampleTracking/SampleInfoCards'

import { ConfirmationDialog } from '@/components/SampleTracking/ConfirmationDialog'
import { LoadingSpinner } from '@/components/SampleTracking/LoadingSpinner'
import { useSampleState } from '@/hooks/useSampleState'
import { useShippingOperations } from '@/hooks/useShippingOperations'
import { Sample } from '@/app/types/sample'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { AlertTriangle, X, Download } from 'lucide-react'
import { SampleTabs } from '@/components/SampleTracking/SampleTabs'
import { extractDhlMessages } from '@/utils/dhlError'

export default function SampleDetailsPage({
  params,
}: {
  params: { id: number }
}) {
  const router = useRouter()
  const { toast } = useToast()
  const { getSampleById, updateSample, createSampleLine, getCourierServices, updateBulkSampleLines } =
    useSampleApiMethods()

  const {
    sampleData,
    setSampleData,
    sampleLines,
    setSampleLines,
    loading,
    setLoading,
    activeTab,
    setActiveTab,
    showConfirmDialog,
    setShowConfirmDialog,
    selectedSampleId,
    setSelectedSampleId,
    requestNote,
    setRequestNote,
    updateLocalSampleLine,
    courierServices,
    setCourierServices,
  } = useSampleState()

  const {
    trackingInfo,
    trackingLoading,
    selectedPackageType,
    packageDimensions,
    packageTypes,
    supportedProviders,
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
  } = useShippingOperations(sampleData || undefined)

  // Add state for warnings and bulk operations
  const [shipmentWarnings, setShipmentWarnings] = useState<string[]>([])
  const [showWarnings, setShowWarnings] = useState(false)
  const [isSendingBulk, setIsSendingBulk] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  console.log('Sample Lines', sampleLines)
  console.log('Courier Services:', courierServices)

  // Fetch sample data
  const fetchSampleData = async () => {
    try {
      setLoading(true)
      const response = await getSampleById(params.id)
      const data = response.data
      setSampleLines(data.sample_line_ids || [])

      const formatDate = (date: string | number | Date) => {
        if (!date) return null
        const d = new Date(date)
        if (isNaN(d.getTime())) return null
        return d.toLocaleDateString('en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        })
      }

      const processedData = {
        ...data,
        create_date: data.create_date ? formatDate(data.create_date) : null,
        request_date: data.request_date ? formatDate(data.request_date) : null,
        expected_delivery: data.expected_delivery
          ? formatDate(data.expected_delivery)
          : null,
      }

      setSampleData(processedData)
      console.log('Fetched sample data:', processedData)

      // Auto-fetch tracking if tracking number exists
      if (processedData.tracking_number) {
        await fetchTrackingInfo(
          processedData.tracking_number,
          processedData.service_provider || 'dhl',
        )
      }
    } catch (error) {
      console.error('Error fetching sample data:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load sample data. Please try again.',
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchCourierServices = async () => {
    try {
      const response = await getCourierServices()
      console.log('Fetched courier services:', response)
      if (response) {
        setCourierServices(response)
        console.log('Fetched courier services:', response.data)
      } else {
        console.error('No courier services data received')
      }
    } catch (error) {
      console.error('Error fetching courier services:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load courier services. Please try again.',
      })
    }
  }

  // Update sample with pickup info
  const updateSampleWithPickup = async (
    confirmationNumber: string,
    courierService_id: string,
    pickupData?: any,
  ) => {
    console.log('🔄 updateSampleWithPickup called with:', {
      confirmationNumber,
      courierService_id,
      pickupData,
    })

    if (!sampleData) {
      console.log('❌ No sampleData available')
      return
    }

    console.log('BEFORE UPDATE - sampleData:', sampleData)

    try {
      // Format pickup_date to ensure it matches backend format (YYYY-MM-DD HH:MM:SS)
      let formattedPickupDate = pickupData?.pickupTimestamp
      if (formattedPickupDate) {
        // Handle different possible formats
        if (formattedPickupDate.includes('GMT')) {
          // Remove timezone part: "2025-10-14T08:08:00 GMT+05:30" -> "2025-10-14T08:08:00"
          formattedPickupDate = formattedPickupDate.split(' ')[0]
        }
        // Ensure format is YYYY-MM-DD HH:MM:SS
        if (formattedPickupDate.includes('T')) {
          formattedPickupDate = formattedPickupDate.replace('T', ' ')
        }
      }

      const updatePayload = {
        pickup_confirmation_number: confirmationNumber,
        courier_service_id: courierService_id,
        status: 'pickup_scheduled', // Update status to indicate pickup is scheduled
        pickup_date: formattedPickupDate,
        pickup_location: pickupData?.pickupLocation,
        pickup_instructions: pickupData?.specialPickupInstruction,
        pickup_close_time: pickupData?.pickupLocationCloseTime,
      }

      console.log('📤 Sending pickup update payload:', updatePayload)
      const response = await updateSample(sampleData.id, updatePayload)
      console.log('📥 API response:', response.data)

      // Update the sample data with pickup information
      setSampleData((prevData) => {
        if (!prevData) return null

        console.log('📝 Updating sampleData with pickup info from:', prevData)

        const newData: Sample = {
          ...prevData,
          pickup_confirmation_number: confirmationNumber,
          courierService_id: courierService_id,
          status: 'pickup_scheduled',
          pickup_date: formattedPickupDate,
          pickup_location: pickupData?.pickupLocation,
          pickup_instructions: pickupData?.specialPickupInstruction,
          pickup_close_time: pickupData?.pickupLocationCloseTime,
        }

        console.log('📝 New sampleData with pickup:', newData)
        return newData
      })

      toast({
        variant: 'default',
        title: 'Pickup Information Saved',
        description: 'Pickup scheduling information has been saved successfully.',
      })
    } catch (error) {
      console.error('❌ Error updating sample with pickup:', error)
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Failed to save pickup information.',
      })
    }
  }

  // Update sample with tracking info - FIXED VERSION
  const updateSampleWithTracking = async (
    shipmentId: string,
    courierService_id: string,
    updatedCustomerData?: any,
    pdfResponseData?: {
      labelPdf?: string;
      commercialPdf?: string;
      invoicePdf?: string;
      awbPdf?: string;
      manifestPdf?: string;
      customsPdf?: string;
    },
  ) => {
    console.log('🔄 updateSampleWithTracking called with:', {
      courierService_id,
      updatedCustomerData,
    })

    if (!sampleData) {
      console.log('❌ No sampleData available')
      return
    }

    console.log('BEFORE UPDATE - sampleData:', sampleData)

    try {
      const updatePayload = {
        tracking_number: shipmentId,
        courier_service_id: courierService_id,
        // Use updated customer data if provided, otherwise fallback to existing sampleData
        customer_phone:
          updatedCustomerData?.customer_phone || sampleData.customer_phone,
        customer_email:
          updatedCustomerData?.customer_email || sampleData.customer_email,
        customer_address:
          updatedCustomerData?.customer_address || sampleData.customer_address,
        unit_price: updatedCustomerData?.unit_price || sampleData.unit_price,
        customer_city:
          updatedCustomerData?.customer_city || sampleData.customer_city,
        customer_state:
          updatedCustomerData?.customer_state || sampleData.customer_state,
        customer_country_code:
          updatedCustomerData?.customer_country_code || sampleData.customer_country_code,
        status: 'packed', // Automatically set status to 'shipped'
        customer_postal_code:
          updatedCustomerData?.customerPostalCode || sampleData.zip,
        packaging_type: selectedPackageType,
        package_dimension_width: packageDimensions.width,
        package_dimension_length: packageDimensions.length,
        package_dimension_height: packageDimensions.height,

        // Add PDF fields from shipment response
        shipping_label_pdf: pdfResponseData?.labelPdf || false,
        shipping_invoice_pdf: pdfResponseData?.commercialPdf || false,

      }

      console.log('📤 Sending update payload:', updatePayload)
      const response = await updateSample(sampleData.id, updatePayload)
      console.log('📥 API response:', response.data)

      // Only update specific fields with proper type checking
      setSampleData((prevData) => {
        if (!prevData) return null // Handle null case

        console.log('📝 Updating sampleData from:', prevData)

        const newData: Sample = {
          ...prevData, // Spread all existing properties first
          // Only update the specific fields we want to change
          tracking_number: shipmentId,
          courierService_id: courierService_id,
          // Update customer data if provided
          ...(updatedCustomerData && {
            customer_phone: updatedCustomerData.customer_phone,
            customer_email: updatedCustomerData.customer_email,
            customer_address: updatedCustomerData.customer_address,
            unit_price: updatedCustomerData.unit_price,
            customer_city: updatedCustomerData.customer_city,
            customer_state: updatedCustomerData.customer_state,
            customer_country_code: updatedCustomerData.customer_country_code,
            zip: updatedCustomerData.customerPostalCode,
          }),
          packaging_type: selectedPackageType || prevData.packaging_type,
          package_dimension_width:
            packageDimensions.width || prevData.package_dimension_width,
          package_dimension_length:
            packageDimensions.length || prevData.package_dimension_length,
          package_dimension_height:
            packageDimensions.height || prevData.package_dimension_height,

          // Update PDF fields directly from provided pdfResponseData to ensure immediate availability
          shipping_label_pdf:
            (pdfResponseData?.labelPdf || prevData.shipping_label_pdf || false) as any,
          shipping_invoice_pdf:
            (pdfResponseData?.commercialPdf || pdfResponseData?.invoicePdf || prevData.shipping_invoice_pdf || false) as any,
        }

        console.log('📝 New sampleData:', newData)
        return newData
      })

      toast({
        variant: 'default',
        title: 'Tracking Saved',
        description: 'Tracking information has been saved successfully.',
      })
    } catch (error) {
      console.error('❌ Error updating sample with tracking:', error)
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Failed to save tracking information.',
      })
    }
  }

  // State for manual ETD upload
  const [etdUploadLoading, setEtdUploadLoading] = useState(false)

  // Handle manual ETD document upload
  const handleUploadEtd = async (file: File, documentType: string = 'COMMERCIAL_INVOICE') => {
    if (!sampleData?.tracking_number) {
      toast({
        variant: 'destructive',
        title: 'No Tracking Number',
        description: 'Please create a shipment first before uploading ETD documents.',
      })
      return { success: false, message: 'No tracking number available' }
    }

    console.log('📤 handleUploadEtd called with:', {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      documentType,
      trackingNumber: sampleData.tracking_number,
    })

    try {
      setEtdUploadLoading(true)

      // Build document metadata - must match FedEx ETD schema exactly
      const documentMetadata = {
        workflowName: 'ETDPostshipment',
        carrierCode: 'FDXE',
        name: file.name,
        contentType: file.type || 'application/pdf',
        meta: {
          shipDocumentType: documentType,
          trackingNumber: sampleData.tracking_number,
          shipmentDate: new Date().toISOString().split('T')[0] + 'T00:00:00',
          originCountryCode: 'LK',
          destinationCountryCode: (sampleData.customer_country_code || '').toUpperCase(),
        }
      }

      // Build FormData
      const formData = new FormData()
      formData.append('document', JSON.stringify(documentMetadata))
      formData.append('attachment', file)

      console.log('📋 ETD Upload Metadata:', documentMetadata)

      const response = await fetch('/api/fedex/etd/upload', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json().catch(() => ({}))

      console.log('📥 ETD Upload Response:', {
        status: response.status,
        success: result?.success,
        message: result?.message,
      })

      if (response.ok && result?.success) {
        toast({
          title: 'ETD Document Uploaded',
          description: `${file.name} has been uploaded to FedEx ETD successfully.`,
        })
        return { success: true, message: 'Document uploaded successfully' }
      } else {
        const errorMsg = result?.message || result?.error || 'Failed to upload document'
        toast({
          variant: 'destructive',
          title: 'ETD Upload Failed',
          description: errorMsg,
        })
        return { success: false, message: errorMsg }
      }
    } catch (error: any) {
      console.error('❌ ETD upload error:', error)
      const errorMsg = error.message || 'An error occurred while uploading the document'
      toast({
        variant: 'destructive',
        title: 'ETD Upload Failed',
        description: errorMsg,
      })
      return { success: false, message: errorMsg }
    } finally {
      setEtdUploadLoading(false)
    }
  }

  const handleCreateShipment = async (data: any) => {
    console.log('🚀 handleCreateShipment called with data:', data)
    setShipmentWarnings([])
    setShowWarnings(false)

    try {
      const serviceProvider =
        data.serviceProvider || sampleData?.service_provider || 'dhl'
      console.log('📦 Creating shipment with serviceProvider:', serviceProvider)

      const result = await createShipment(data, sampleLines, serviceProvider)
      console.log('✅ Shipment created successfully:', result)

      // Check if result indicates an error
      if (result?.success === false || result?.error) {
        throw new Error(result?.message || result?.error || 'Shipment creation failed')
      }

      // Show non-blocking warnings if present
      const successWarnings = (result?.warnings ?? [])
        .map((w: any) => {
          // Handle different warning formats
          if (typeof w === 'string') return w;
          if (typeof w === 'object') return w?.message || w?.Message || JSON.stringify(w);
          return String(w);
        })
        .filter(Boolean)

      if (successWarnings.length) {
        setShipmentWarnings(successWarnings)
        setShowWarnings(true)
        toast({
          variant: 'destructive',
          title: 'Shipment Created with Warnings',
          description: `${successWarnings.length} warning(s) were found. Please review them.`,
        })
      } else {
        toast({
          variant: 'default',
          title: 'Shipment Created',
          description: 'Shipment has been created successfully.',
        })
      }

      if (result?.trackingNumber) {
        console.log('🔄 About to call updateSampleWithTracking')

        // Extract PDF data from result
        const pdfResponseData = {
          labelPdf: result?.labelPdf || result?.shipping_label_pdf,
          commercialPdf: result?.invoicePdf || result?.shipping_invoice_pdf
        }

        await updateSampleWithTracking(
          result.trackingNumber,
          data.courierServiceId,
          data.updatedCustomerData,
          pdfResponseData,
        )
        console.log('✅ updateSampleWithTracking completed')
      } else {
        throw new Error(
          'Failed to create shipment - no tracking number received',
        )
      }

      // Capture download URL if available
      if (result?.downloadUrl) {
        setDownloadUrl(result.downloadUrl)
        console.log('📥 Download URL captured:', result.downloadUrl)
      }

      // Return the result so SampleInfoCards can access downloadUrl
      return { success: true, data: result }
    } catch (error: any) {
      console.error('❌ Error in handleCreateShipment:', error)

      // Always show the DHL/Server message in the toast
      const description =
        error instanceof Error && error.message
          ? error.message
          : 'Shipment creation failed'

      // Also populate warnings panel with error messages if available
      const server = error?.server ?? error?.response?.data ?? {}
      const errorMessages = []

      // Extract error messages from various possible locations
      if (server.message) errorMessages.push(server.message)
      if (server.error) errorMessages.push(server.error)
      if (server.details) errorMessages.push(server.details)

      if (errorMessages.length) {
        setShipmentWarnings(errorMessages)
        setShowWarnings(true)
      }

      toast({
        variant: 'destructive',
        title: 'Shipment Creation Failed',
        description,
      })

      // Return error result
      return { success: false, message: description }
    }
  }

  // Handle creating pickup
  const handleCreatePickup = async (pickupData: any) => {
    console.log('🚚 handleCreatePickup called with data:', pickupData)

    try {
      const serviceProvider = pickupData.serviceProvider || 'dhl'
      console.log('📦 Creating pickup with serviceProvider:', serviceProvider)

      const result = await createPickup(pickupData, serviceProvider)
      console.log('✅ Pickup created successfully:', result)

      if (result?.success) {
        // Extract confirmation number from different response formats
        const confirmationNumber =
          result.confirmationNumber || // DHL format
          result.data?.output?.pickupConfirmationCode || // FedEx format
          result.data?.confirmationNumber || // Alternative format
          null

        console.log('📋 Extracted confirmation number:', confirmationNumber, 'from result:', result)

        // Show success toast with confirmation number if available
        const description = confirmationNumber
          ? `Your pickup has been scheduled successfully. Confirmation: ${confirmationNumber}`
          : 'Your pickup has been scheduled successfully.'

        toast({
          variant: 'default',
          title: 'Pickup Scheduled',
          description,
        })

        // Update sample with pickup information
        if (confirmationNumber && sampleData) {
          console.log('🔄 About to update sample with pickup confirmation')
          try {
            // Convert ISO timestamp to backend expected format: YYYY-MM-DD HH:MM:SS
            const formatPickupDate = (timestamp: string) => {
              const date = new Date(timestamp)
              const year = date.getFullYear()
              const month = String(date.getMonth() + 1).padStart(2, '0')
              const day = String(date.getDate()).padStart(2, '0')
              const hours = String(date.getHours()).padStart(2, '0')
              const minutes = String(date.getMinutes()).padStart(2, '0')
              const seconds = String(date.getSeconds()).padStart(2, '0')
              return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
            }

            const pickupUpdateData = {
              pickup_confirmation_number: confirmationNumber,
              pickup_date: formatPickupDate(pickupData.pickupTimestamp),
              pickup_close_time: pickupData.pickupLocationCloseTime,
              pickup_location: pickupData.pickupLocation,
              pickup_instructions: pickupData.specialPickupInstruction,
              status: 'scheduled_for_pickup'
            }

            await updateSample(sampleData.id, pickupUpdateData)

            // Update local state
            setSampleData(prevData => prevData ? {
              ...prevData,
              ...pickupUpdateData
            } : null)

            console.log('✅ Sample updated with pickup confirmation:', confirmationNumber)
          } catch (error) {
            console.error('❌ Error updating sample with pickup info:', error)
            toast({
              variant: 'destructive',
              title: 'Warning',
              description: 'Pickup scheduled successfully but failed to update sample record.',
            })
          }
        } else {
          console.warn('⚠️ No confirmation number received from pickup response')
        }
      } else {
        toast({
          variant: 'destructive',
          title: 'Pickup Scheduling Failed',
          description: result?.message || 'Failed to schedule pickup.',
        })
      }

      return result || { success: false, message: 'No response received from pickup service' }
    } catch (error: any) {
      console.error('❌ Error in handleCreatePickup:', error)

      const description =
        error instanceof Error && error.message
          ? error.message
          : 'Pickup scheduling failed'

      toast({
        variant: 'destructive',
        title: 'Pickup Scheduling Failed',
        description,
      })

      // Return error result
      return { success: false, message: description }
    }
  }

  // Handle sending a single request
  const handleSendSingleRequest = async (sampleLineId: string) => {
    if (!sampleData || !sampleLineId) return

    try {
      // Update UI optimistically
      setSampleLines((prevLines) =>
        prevLines.map((line) =>
          line.id === sampleLineId ? { ...line, line_status: 'sent' } : line,
        ),
      )

      // Prepare request body - important to use updated sampleLines
      // Get latest state after UI update
      const currentSampleLines = [...sampleLines].map((line) =>
        line.id === sampleLineId ? { ...line, line_status: 'sent' } : line,
      )
      console.log('Current sample lines for request:', currentSampleLines)

      const requestBody = {
        sample_type: sampleData.sample_type,
        customer_id: sampleData.customer_id,
        trader_id: sampleData.trader_id,
        sample_lines: currentSampleLines.map((sample) => ({
          product_id: sample.product_id || sample.id,
          quantity: sample.quantity || 1.0,
          location: sample.location || 'tea_room',
          line_status: sample.line_status, // Use the current status (already updated in UI)
          description: sample.description,
          reference: sample.reference,
          type: sample.type,
          type_id: sample.type_id,
          notes: sample.id === sampleLineId ? requestNote || '' : sample.notes,
        })),
      }
      console.log('Sending request with body:', requestBody)

      const response = await updateSample(sampleData.id, requestBody)

      // Preserve sample data while updating with response
      setSampleData((prevData) => ({
        ...prevData,
        ...response.data,
        // Preserve essential fields
        id: prevData?.id,
        reference: prevData?.reference,
        customer_name: prevData?.customer_name,
        customer_country: prevData?.customer_country,
        customer_address: prevData?.customer_address,
        requesting_user_email: prevData?.requesting_user_email,
        create_date: prevData?.create_date,
        request_date: prevData?.request_date,
        expected_delivery: prevData?.expected_delivery,
      }))

      // Update sample lines from server response if available
      if (response.data.sample_line_ids) {
        setSampleLines(response.data.sample_line_ids)
      }

      toast({
        variant: 'default',
        title: 'Request Sent',
        description: 'Your request has been sent to stores successfully.',
      })
    } catch (error) {
      console.error('Error sending request:', error)
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description:
          'There was an error sending your request. Please try again.',
      })

      // Revert UI changes on error
      setSampleLines((prevLines) =>
        prevLines.map((line) =>
          line.id === sampleLineId ? { ...line, line_status: 'request' } : line,
        ),
      )
    } finally {
      setShowConfirmDialog(false)
      setRequestNote('')
      setSelectedSampleId(null)
    }
  }

  // Handle bulk send request - FIXED VERSION
  const handleBulkSendRequest = async (sampleIds: string[]) => {
    if (!sampleData || sampleIds.length === 0) return

    try {
      setIsSendingBulk(true)

      // IMPORTANT: Create a new copy of the sample lines to avoid state update issues
      const updatedSampleLines = sampleLines.map((line) => {
        // If this line ID is in our bulk selection, update its status
        if (sampleIds.includes(line.id)) {
          return { ...line, line_status: 'sent' }
        }
        return line
      })

      // Update UI optimistically first
      setSampleLines(updatedSampleLines)

      // Prepare request body using the updated lines
      const requestBody = {
        sample_type: sampleData.sample_type,
        customer_id: sampleData.customer_id,
        trader_id: sampleData.trader_id,
        sample_lines: updatedSampleLines.map((sample) => ({
          id: sample.id,
          product_id: sample.product_id || sample.id,
          quantity: sample.quantity || 1.0,
          location: sample.location || 'tea_room',
          line_status: sample.line_status, // Use the updated status
          description: sample.description,
          reference: sample.reference,
          type: sample.type,
          type_id: sample.type_id,
          notes: sample.notes,
        })),
      }

      console.log('Sending bulk request with body:', requestBody)
      console.log('Sample IDs being updated:', sampleIds)
      console.log(
        'Updated sample lines:',
        updatedSampleLines.filter((line) => sampleIds.includes(line.id)),
      )
      const sample_lines = requestBody.sample_lines
      console.log(requestBody.sample_lines)
      const response = await updateBulkSampleLines(sample_lines, sampleData.id)

      // Preserve sample data while updating with response
      setSampleData((prevData) => ({
        ...prevData,
        ...response.data,
        // Preserve essential fields
        id: prevData?.id,
        reference: prevData?.reference,
        customer_name: prevData?.customer_name,
        customer_country: prevData?.customer_country,
        customer_address: prevData?.customer_address,
        requesting_user_email: prevData?.requesting_user_email,
        create_date: prevData?.create_date,
        request_date: prevData?.request_date,
        expected_delivery: prevData?.expected_delivery,
      }))

      // If we have sample lines in response, update them
      if (response.data.sample_line_ids) {
        setSampleLines(response.data.sample_line_ids)
      }

      toast({
        variant: 'default',
        title: 'Bulk Request Sent',
        description: `Successfully sent ${sampleIds.length} requests to stores.`,
      })
    } catch (error) {
      console.error('Error sending bulk request:', error)
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description:
          'There was an error sending your requests. Please try again.',
      })

      // Revert UI changes on error
      setSampleLines((prevLines) =>
        prevLines.map((line) =>
          sampleIds.includes(line.id)
            ? { ...line, line_status: 'request' }
            : line,
        ),
      )
    } finally {
      setIsSendingBulk(false)
    }
  }

  // Handle request wrapper for individual requests
  const handleSendRequest = async () => {
    if (selectedSampleId) {
      await handleSendSingleRequest(selectedSampleId)
    }
  }

  // Handle mark as done
  const handleMarkAsDone = async (sampleLineId: string) => {
    if (!sampleData) return

    try {
      // Update UI optimistically
      const updatedSampleLines = sampleLines.map((line) =>
        line.id === sampleLineId ? { ...line, line_status: 'done' } : line,
      )

      setSampleLines(updatedSampleLines)

      const requestBody = {

        sample_lines: updatedSampleLines.map((sample) => ({
          id: sample.id,
          product_id: sample.product_id || sample.id,
          quantity: sample.quantity || 1.0,
          location: sample.location || 'tea_room',
          line_status: 'done', // Use the updated status
          description: sample.description,
          type: sample.type,
          type_id: sample.type_id,
          reference: sample.reference,
          notes: sample.notes,
        })),
      }
      console.log('Marking as done with request body:', requestBody)

      const response = await updateBulkSampleLines(requestBody.sample_lines, sampleData.id)

      // Preserve sample data while updating with response
      setSampleData((prevData) => ({
        ...prevData,
        ...response.data,
        // Preserve essential fields
        id: prevData?.id,
        reference: prevData?.reference,
        customer_name: prevData?.customer_name,
        customer_country: prevData?.customer_country,
        customer_address: prevData?.customer_address,
        requesting_user_email: prevData?.requesting_user_email,
        create_date: prevData?.create_date,
        request_date: prevData?.request_date,
        expected_delivery: prevData?.expected_delivery,
      }))

      toast({
        variant: 'default',
        title: 'Marked as Done',
        description: 'Sample line has been marked as done successfully.',
      })
    } catch (error) {
      console.error('Error marking as done:', error)
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description:
          'There was an error updating the status. Please try again.',
      })

      // Revert UI changes on error
      setSampleLines((prevLines) =>
        prevLines.map((line) =>
          line.id === sampleLineId ? { ...line, line_status: 'sent' } : line,
        ),
      )
    }
  }

  // Handle re-request
  const handleReRequest = async (sampleLineId: string) => {
    if (!sampleData) return

    try {
      const sampleLine = sampleLines.find((line) => line.id === sampleLineId)
      if (!sampleLine) return
      console.log('Re-requesting sample line:', sampleLine)
      const requestBody = {
        request_id: sampleData.id,
        description: sampleLine.description,
        product_id: sampleLine.product_id || sampleLine.id,
        quantity: sampleLine.quantity || 1.0,
        location: sampleLine.location || 'o2',
        notes: sampleLine.notes,
        line_status: 'sent',
      }

      await createSampleLine(requestBody)

      toast({
        variant: 'default',
        title: 'Re-request Sent',
        description: 'Your re-request has been sent successfully.',
      })

      await fetchSampleData()
    } catch (error) {
      console.error('Error sending re-request:', error)
      toast({
        variant: 'destructive',
        title: 'Re-request Failed',
        description:
          'There was an error sending your re-request. Please try again.',
      })
    }
  }

  // Handle save
  const handleSave = async () => {
    try {
      const updatedSampleData = {
        ...sampleData,
        sample_line_ids: sampleLines,
      }

      const response = await updateSample(params.id, updatedSampleData)

      // Preserve sample data while updating with response
      setSampleData((prevData) => ({
        ...prevData,
        ...response.data,
        // Preserve essential fields
        id: prevData?.id,
        reference: prevData?.reference,
        customer_name: prevData?.customer_name,
        customer_country: prevData?.customer_country,
        customer_address: prevData?.customer_address,
        requesting_user_email: prevData?.requesting_user_email,
        create_date: prevData?.create_date,
        request_date: prevData?.request_date,
        expected_delivery: prevData?.expected_delivery,
      }))

      toast({
        variant: 'default',
        title: 'Changes Saved',
        description: 'Your changes have been saved successfully.',
      })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: 'Failed to save changes',
      })
    }
  }

  // Handle download function for shipping documents using getDhlShippingLabels
  const handleDownload = async () => {
    if (!sampleData?.tracking_number) {
      toast({
        variant: 'destructive',
        title: 'Download Not Available',
        description:
          'No tracking number available. Please create a shipment first.',
      })
      return
    }

    try {
      console.log(
        'Downloading shipping label for tracking number:',
        sampleData.tracking_number,
      )

      toast({
        title: 'Download Starting',
        description: 'Generating shipping label, please wait...',
      })

      // Use getDhlShippingLabels method to get the PDF blob
      const pdfBlob = await getDhlShippingLabels(sampleData.tracking_number)

      // Create a temporary link element and trigger download
      const url = window.URL.createObjectURL(pdfBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `shipping-label-${sampleData.tracking_number}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      // Clean up the blob URL
      window.URL.revokeObjectURL(url)

      console.log(
        'Download completed for tracking number:',
        sampleData.tracking_number,
      )

      toast({
        title: 'Download Completed',
        description: 'Shipping label has been downloaded successfully.',
      })
    } catch (error: any) {
      console.error('Error downloading shipping label:', error)
      toast({
        variant: 'destructive',
        title: 'Download Failed',
        description:
          error.message ||
          'Failed to download shipping label. Please try again.',
      })
    }
  }

  const refreshTableData = async () => {
    // Refetch your sample lines data here
    // This depends on how you're fetching the data in your parent component
    // For example:
    fetchSampleData()
  }

  useEffect(() => {
    fetchSampleData()
    fetchCourierServices()
  }, [])

  if (loading || !sampleData) {
    return <LoadingSpinner />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="mx-auto max-w-full">
        <SampleHeader
          sampleData={sampleData}
          onBack={() => router.push('/sample')}
          onSave={handleSave}
        />

        {/* Shipment Warnings Alert */}
        {showWarnings && shipmentWarnings.length > 0 && (
          <div className="mx-4 my-4">
            <Alert
              variant="destructive"
              className="border-amber-400 bg-amber-50"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 text-amber-600" />
                  <div>
                    <AlertTitle className="mb-1 text-amber-800">
                      Shipment Created with Warnings
                    </AlertTitle>
                    <AlertDescription className="text-amber-700">
                      <p className="mb-2">
                        Your shipment was created successfully, but with the
                        following warnings:
                      </p>
                      <ul className="list-disc space-y-1 pl-5">
                        {shipmentWarnings.map((warning, index) => (
                          <li key={index} className="text-sm">
                            {warning}
                          </li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </div>
                </div>
                <button
                  onClick={() => setShowWarnings(false)}
                  className="text-amber-600 hover:text-amber-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </Alert>
          </div>
        )}

        <SampleInfoCards
          sampleData={sampleData}
          sampleLines={sampleLines}
          trackingInfo={trackingInfo}
          trackingLoading={trackingLoading}
          onFetchTracking={fetchTrackingInfo}
          onSaveTracking={updateSampleWithTracking}

          onCreateShipment={handleCreateShipment}
          onCreatePickup={handleCreatePickup}
          dhlResponse={shipmentResponse}
          packageTypes={packageTypes}
          selectedPackageType={selectedPackageType}
          packageDimensions={packageDimensions}
          onPackageTypeChange={handlePackageTypeChange}
          onDimensionChange={handleDimensionChange}
          supportedProviders={
            courierServices.length > 0 ? courierServices : supportedProviders
          }
          pickupLoading={pickupLoading}
          onUploadEtd={handleUploadEtd}
          etdUploadLoading={etdUploadLoading}
        />

        <SampleTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          trackingInfo={trackingInfo}
          sampleData={sampleData}
          sampleLines={sampleLines}

          updateLocalSampleLine={updateLocalSampleLine}
          onSendRequest={(id) => {
            // For single request, show dialog
            setSelectedSampleId(id)
            setShowConfirmDialog(true)
          }}
          onMarkAsDone={handleMarkAsDone}
          onReRequest={handleReRequest}
          onBulkSendRequest={handleBulkSendRequest}
        />

        <ConfirmationDialog
          open={showConfirmDialog}
          onOpenChange={setShowConfirmDialog}
          requestNote={requestNote}
          setRequestNote={setRequestNote}
          onConfirm={handleSendRequest}
        />
      </div>
    </div>
  )
}
