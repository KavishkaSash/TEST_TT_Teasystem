"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { TimePicker } from "@/components/ui/time-picker"
import { Package, MapPin, Truck, User, Calendar, Hash, Clock, CheckCircle, AlertCircle, Loader2, Box, Search, Lock, Timer, UserCheck, Globe, Shield, AlertTriangle, Zap, Radio, Edit } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { Sample } from "@/app/types/sample"
import { useEffect, useState } from "react"
import { Badge } from "../ui/badge"
import { useSampleApiMethods } from "@/hooks/useSampleApiMethods"
import { useApiMethods } from "@/hooks/useApiMethods"
import { DataExtractor } from "@/hooks/shipping"

interface TrackingInfo {
  trackingNumber: string
  eventDescription: string
  eventDate: string
  eventTime: string
  location: string
  serviceProvider: string
  status: 'delivered' | 'in-transit' | 'pending' | 'unknown'
}

interface PackageType {
  id: string
  name: string
  description: string
  length: number
  width: number
  height: number
}

interface SampleInfoCardsProps {
  sampleData: Sample
  sampleLines?: any[] // Add sample lines for weight calculation
  trackingInfo?: TrackingInfo | null
  trackingLoading?: boolean
  onFetchTracking?: (trackingNumber: string, serviceProvider: string) => void
  onSaveTracking?: (trackingNumber: string, serviceProvider: string) => void
  onCreateShipment?: (data: any) => Promise<{ success: boolean; message?: string }>
  onCreatePickup?: (pickupData: any) => Promise<{
    success: boolean;
    message?: string;
    error?: string;
    confirmationNumber?: string;
    Notification?: Array<{ Message?: string; message?: string; $?: { code?: string } }>;
    data?: any;
  }> // Add pickup handler
  onUpdateSampleLine?: (lineId: string, updates: { quantity?: number; shipment_weight?: number }) => void // Add line update handler
  // DHL response data for PDF downloads
  dhlResponse?: {
    labelPdf?: string
    invoicePdf?: string
    trackingNumber?: string
    shipmentId?: string
  } | null
  // Package-related props
  packageTypes?: PackageType[]
  selectedPackageType?: string
  packageDimensions?: {
    length: number
    width: number
    height: number
  }
  onPackageTypeChange?: (packageTypeId: string) => void
  onDimensionChange?: (dimension: 'length' | 'width' | 'height', value: number) => void
  // Add the missing supportedProviders prop
  supportedProviders?: string[]
  // Add pickup loading state
  pickupLoading?: boolean
  // ETD Upload props (for FedEx)
  onUploadEtd?: (file: File, documentType: string) => Promise<{ success: boolean; message?: string }>
  etdUploadLoading?: boolean
}

export function SampleInfoCards({
  sampleData,
  sampleLines = [],
  trackingInfo,
  trackingLoading = false,
  onFetchTracking,
  onSaveTracking,
  onCreateShipment,
  onCreatePickup, // Add pickup handler
  onUpdateSampleLine, // Add line update handler
  dhlResponse = null,
  packageTypes = [],
  selectedPackageType = "",
  packageDimensions = { length: 0, width: 0, height: 0 },
  onPackageTypeChange,
  onDimensionChange,
  supportedProviders = [], // Add default value
  pickupLoading = false, // Add pickup loading state
  onUploadEtd, // ETD upload handler
  etdUploadLoading = false // ETD upload loading state
}: SampleInfoCardsProps) {
  console.log(supportedProviders);
  console.log("DHL Response Data:", dhlResponse);

  // Enhanced DHL Response debugging
  console.log("🚚 DHL Response Debug:", {
    exists: !!dhlResponse,
    labelPdf: !!dhlResponse?.labelPdf,
    invoicePdf: !!dhlResponse?.invoicePdf,
    shipmentId: dhlResponse?.shipmentId,
    trackingNumber: dhlResponse?.trackingNumber,
    labelPdfLength: dhlResponse?.labelPdf?.length,
    invoicePdfLength: dhlResponse?.invoicePdf?.length
  });

  const { getCourierServices } = useSampleApiMethods()
  const { getTTInfo } = useApiMethods()

  const [ttInfo, setTTInfo] = useState<any>(null)

  useEffect(() => {
    async function fetchTTInfo() {
      try {
        const res = await getTTInfo()
        if (res && res.success && res.data) {
          setTTInfo(res.data)
        }
      } catch (err) {
        console.error("Failed to load TT info", err)
      }
    }
    fetchTTInfo()
  }, [getTTInfo])

  // PDF Download Utility Functions
  const downloadPdfFromBase64 = (base64Data: string, filename: string) => {
    try {
      console.log("🔄 downloadPdfFromBase64 called with:", {
        filename,
        dataLength: base64Data.length,
        dataStart: base64Data.substring(0, 50) + "...",
        hasComma: base64Data.includes(','),
        hasDataPrefix: base64Data.startsWith('data:')
      });

      // Clean base64 data - remove data URL prefix if present
      let cleanBase64 = base64Data;
      if (base64Data.includes(',')) {
        cleanBase64 = base64Data.split(',')[1];
        console.log("🧹 Cleaned base64 data, new length:", cleanBase64.length);
      }

      // Remove Python byte string prefix (b'...') if present
      if (cleanBase64.startsWith("b'") && cleanBase64.endsWith("'")) {
        cleanBase64 = cleanBase64.slice(2, -1); // Remove b' from start and ' from end
        console.log("🧹 Removed Python byte string prefix, new length:", cleanBase64.length);
      }

      // Remove any whitespace
      cleanBase64 = cleanBase64.replace(/\s/g, '');
      console.log("🧹 After removing whitespace, length:", cleanBase64.length);

      // Validate base64 format
      const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
      if (!base64Regex.test(cleanBase64)) {
        throw new Error("Invalid base64 format");
      }
      console.log("✅ Base64 format validation passed");

      // Convert base64 to binary
      console.log("🔄 Converting base64 to binary...");
      const binaryString = atob(cleanBase64);
      console.log("✅ atob successful, binary length:", binaryString.length);

      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      console.log("✅ Uint8Array created, length:", bytes.length);

      // Create blob and download
      console.log("🔄 Creating blob...");
      const blob = new Blob([bytes], { type: 'application/pdf' });
      console.log("✅ Blob created, size:", blob.size);

      const url = URL.createObjectURL(blob);
      console.log("✅ Object URL created:", url);

      // Create download link
      console.log("🔄 Creating download link...");
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.style.display = 'none';
      document.body.appendChild(link);

      console.log("🔄 Triggering download...");

      // Try multiple methods to ensure download works
      try {
        link.click();
        console.log("✅ Standard click method executed");
      } catch (clickError) {
        console.warn("⚠️ Standard click failed, trying alternative method");
        // Alternative method - dispatch click event
        const event = new MouseEvent('click', {
          view: window,
          bubbles: true,
          cancelable: true
        });
        link.dispatchEvent(event);
      }

      // Small delay before cleanup to ensure download starts
      setTimeout(() => {
        try {
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
          console.log("🧹 Cleanup completed");
        } catch (cleanupError) {
          console.warn("⚠️ Cleanup warning:", cleanupError);
        }
      }, 1000); // Increased delay to 1 second

      console.log(`✅ Download initiated for ${filename}`);

      toast({
        title: "Download Started",
        description: `${filename} download has been initiated.`,
      });

    } catch (error) {
      console.error('❌ Error downloading PDF:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('❌ Error details:', {
        message: errorMessage,
        stack: error instanceof Error ? error.stack : 'No stack trace',
        dataLength: base64Data?.length,
        dataStart: base64Data?.substring(0, 100)
      });

      toast({
        variant: "destructive",
        title: "Download Failed",
        description: `Failed to download PDF: ${errorMessage}`,
      });
    }
  };

  const handleDownloadLabel = () => {
    if (dhlResponse?.labelPdf) {
      const filename = `shipping-label-${dhlResponse.trackingNumber || dhlResponse.shipmentId || 'unknown'}.pdf`;
      downloadPdfFromBase64(dhlResponse.labelPdf, filename);
    } else {
      toast({
        variant: "destructive",
        title: "No Label Available",
        description: "Label PDF is not available for this shipment.",
      });
    }
  };

  const handleDownloadInvoice = () => {
    if (dhlResponse?.invoicePdf) {
      const filename = `commercial-invoice-${dhlResponse.trackingNumber || dhlResponse.shipmentId || 'unknown'}.pdf`;
      downloadPdfFromBase64(dhlResponse.invoicePdf, filename);
    } else {
      toast({
        variant: "destructive",
        title: "No Invoice Available",
        description: "Invoice PDF is not available for this shipment.",
      });
    }
  };

  // Handle downloads from existing sample data (base64)
  const handleDownloadSampleLabel = () => {
    console.log("🔽 handleDownloadSampleLabel called");
    console.log("📄 sampleData.shipping_label_pdf:", sampleData.shipping_label_pdf);
    console.log("📄 Type:", typeof sampleData.shipping_label_pdf);

    if (sampleData.shipping_label_pdf && typeof sampleData.shipping_label_pdf === 'string') {
      const filename = `shipping-label-${sampleData.tracking_number || sampleData.reference || 'unknown'}.pdf`;
      console.log("📄 Downloading with filename:", filename);
      downloadPdfFromBase64(sampleData.shipping_label_pdf, filename);
    } else {
      console.log("❌ No label PDF available or wrong type");
      toast({
        variant: "destructive",
        title: "No Label Available",
        description: "Shipping label PDF is not available for this sample.",
      });
    }
  };

  const handleDownloadSampleInvoice = () => {
    console.log("🔽 handleDownloadSampleInvoice called");
    console.log("📋 sampleData.shipping_invoice_pdf:", sampleData.shipping_invoice_pdf);
    console.log("📋 Type:", typeof sampleData.shipping_invoice_pdf);

    if (sampleData.shipping_invoice_pdf && typeof sampleData.shipping_invoice_pdf === 'string') {
      const filename = `commercial-invoice-${sampleData.tracking_number || sampleData.reference || 'unknown'}.pdf`;
      console.log("📋 Downloading with filename:", filename);
      downloadPdfFromBase64(sampleData.shipping_invoice_pdf, filename);
    } else {
      console.log("❌ No invoice PDF available or wrong type");
      toast({
        variant: "destructive",
        title: "No Invoice Available",
        description: "Shipping invoice PDF is not available for this sample.",
      });
    }
  };

  // Debug the incoming values
  useEffect(() => {
    console.log("Package types:", packageTypes);
    console.log("Sample packaging_type:", sampleData.packaging_type);
    console.log("Selected package type:", selectedPackageType);
  }, [packageTypes, sampleData.packaging_type, selectedPackageType]);

  // Debug PDF values
  useEffect(() => {
    console.log("🔍 PDF Debug - sampleData:", {
      shipping_label_pdf: sampleData.shipping_label_pdf,
      shipping_invoice_pdf: sampleData.shipping_invoice_pdf,
      label_type: typeof sampleData.shipping_label_pdf,
      invoice_type: typeof sampleData.shipping_invoice_pdf,
      label_length: typeof sampleData.shipping_label_pdf === 'string' ? sampleData.shipping_label_pdf.length : 0,
      invoice_length: typeof sampleData.shipping_invoice_pdf === 'string' ? sampleData.shipping_invoice_pdf.length : 0
    });

    // Make test functions available globally for debugging
    (window as any).testPdfDownload = {
      testLabel: () => {
        if (sampleData.shipping_label_pdf && typeof sampleData.shipping_label_pdf === 'string') {
          downloadPdfFromBase64(sampleData.shipping_label_pdf, 'test-label.pdf');
        } else {
          console.log("No label PDF available for testing");
        }
      },
      testInvoice: () => {
        if (sampleData.shipping_invoice_pdf && typeof sampleData.shipping_invoice_pdf === 'string') {
          downloadPdfFromBase64(sampleData.shipping_invoice_pdf, 'test-invoice.pdf');
        } else {
          console.log("No invoice PDF available for testing");
        }
      }
    };
  }, [sampleData.shipping_label_pdf, sampleData.shipping_invoice_pdf]);

  // Debug DHL Response PDF values
  useEffect(() => {
    console.log("🔍 DHL PDF Debug - dhlResponse:", {
      exists: !!dhlResponse,
      labelPdf: !!dhlResponse?.labelPdf,
      invoicePdf: !!dhlResponse?.invoicePdf,
      shipmentId: dhlResponse?.shipmentId,
      trackingNumber: dhlResponse?.trackingNumber,
      labelPdf_type: typeof dhlResponse?.labelPdf,
      invoicePdf_type: typeof dhlResponse?.invoicePdf,
      labelPdf_length: dhlResponse?.labelPdf?.length || 0,
      invoicePdf_length: dhlResponse?.invoicePdf?.length || 0,
      timestamp: new Date().toISOString()
    });

    // Make DHL test functions available globally for debugging
    if (dhlResponse) {
      (window as any).testDhlPdfDownload = {
        testLabel: () => {
          if (dhlResponse.labelPdf) {
            downloadPdfFromBase64(dhlResponse.labelPdf, 'test-dhl-label.pdf');
          } else {
            console.log("No DHL label PDF available for testing");
          }
        },
        testInvoice: () => {
          if (dhlResponse.invoicePdf) {
            downloadPdfFromBase64(dhlResponse.invoicePdf, 'test-dhl-invoice.pdf');
          } else {
            console.log("No DHL invoice PDF available for testing");
          }
        }
      };
    }
  }, [dhlResponse?.labelPdf, dhlResponse?.invoicePdf, dhlResponse?.shipmentId, dhlResponse?.trackingNumber]);

  // Auto-select package type from sampleData.packaging_type string, or default to first package
  useEffect(() => {
    if (!selectedPackageType && packageTypes.length > 0) {
      let match = null;

      // First try to match from sampleData if it exists
      if (sampleData.packaging_type) {
        console.log("Trying to find matching package for:", sampleData.packaging_type);

        // Convert to lowercase string for case-insensitive matching
        const packagingType = String(sampleData.packaging_type).toLowerCase();

        // First try exact match by id
        match = packageTypes.find(pkg => pkg.id.toLowerCase() === packagingType);

        // If not found, try match by name
        if (!match) {
          match = packageTypes.find(pkg => pkg.name.toLowerCase() === packagingType);
        }

        // If still not found, try partial match (if "envelope" try to match "large_envelope")
        if (!match) {
          match = packageTypes.find(pkg =>
            pkg.id.toLowerCase().includes(packagingType) ||
            pkg.name.toLowerCase().includes(packagingType)
          );
        }
      }

      // If no match found from sampleData, default to first package type
      if (!match && packageTypes.length > 0) {
        match = packageTypes[0];
        console.log("No matching package found, defaulting to first package:", match.id);
      }

      if (match && onPackageTypeChange) {
        console.log("Selected package:", match.id);
        onPackageTypeChange(match.id);
      }
    }
  }, [sampleData.packaging_type, packageTypes, selectedPackageType, onPackageTypeChange]);
  console.log("sampleData", sampleData)
  const [trackingNumber, setTrackingNumber] = useState(trackingInfo?.trackingNumber || sampleData.shipmentId || "")
  const [selectedCourierId, setSelectedCourierId] = useState<string>("")

  // Customer information state - load from sampleData initially
  const [customerName, setCustomerName] = useState(sampleData.customer_name || "")
  const [customerPhone, setCustomerPhone] = useState(sampleData.customer_phone || sampleData.mobile || "")
  const [customerEmail, setCustomerEmail] = useState(sampleData.customer_email || sampleData.email || "")
  const [customerAddress, setCustomerAddress] = useState(sampleData.customer_address || "")
  const [customerCity, setCustomerCity] = useState(sampleData.customer_city || "")
  const [customerState, setCustomerState] = useState(sampleData.customer_state || "")
  const [customerCountryCode, setCustomerCountryCode] = useState(sampleData.customer_country_code || "")
  const [customerPostalCode, setCustomerPostalCode] = useState(sampleData.customer_postal_code || "")
  const [unitPrice, setUnitPrice] = useState<number | undefined>(
    sampleData.unit_price !== undefined && sampleData.unit_price > 0 ? sampleData.unit_price : 10
  )
  const [packageWeight, setPackageWeight] = useState<number | undefined>(undefined)
  const [weightSource, setWeightSource] = useState<'shipment' | 'previous'>('previous')
  // Track if shipment has been created
  const [isShipmentCreated, setIsShipmentCreated] = useState(false)

  // Add pickup-related state
  const [pickupDate, setPickupDate] = useState('')
  const [pickupTime, setPickupTime] = useState('')
  const [pickupCloseTime, setPickupCloseTime] = useState('17:00') // Default close time
  const [pickupInstructions, setPickupInstructions] = useState('')
  const [pickupLocation, setPickupLocation] = useState('')
  const [isPickupScheduled, setIsPickupScheduled] = useState(false)

  // ETD Upload State (for FedEx)
  const [etdFile, setEtdFile] = useState<File | null>(null)
  const [etdDocumentType, setEtdDocumentType] = useState('COMMERCIAL_INVOICE')
  const [isEtdUploaded, setIsEtdUploaded] = useState(false)

  // Check if shipment already exists based on sample data
  useEffect(() => {
    // Check if we have shipment indicators in the sample data
    const hasShipmentData = sampleData.tracking_number ||
      sampleData.shipmentId ||
      sampleData.shipping_label_pdf ||
      dhlResponse?.shipmentId ||
      dhlResponse?.trackingNumber ||
      dhlResponse?.labelPdf ||
      dhlResponse?.invoicePdf

    console.log("🔄 Shipment Status Check:", {
      hasShipmentData,
      tracking_number: !!sampleData.tracking_number,
      shipmentId: !!sampleData.shipmentId,
      shipping_label_pdf: !!sampleData.shipping_label_pdf,
      dhl_shipmentId: !!dhlResponse?.shipmentId,
      dhl_trackingNumber: !!dhlResponse?.trackingNumber,
      dhl_labelPdf: !!dhlResponse?.labelPdf,
      dhl_invoicePdf: !!dhlResponse?.invoicePdf
    });

    if (hasShipmentData) {
      setIsShipmentCreated(true)
    }
  }, [sampleData.tracking_number, sampleData.shipmentId, sampleData.shipping_label_pdf, dhlResponse?.shipmentId, dhlResponse?.trackingNumber, dhlResponse?.labelPdf, dhlResponse?.invoicePdf])

  // Sync customer state with sampleData changes
  useEffect(() => {
    setCustomerName(sampleData.customer_name || "")
    setCustomerPhone(sampleData.customer_phone || sampleData.mobile || "")
    setCustomerEmail(sampleData.customer_email || sampleData.email || "")
    setCustomerAddress(sampleData.customer_address || "")
    setCustomerCity(sampleData.customer_city || "")
    setCustomerState(sampleData.customer_state || "")
    setCustomerCountryCode(sampleData.customer_country_code || "")
    setCustomerPostalCode(sampleData.customer_postal_code || sampleData.zip || "")
  }, [sampleData.customer_name, sampleData.customer_phone, sampleData.mobile, sampleData.customer_email, sampleData.email, sampleData.customer_address, sampleData.customer_city, sampleData.customer_state, sampleData.customer_country_code, sampleData.customer_postal_code])

  // Initialize pickup date to tomorrow
  useEffect(() => {
    if (!pickupDate) {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      setPickupDate(tomorrow.toISOString().split('T')[0])
    }
  }, [pickupDate])

  // Initialize pickup time to 2 hours from now
  useEffect(() => {
    if (!pickupTime) {
      const now = new Date()
      now.setHours(now.getHours() + 2)
      const hours = now.getHours().toString().padStart(2, '0')
      const minutes = now.getMinutes().toString().padStart(2, '0')
      setPickupTime(`${hours}:${minutes}`)
    }
  }, [pickupTime])

  // Calculate package weight prioritizing shipment weights, falling back to previous weights
  useEffect(() => {
    if (sampleLines && sampleLines.length > 0) {
      const totalShipmentWeight = sampleLines.reduce((total, line) => {
        // Only use shipment_weight, sum all non-zero values
        const shipmentWeight = parseFloat(String(line.shipment_weight || 0))
        return total + (shipmentWeight > 0 ? shipmentWeight : 0)
      }, 0)

      // If shipment weights are available, use them
      if (totalShipmentWeight > 0) {
        setPackageWeight(totalShipmentWeight / 1000) // Convert grams to kg
        setWeightSource('shipment')
      } else {
        // Fall back to previous weight calculation from quantities or net_weight
        const totalPreviousWeight = sampleLines.reduce((total, line) => {
          let lineWeight = 0
          if (line.quantity && parseFloat(String(line.quantity)) > 0) {
            lineWeight = parseFloat(String(line.quantity)) // quantity is in grams
          } else if (line.net_weight) {
            lineWeight = parseFloat(String(line.net_weight)) // net_weight might be in grams or kg
          } else {
            lineWeight = 500 // default 500g per line
          }
          return total + lineWeight
        }, 0)

        setPackageWeight(totalPreviousWeight / 1000 > 0 ? totalPreviousWeight / 1000 : 2.5) // Convert grams to kg, default to 2.5kg if no calculated weight
        setWeightSource('previous')
      }
    } else {
      setPackageWeight(2.5) // Default weight when no sample lines
      setWeightSource('previous')
    }
  }, [sampleLines])

  // Handlers for updating sample line data
  const handleQuantityChange = (lineId: string, newQuantity: number) => {
    if (onUpdateSampleLine) {
      onUpdateSampleLine(lineId, { quantity: newQuantity })
    }
  }

  const handleShipmentWeightChange = (lineId: string, newShipmentWeight: number) => {
    if (onUpdateSampleLine) {
      onUpdateSampleLine(lineId, { shipment_weight: newShipmentWeight })
    }
  }

  // Bulk update functions for totals
  const { toast } = useToast()

  type CourierService = {
    id: number
    name: string
    code: string
    service_type: 'express' | 'standard' | 'economy'
    tracking_supported: boolean
    display_name?: string
  }

  const [courierOptions, setCourierOptions] = useState<CourierService[]>([])
  const [loadingCouriers, setLoadingCouriers] = useState(false)
  const [couriersError, setCouriersError] = useState<string | null>(null)

  // Helper functions to work with courier IDs
  const getSelectedCourier = (): CourierService | undefined => {
    if (!selectedCourierId || !courierOptions.length) return undefined
    return courierOptions.find(c => c.id.toString() === selectedCourierId)
  }

  const getSelectedCourierName = (): string => {
    const courier = getSelectedCourier()
    return courier ? courier.name : ""
  }

  const getSelectedCourierCode = (): string => {
    const courier = getSelectedCourier()
    return courier ? courier.code : ""
  }


  // Load courier options once
  useEffect(() => {
    let mounted = true
    const load = async () => {
      setLoadingCouriers(true)
      setCouriersError(null)
      try {
        const res = await getCourierServices()
        const list = (res?.data ?? []) as CourierService[]
        if (!mounted) return
        setCourierOptions(list)
        console.log("🚚 Loaded courier options:", list.map(c => ({ id: c.id, name: c.name, code: c.code })))
      } catch (e: any) {
        if (!mounted) return
        setCouriersError(e?.message || 'Failed to load courier services')
      } finally {
        if (mounted) setLoadingCouriers(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  // Auto-select courier when sampleData or courierOptions change
  useEffect(() => {
    // Only run if we have courier options
    if (courierOptions.length === 0) return

    // Get the expected courier ID from sampleData
    const expectedCourierId = (sampleData as any)?.courier_service_id || (sampleData as any)?.courierService_id

    // Debug: Log all courier-related fields from sampleData
    console.log("🚚 Courier Service Debug:", {
      courier_service_id: (sampleData as any)?.courier_service_id,
      courierService_id: (sampleData as any)?.courierService_id,
      courier_service_name: (sampleData as any)?.courier_service_name,
      courier_service: sampleData?.courier_service,
      service_provider: (sampleData as any)?.service_provider,
      expectedCourierId,
      currentSelectedCourierId: selectedCourierId,
      availableCouriers: courierOptions.map(c => ({ id: c.id, name: c.name, code: c.code }))
    })

    // If there's an expected ID from sampleData, ALWAYS select it (override any wrong selection)
    if (expectedCourierId) {
      const idMatch = courierOptions.find(c =>
        c.id === expectedCourierId ||
        c.id === Number(expectedCourierId) ||
        String(c.id) === String(expectedCourierId)
      )
      if (idMatch) {
        // Only update if it's different from current selection
        if (selectedCourierId !== idMatch.id.toString()) {
          console.log("🚚 Auto-selected courier by ID:", idMatch.name, idMatch.id, "(was:", selectedCourierId, ")")
          setSelectedCourierId(idMatch.id.toString())
        } else {
          console.log("🚚 Courier already correctly selected:", idMatch.name, idMatch.id)
        }
        return
      } else {
        console.log("🚚 No courier match found for ID:", expectedCourierId, "Available IDs:", courierOptions.map(c => c.id))
      }
    }

    // Fallback: try match by code or name (only if no ID from sampleData)
    const wanted = String(
      (sampleData as any)?.courier_service_code ||
      (sampleData as any)?.courier_service_name ||
      sampleData?.courier_service?.name ||
      (sampleData as any)?.service_provider ||
      ''
    ).toLowerCase()

    if (wanted) {
      // First try exact match
      let match = courierOptions.find(
        c =>
          c.code.toLowerCase() === wanted ||
          c.name.toLowerCase() === wanted
      )

      // If no exact match, try partial/contains match
      if (!match) {
        match = courierOptions.find(
          c =>
            c.code.toLowerCase().includes(wanted) ||
            c.name.toLowerCase().includes(wanted) ||
            wanted.includes(c.code.toLowerCase()) ||
            wanted.includes(c.name.toLowerCase())
        )
      }

      if (match) {
        if (selectedCourierId !== match.id.toString()) {
          console.log("🚚 Auto-selected courier by code/name:", match.name, match.id)
          setSelectedCourierId(match.id.toString())
        }
      } else {
        console.log("🚚 No courier match found for name/code:", wanted)
      }
    }
  }, [courierOptions, (sampleData as any)?.courier_service_id, sampleData?.courier_service_name])

  const handleTrackingInfo = async () => {
    // Validation for tracking
    if (!trackingNumber.trim()) {
      toast({
        variant: "destructive",
        title: "Tracking Number Required",
        description: "Please enter a tracking number to get tracking information.",
      })
      return
    }

    const selectedCourierCode = getSelectedCourierCode()
    if (!selectedCourierCode) {
      toast({
        variant: "destructive",
        title: "Service Provider Required",
        description: "Please select a service provider to track your package.",
      })
      return
    }

    if (onFetchTracking) {
      onFetchTracking(trackingNumber, selectedCourierCode)
      console.log("Fetching tracking info for:", trackingNumber, "via", selectedCourierCode)
    }
  }

  useEffect(() => {
    if (trackingInfo) {
      setTrackingNumber(trackingInfo.trackingNumber)
      // Only update courier from trackingInfo if there's NO courier_service_id in sampleData
      // (sampleData.courier_service_id takes priority)
      const hasSampleCourierId = (sampleData as any)?.courier_service_id || (sampleData as any)?.courierService_id
      if (!hasSampleCourierId && trackingInfo.serviceProvider && courierOptions.length > 0) {
        const match = courierOptions.find(c =>
          c.code.toLowerCase() === trackingInfo.serviceProvider.toLowerCase() ||
          c.name.toLowerCase() === trackingInfo.serviceProvider.toLowerCase()
        )
        if (match) {
          console.log("🚚 Setting courier from trackingInfo:", match.name)
          setSelectedCourierId(match.id.toString())
        }
      }
      console.log("Tracking info updated:", trackingInfo)
    } else {
      setTrackingNumber(sampleData.tracking_number || "")
      // Don't clear courier selection - keep auto-selected courier from sampleData
    }
  }, [trackingInfo, sampleData.tracking_number, courierOptions])

  const handleSaveTracking = async () => {
    if (!trackingNumber.trim()) {
      toast({
        variant: "destructive",
        title: "Tracking Number Required",
        description: "Please enter a tracking number to save tracking information.",
      })
      return
    }

    const selectedCourierCode = getSelectedCourierCode()
    const selectedCourierName = getSelectedCourierName()
    if (!selectedCourierCode) {
      toast({
        variant: "destructive",
        title: "Service Provider Required",
        description: "Please select a service provider before saving tracking information.",
      })
      return
    }

    if (onSaveTracking) {
      onSaveTracking(trackingNumber, selectedCourierCode)
      toast({
        title: "Tracking Information Saved",
        description: `Tracking details for ${trackingNumber} via ${selectedCourierName.toUpperCase()} have been saved successfully.`,
      })
    }
  }

  const validateShipmentData = () => {
    const errors = []

    // Check service provider
    if (!selectedCourierId) {
      errors.push("Service Provider is required")
    }

    // Check package type
    if (!selectedPackageType) {
      errors.push("Package Type must be selected")
    }

    // Check customer details
    if (!customerName.trim()) {
      errors.push("Customer Name is required")
    }

    if (!customerPhone.trim()) {
      errors.push("Customer Phone Number is required")
    }

    if (!customerEmail.trim()) {
      errors.push("Customer Email is required")
    } else if (!/\S+@\S+\.\S+/.test(customerEmail)) {
      errors.push("Customer Email format is invalid")
    }

    if (!customerAddress.trim()) {
      errors.push("Customer Address is required")
    }

    if (!customerCity.trim()) {
      errors.push("Customer City is required")
    }

    if (!customerState.trim()) {
      errors.push("Customer State is required")
    }

    if (!customerCountryCode.trim()) {
      errors.push("Customer Country Code is required")
    }

    if (!customerPostalCode.trim()) {
      errors.push("Customer Postal Code is required")
    }

    // Check package dimensions for custom packages
    if (selectedPackageType === "custom") {
      if (packageDimensions.length <= 0 || packageDimensions.width <= 0 || packageDimensions.height <= 0) {
        errors.push("Package dimensions must be greater than 0 for custom packages")
      }
    }

    // Check if package dimensions are valid for any package type
    if (selectedPackageType && (packageDimensions.length <= 0 || packageDimensions.width <= 0 || packageDimensions.height <= 0)) {
      errors.push("Package dimensions must be valid")
    }

    // Check package weight
    if (!packageWeight || packageWeight <= 0) {
      errors.push("Package Weight is required and must be greater than 0")
    }

    return errors
  }

  const handleCreateShipment = async () => {
    const validationErrors = validateShipmentData()

    if (validationErrors.length > 0) {
      // Show error toast with the first critical error
      const criticalErrors = validationErrors.filter(error =>
        error.includes("Service Provider") ||
        error.includes("Package Type") ||
        error.includes("Customer Postal Code") ||
        error.includes("Customer Phone Number") ||
        error.includes("Customer Email")
      )

      const errorToShow = criticalErrors.length > 0 ? criticalErrors[0] : validationErrors[0]

      toast({
        variant: "destructive",
        title: "Missing Required Information",
        description: errorToShow,
      })

      return
    }

    if (onCreateShipment && customerPostalCode && customerPhone && customerEmail && customerName && customerAddress && customerCity && customerState && customerCountryCode) {
      const selectedCourierCode = getSelectedCourierCode()
      const selectedCourierName = getSelectedCourierName()

      // Send all the data including sample data, form inputs, and package dimensions
      const data = {
        // Sample data
        sampleId: sampleData.id,
        createDate: sampleData.create_date,
        reference: sampleData.reference,
        requestingUser: sampleData.requesting_user_email, // Add this field for shipment

        // Customer details from form (editable) - these are the updated values
        customerName,
        customerPhone,
        customerEmail,
        customerAddress,
        customerCity,
        customerState,
        customerCountryCode,
        customerPostalCode: customerPostalCode,
        customerCountry: sampleData.customer_country, // Keep original country name

        // Form inputs
        unitPrice,
        packageWeight, // Add package weight for FedEx and other shipping services
        serviceProvider: selectedCourierCode, // Send courier code for API compatibility
        courierServiceId: selectedCourierId, // Send courier ID for database storage
        trackingNumber,

        // Package information
        packageType: selectedPackageType,
        packageDimensions: {
          length: packageDimensions.length,
          width: packageDimensions.width,
          height: packageDimensions.height
        },

        // Tracking info if available
        trackingInfo: trackingInfo ? {
          trackingNumber: trackingInfo.trackingNumber,
          eventDescription: trackingInfo.eventDescription,
          eventDate: trackingInfo.eventDate,
          eventTime: trackingInfo.eventTime,
          location: trackingInfo.location,
          serviceProvider: trackingInfo.serviceProvider,
          status: trackingInfo.status
        } : null,

        // Additional metadata
        timestamp: new Date().toISOString(),

        // Include shipment weights from sample lines
        sampleLines: sampleLines?.map(line => ({
          id: line.id,
          name: line.name,
          quantity: line.shipment_weight,
          net_weight: line.net_weight,
          shipment_weight: line.shipment_weight || 0
        })) || [],

        // Include updated customer data for parent component to use in updateSampleWithTracking
        updatedCustomerData: {
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          customer_address: customerAddress,
          customer_city: customerCity,
          customer_state: customerState,
          customer_country_code: customerCountryCode,
          customerPostalCode: customerPostalCode,
          unit_price: unitPrice,
          courier_service_id: selectedCourierId ? parseInt(selectedCourierId, 10) : null
        }
      }
      console.log("Creating shipment with data:", data)

      try {
        // Call parent function and await the result
        const result = await onCreateShipment(data)

        // Only set shipment as created if the result indicates success
        if (result && result.success) {
          setIsShipmentCreated(true)

          // Show success toast
          toast({
            title: "Shipment Created Successfully",
            description: `Shipment has been created for ${customerName} via ${selectedCourierName.toUpperCase()}.`,
          })
        } else {
          // Show error if result indicates failure
          toast({
            variant: "destructive",
            title: "Shipment Creation Failed",
            description: result?.message || "Failed to create shipment. Please try again.",
          })
        }
      } catch (error) {
        console.error("Error creating shipment:", error)
        toast({
          variant: "destructive",
          title: "Shipment Creation Failed",
          description: "An error occurred while creating the shipment. Please try again.",
        })
      }
    }
  }

  const handleSchedulePickup = async () => {
    const validationErrors = validatePickupData()

    if (validationErrors.length > 0) {
      toast({
        variant: "destructive",
        title: "Missing Pickup Information",
        description: validationErrors[0],
      })
      return
    }

    if (onCreatePickup) {
      const selectedCourierCode = getSelectedCourierCode()
      const selectedCourierName = getSelectedCourierName()

      // Create pickup timestamp
      const pickupDateTime = new Date(`${pickupDate}T${pickupTime}:00`)

      // For FedEx, use ISO format with Z suffix. For DHL, use space-separated format.
      const pickupTimestamp = selectedCourierCode.toLowerCase() === 'fedex'
        ? pickupDateTime.toISOString()  // "2023-06-21T11:00:00.000Z"
        : pickupDateTime.toISOString().split('.')[0].replace('T', ' ')  // "2023-06-21 11:00:00"

      // Create pickup data in generic format
      // Note: For FedEx, this will be automatically transformed to the simplified format:
      // {
      //   "associatedAccountNumber": { "value": "123456789" },
      //   "originDetail": {
      //     "pickupLocation": {
      //       "contact": { "personName": "Contact Name", "phoneNumber": "1234567890" },
      //       "address": { "streetLines": ["Address"], "city": "City", "stateOrProvinceCode": "State", "postalCode": "12345", "countryCode": "US" }
      //     },
      //     "readyDateTimestamp": "2023-06-21T11:00:00Z",
      //     "customerCloseTime": "17:00:00"
      //   },
      //   "carrierCode": "FDXE"
      // }
      const pickupData = {
        // Pickup timing
        pickupTimestamp,
        pickupLocationCloseTime: pickupCloseTime,
        specialPickupInstruction: pickupInstructions || ``,
        pickupLocation: pickupLocation,

        // Shipment info
        serviceProvider: selectedCourierCode,
        courierServiceId: selectedCourierId, // Add courier service ID for database storage
        trackingNumber: trackingNumber || '',

        // Addresses (using customer data as pickup address)
        shipper: {
          contact: {
            personName: ttInfo?.name || "Tea Tang (Pvt) Ltd",
            companyName: ttInfo?.name || "Tea Tang (Pvt) Ltd",
            phoneNumber: ttInfo?.mobile || "+94 11 2547824",
            emailAddress: ttInfo?.email || "info@teatang.com"
          },
          address: {
            streetLines: [ttInfo?.address || "235/4 Old Avissawella Road,"],
            streetLines2: ttInfo?.country || "Sri Lanka",
            streetLines3: "",
            city: ttInfo?.country || "Sri Lanka",
            postalCode: ttInfo?.zip || "10600",
            countryCode: "LK",
            stateOrProvinceCode: ""
          }
        },
        pickup: {
          contact: {
            personName: ttInfo?.name || "Tea Tang (Pvt) Ltd",
            companyName: ttInfo?.name || "Tea Tang (Pvt) Ltd",
            phoneNumber: ttInfo?.mobile || "+94 11 2547824",
            emailAddress: ttInfo?.email || "info@teatang.com"
          },
          address: {
            streetLines: [ttInfo?.address || "235/4 Old Avissawella Road,"],
            streetLines2: ttInfo?.country || "Sri Lanka",
            streetLines3: "",
            city: ttInfo?.country || "Sri Lanka",
            postalCode: ttInfo?.zip || "10600",
            countryCode: "LK",
            stateOrProvinceCode: ""
          }
        },
        recipient: {
          contact: {
            personName: customerName,
            companyName: customerName,
            phoneNumber: customerPhone,
            emailAddress: customerEmail
          },
          address: {
            streetLines: [customerAddress], // Convert to array for FedEx compatibility
            streetLines2: customerCity,
            streetLines3: customerState,
            city: customerCity,
            postalCode: customerPostalCode,
            countryCode: customerCountryCode,
            stateOrProvinceCode: customerState
          }
        },

        // Package information
        weight: packageWeight, // Default weight in kg
        dimensions: packageDimensions,
        numberOfPieces: 1,
        description: sampleData.name || '',
        customerReferences: sampleData.name || '',

        // Additional metadata
        sampleId: sampleData.id,
        timestamp: new Date().toISOString()
      }

      console.log("Scheduling pickup with data:", pickupData)

      try {
        // Call parent function and await the result
        const result = await onCreatePickup(pickupData)

        // Only set pickup as scheduled if the result indicates success
        if (result && result.success) {
          setIsPickupScheduled(true)

          // Show success toast with confirmation number if available
          const successDescription = result.confirmationNumber
            ? `Pickup scheduled with ${selectedCourierName.toUpperCase()} for ${pickupDateTime.toLocaleDateString()}. Confirmation: ${result.confirmationNumber}`
            : `Pickup has been scheduled with ${selectedCourierName.toUpperCase()} for ${pickupDateTime.toLocaleDateString()}.`

          toast({
            title: "Pickup Scheduled Successfully",
            description: successDescription,
          })
        } else {
          // Extract error message from DHL notifications or general error field
          let errorDescription = "Failed to schedule pickup. Please try again."

          // Check for DHL-style notification array
          if (result?.Notification && Array.isArray(result.Notification) && result.Notification.length > 0) {
            // Extract all notification messages
            const messages = result.Notification
              .map((n: any) => n?.Message || n?.message)
              .filter(Boolean)
              .join('. ')

            if (messages) {
              errorDescription = messages
            }
          }
          // Fallback to error or message field
          else if (result?.error) {
            errorDescription = result.error
          } else if (result?.message) {
            errorDescription = result.message
          }

          // Show error toast
          toast({
            variant: "destructive",
            title: "Pickup Scheduling Failed",
            description: errorDescription,
          })
        }
      } catch (error: any) {
        console.error("Error scheduling pickup:", error)

        // Try to extract error message from the error object
        let errorMessage = "An error occurred while scheduling the pickup. Please try again."

        if (error?.response?.data?.error) {
          errorMessage = error.response.data.error
        } else if (error?.response?.data?.Notification && Array.isArray(error.response.data.Notification)) {
          const messages = error.response.data.Notification
            .map((n: any) => n?.Message || n?.message)
            .filter(Boolean)
            .join('. ')
          if (messages) {
            errorMessage = messages
          }
        } else if (error?.message) {
          errorMessage = error.message
        }

        toast({
          variant: "destructive",
          title: "Pickup Scheduling Failed",
          description: errorMessage,
        })
      }
    }
  }

  const validatePickupData = () => {
    const errors = []

    // Check service provider
    if (!selectedCourierId) {
      errors.push("Service Provider is required")
    }

    // Check pickup date and time
    if (!pickupDate) {
      errors.push("Pickup Date is required")
    }

    if (!pickupTime) {
      errors.push("Pickup Time is required")
    }

    // Check if pickup is in the future
    if (pickupDate && pickupTime) {
      const pickupDateTime = new Date(`${pickupDate}T${pickupTime}:00`)
      const now = new Date()
      if (pickupDateTime <= now) {
        errors.push("Pickup must be scheduled for a future date and time")
      }
    }

    // Check customer details
    if (!customerName.trim()) {
      errors.push("Customer Name is required")
    }

    if (!customerPhone.trim()) {
      errors.push("Customer Phone Number is required")
    }

    if (!customerAddress.trim()) {
      errors.push("Customer Address is required")
    }

    if (!customerCity.trim()) {
      errors.push("Customer City is required")
    }

    if (!customerCountryCode.trim()) {
      errors.push("Customer Country Code is required")
    }

    return errors
  }

  // Human-readable duration, e.g. "2d 3h 12m"
  const humanizeDuration = (ms: number): string => {
    if (ms <= 0) return "0m"
    const totalMin = Math.floor(ms / 60000)
    if (totalMin < 1) return "Less than 1 min"
    const days = Math.floor(totalMin / (24 * 60))
    const hours = Math.floor((totalMin % (24 * 60)) / 60)
    const minutes = totalMin % 60
    const parts: string[] = []
    if (days) parts.push(`${days}d`)
    if (hours) parts.push(`${hours}h`)
    if (minutes) parts.push(`${minutes}m`)
    return parts.join(" ")
  }

  // Handle ETD document upload (for FedEx)
  const handleUploadEtd = async () => {
    if (!etdFile) {
      toast({
        variant: "destructive",
        title: "No File Selected",
        description: "Please select a document to upload.",
      })
      return
    }

    if (!onUploadEtd) {
      toast({
        variant: "destructive",
        title: "Upload Not Available",
        description: "ETD upload is not configured for this shipment.",
      })
      return
    }

    console.log("📤 Uploading ETD document:", {
      fileName: etdFile.name,
      fileSize: etdFile.size,
      documentType: etdDocumentType,
    })

    try {
      const result = await onUploadEtd(etdFile, etdDocumentType)

      if (result.success) {
        setIsEtdUploaded(true)
        setEtdFile(null) // Clear file selection after successful upload
        toast({
          title: "ETD Document Uploaded",
          description: `${etdFile.name} has been uploaded successfully.`,
        })
      }
    } catch (error: any) {
      console.error("ETD upload error:", error)
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: error.message || "Failed to upload ETD document.",
      })
    }
  }

  // status_changed_at – create_date
  const processedTime = (() => {
    const createdRaw = sampleData?.create_date
    const changedRaw = (sampleData as any)?.status_changed_at
    if (!createdRaw || !changedRaw) return "N/A"

    const created = new Date(createdRaw)
    const changed = new Date(changedRaw)
    if (isNaN(created.getTime()) || isNaN(changed.getTime())) return "N/A"

    const diff = Math.max(0, changed.getTime() - created.getTime())
    return humanizeDuration(diff)
  })()


  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'in-transit':
        return <Clock className="h-4 w-4 text-blue-600" />
      case 'pending':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-400" />
    }
  }

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'delivered':
        return 'text-green-600 bg-green-50 border-green-200'
      case 'in-transit':
        return 'text-blue-600 bg-blue-50 border-blue-200'
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  function formatEmailDisplay(email: string | undefined | null): string {
    if (!email) {
      return 'N/A';
    }

    const username = email.split('@')[0];
    const displayName = username.replace(/[._-]/g, ' ').toUpperCase();

    return displayName;
  }

  const selectedPackage = packageTypes.find(pkg => pkg.id === selectedPackageType)

  // Check if create shipment button should be enabled
  const currentStatus = String(
    (sampleData as any)?.status ?? (sampleData as any)?.request_status ?? ""
  ).toLowerCase()

  // Prevent shipment creation if status is packed or pickup_scheduled
  const isStatusBlockedForShipment = currentStatus === "packed" || currentStatus === "pickup_scheduled"

  const isCreateShipmentDisabled = isStatusBlockedForShipment || !selectedCourierId || !selectedPackageType || !customerName.trim() || !customerPhone.trim() || !customerEmail.trim() || !customerAddress.trim() || !customerCity.trim() || !customerState.trim() || !customerCountryCode.trim() || !customerPostalCode.trim()

  // Check if schedule pickup button should be enabled
  const isSchedulePickupDisabled = !selectedCourierId || !pickupDate || !pickupTime || !customerName.trim() || !customerPhone.trim() || !customerAddress.trim() || !customerCity.trim() || !customerCountryCode.trim()

  // Function to convert UTC date to Sri Lankan time (UTC+5:30)
  // Function to convert UTC date to Sri Lankan time (UTC+5:30)
  const formatToSriLankanTime = (dateString: string | number | Date): string => {
    try {
      let date: Date;

      // Handle different input types
      if (dateString instanceof Date) {
        date = new Date(dateString);
      } else if (typeof dateString === 'number') {
        date = new Date(dateString);
      } else if (typeof dateString === 'string') {
        // Try standard date parsing first
        date = new Date(dateString);

        // If standard parsing fails, try manual parsing for format "YYYY-MM-DD HH:MM:SS"
        if (isNaN(date.getTime())) {
          const parts = dateString.split(' ');
          if (parts.length === 2) {
            const [datePart, timePart] = parts;
            const [year, month, day] = datePart.split('-').map(Number);
            const [hour, minute, second] = timePart.split(':').map(Number);

            // Create a new date (month is 0-indexed in JavaScript)
            date = new Date(year, month - 1, day, hour, minute, second || 0);
          } else {
            // Return original string if we can't parse it
            return String(dateString);
          }
        }
      } else {
        // If it's some other type, return it as a string
        return String(dateString);

      }

      // Check if the date is valid
      if (isNaN(date.getTime())) {
        return String(dateString);
      }

      // Adjust to Sri Lankan time (UTC+5:30)
      const sriLankanDate = new Date(date.getTime() + (5 * 60 + 30) * 60 * 1000);

      // Format the date
      return sriLankanDate.toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      console.error("Error formatting date to Sri Lankan time:", error);
      return String(dateString); // Return original as string if there's an error
    }
  };

  const InfoTile = ({
    icon: Icon,
    label,
    value,
    accent = false,
  }: {
    icon: React.ElementType
    label: string
    value?: React.ReactNode
    accent?: boolean
  }) => (
    <div className={`rounded-lg border p-3 ${accent ? "bg-emerald-50 border-emerald-200" : "bg-gray-50 border-gray-200"}`}>
      <div className="flex items-start gap-2">
        <div className={`rounded p-1.5 mt-0.5 ${accent ? "bg-emerald-100" : "bg-gray-100"}`}>
          <Icon className={`h-3.5 w-3.5 ${accent ? "text-emerald-700" : "text-gray-600"}`} />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-medium text-gray-500">{label}</div>
          {/* was: truncate */}
          <div
            className="text-sm font-semibold text-gray-900 whitespace-normal break-words break-all leading-snug"
            title={typeof value === "string" ? value : undefined}
          >
            {value || "N/A"}
          </div>
        </div>
      </div>
    </div>
  )

  // Figure out if the header is still in draft
  const rawStatus = String(
    (sampleData as any)?.status ?? (sampleData as any)?.request_status ?? ""
  ).toLowerCase()

  const isDraft = rawStatus === "draft" || rawStatus === "in_preparation"
  const requestedAt =
    (sampleData as any)?.status_changed_at || sampleData.create_date

  // What to show in the time tile
  const timeLabel = isDraft ? "Sample Requested" : "Processed Time"
  const timeValue = isDraft
    ? (requestedAt ? formatToSriLankanTime(requestedAt) : "N/A")
    : processedTime

  useEffect(() => {
    console.log("SampleInfoCards - supportedProviders:", supportedProviders);
  }, [supportedProviders]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 mb-4 flex-shrink-0">
        {/* Clean Sample Information */}
        <Card className="bg-white shadow-sm border border-gray-200">
          <CardHeader className="pb-3 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base text-gray-800 flex items-center gap-2">
                <div className="p-1.5 bg-blue-100 rounded">
                  <User className="h-4 w-4 text-blue-600" />
                </div>
                Customer Information
              </CardTitle>

              {/* Clean Date/Time */}

            </div>


          </CardHeader>

          <CardContent className="pt-4">
            <div className="space-y-4">
              {/* Editable Customer Details */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">Customer Information</Label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <Label className="text-xs text-gray-500 mb-1 block">Customer Name *</Label>
                    <Input
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Enter customer name"
                      className="h-8 text-sm"
                    />
                  </div>

                  <div>
                    <Label className="text-xs text-gray-500 mb-1 block">Phone Number *</Label>
                    <Input
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Enter phone number"
                      className="h-8 text-sm"
                    />
                  </div>

                  <div>
                    <Label className="text-xs text-gray-500 mb-1 block">Email Address *</Label>
                    <Input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="Enter email address"
                      className="h-8 text-sm"
                    />
                  </div>

                  <div>
                    <Label className="text-xs text-gray-500 mb-1 block">Country Code *</Label>
                    <Input
                      value={customerCountryCode}
                      onChange={(e) => setCustomerCountryCode(e.target.value)}
                      placeholder="e.g., CN, US, LK"
                      className="h-8 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 mt-3">
                  <div>
                    <Label className="text-xs text-gray-500 mb-1 block">Address *</Label>
                    <Input
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Enter full address"
                      className="h-8 text-sm"
                    />
                  </div>

                  <div>
                    <Label className="text-xs text-gray-500 mb-1 block">City *</Label>
                    <Input
                      value={customerCity}
                      onChange={(e) => setCustomerCity(e.target.value)}
                      placeholder="Enter city"
                      className="h-8 text-sm"
                    />
                  </div>

                  <div>
                    <Label className="text-xs text-gray-500 mb-1 block">State/Province *</Label>
                    <Input
                      value={customerState}
                      onChange={(e) => setCustomerState(e.target.value)}
                      placeholder="Enter state or province"
                      className="h-8 text-sm"
                    />
                  </div>

                  <div>
                    <Label className="text-xs text-gray-500 mb-1 block">Postal Code *</Label>
                    <Input
                      value={customerPostalCode}
                      onChange={(e) => setCustomerPostalCode(e.target.value)}
                      placeholder="Enter postal code"
                      className="h-8 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Request Information */}
              <div className="border-t pt-3">
                <Label className="text-sm font-medium text-gray-700 mb-2 block">Request Information</Label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm">
                  <div>
                    <span className="text-xs text-gray-500">Request Date:</span>
                    <div className="font-medium">{sampleData.create_date ? formatToSriLankanTime(sampleData.create_date) : "N/A"}</div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">Requesting User:</span>
                    <div className="font-medium">{formatEmailDisplay(sampleData.requesting_user_email)}</div>
                  </div>
                </div>
              </div>

              {/* Package Type */}
              <div className="border-t border-gray-200 pt-3">
                <div className="mb-2 flex items-center justify-between">
                  <Label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Box className="h-4 w-4 text-gray-500" />
                    Package Type
                  </Label>
                  {selectedPackageType && (
                    <span className="text-xs text-gray-600">Selected</span>
                  )}
                </div>

                <Select value={selectedPackageType || ""} onValueChange={onPackageTypeChange}>
                  <SelectTrigger className="h-9 bg-white text-sm border border-gray-300">
                    <SelectValue placeholder="Select package type..." />
                  </SelectTrigger>
                  <SelectContent className="border border-gray-200 bg-white">
                    {packageTypes.map((pkg) => (
                      <SelectItem key={pkg.id} value={pkg.id} className="cursor-pointer hover:bg-gray-50">
                        <div className="py-1">
                          <div className="mb-1 flex items-center gap-2">
                            <span className="text-sm font-medium">
                              {pkg.name} | {pkg.description}
                              {pkg.id !== "custom" && ` | ${pkg.length}×${pkg.width}×${pkg.height}cm`}
                            </span>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Package Info */}
                {selectedPackageType === "large_envelope" && (
                  <div className="mt-2 rounded border border-gray-200 bg-gray-50 p-3">
                    <div className="text-sm text-gray-700">
                      Large Envelope — Standard postal envelope for documents and samples
                    </div>
                  </div>
                )}

                {/* Dimensions */}
                {selectedPackageType && (
                  <div className="mt-2 rounded border border-gray-200 bg-white p-2">
                    <Label className="mb-2 block text-xs font-medium text-gray-600">
                      Dimensions (cm){" "}
                      {selectedPackageType === "custom" && <span className="text-red-600">*</span>}
                    </Label>
                    <div className="grid grid-cols-3 gap-2">
                      <Input
                        type="number"
                        placeholder="Length"
                        value={packageDimensions.length}
                        onChange={(e) =>
                          onDimensionChange && onDimensionChange("length", parseFloat(e.target.value) || 0)
                        }
                        disabled={selectedPackageType !== "custom"}
                        className="h-8 text-xs"
                        min="0"
                        step="0.1"
                      />
                      <Input
                        type="number"
                        placeholder="Width"
                        value={packageDimensions.width}
                        onChange={(e) =>
                          onDimensionChange && onDimensionChange("width", parseFloat(e.target.value) || 0)
                        }
                        disabled={selectedPackageType !== "custom"}
                        className="h-8 text-xs"
                        min="0"
                        step="0.1"
                      />
                      <Input
                        type="number"
                        placeholder="Height"
                        value={packageDimensions.height}
                        onChange={(e) =>
                          onDimensionChange && onDimensionChange("height", parseFloat(e.target.value) || 0)
                        }
                        disabled={selectedPackageType !== "custom"}
                        className="h-8 text-xs"
                        min="0"
                        step="0.1"
                      />
                    </div>

                    {selectedPackage && selectedPackageType !== "custom" && (
                      <div className="mt-2 rounded bg-gray-50 p-2 text-xs text-gray-600">
                        {selectedPackage.description}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </CardContent>

        </Card>

        {/* Clean Shipping Setup */}
        <Card className="bg-white shadow-sm border border-gray-200">
          <CardHeader className="pb-3 border-b border-gray-100">
            <CardTitle className="text-base text-gray-800 flex items-center gap-2">
              <div className="p-1.5 bg-gray-100 rounded">
                <Truck className="h-4 w-4 text-gray-600" />
              </div>
              Shipping Setup
            </CardTitle>


          </CardHeader>

          <CardContent className="pt-4 space-y-4">
            {/* Service Provider Selection */}
            <div className="p-3 rounded border border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <Label className="font-medium text-gray-700">Service Provider</Label>
                {selectedCourierId && (
                  <span className="text-xs text-gray-600">{getSelectedCourierName()}</span>
                )}
              </div>

              <Select
                value={selectedCourierId || ''}
                onValueChange={setSelectedCourierId}
                disabled={!selectedPackageType || loadingCouriers}
              >
                <SelectTrigger className="h-9 bg-white border border-gray-300">
                  <SelectValue placeholder={
                    loadingCouriers
                      ? 'Loading providers...'
                      : selectedPackageType
                        ? 'Select shipping provider...'
                        : 'Complete package selection first'
                  } />
                </SelectTrigger>

                <SelectContent className="bg-white border border-gray-200">
                  {couriersError && (
                    <div className="px-3 py-2 text-xs text-red-600">
                      {couriersError}
                    </div>
                  )}

                  {loadingCouriers && (
                    <SelectItem value="__loading" disabled>
                      Loading...
                    </SelectItem>
                  )}

                  {!loadingCouriers && courierOptions.length === 0 && (
                    <SelectItem value="__empty" disabled>
                      No providers found
                    </SelectItem>
                  )}

                  {!loadingCouriers && courierOptions.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()} className="hover:bg-gray-50">
                      <div className="flex items-center gap-2 py-1">
                        <Truck className="h-3 w-3 text-gray-500" />
                        <span className="font-medium">
                          {c.name} <span className="text-gray-500">({c.code})</span>
                        </span>
                        <span className="ml-2 text-xs text-gray-500">
                          {c.service_type}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

            </div>

            {/* Shipping Details */}
            <div className="p-3 rounded border border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <Label className="font-medium text-gray-700">Shipping Details</Label>
              </div>

              <div className="space-y-3">
                {/* Tracking Section */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">Tracking Number (Optional)</Label>
                  <div className="flex gap-2">
                    <Input
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="Enter tracking number..."
                      className="h-8 text-sm flex-1 border-gray-300"
                      disabled={!selectedCourierId}
                    />
                    <Button
                      onClick={handleTrackingInfo}
                      disabled={!trackingNumber.trim() || !selectedCourierId || trackingLoading}
                      size="sm"
                      className="h-8 px-3 bg-gray-700 hover:bg-gray-800 text-white"
                    >
                      {trackingLoading ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Search className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Status Display */}
                <div className="p-2 rounded border border-gray-200 bg-white">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(trackingInfo?.status)}
                      <span className="text-sm font-medium">Status</span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">
                    {trackingInfo?.eventDescription || (trackingNumber ? "Click Track for status" : "No tracking info")}
                  </div>
                </div>

                {/* Shipping Documents Downloads */}
                {(() => {
                  const hasDhlPdfs = dhlResponse && (dhlResponse.labelPdf || dhlResponse.invoicePdf);
                  const hasSampleLabel = sampleData.shipping_label_pdf && typeof sampleData.shipping_label_pdf === 'string';
                  const hasSampleInvoice = sampleData.shipping_invoice_pdf && typeof sampleData.shipping_invoice_pdf === 'string';
                  const shouldShow = hasDhlPdfs || hasSampleLabel || hasSampleInvoice;

                  console.log("🔍 Button Display Debug:", {
                    hasDhlPdfs,
                    hasSampleLabel,
                    hasSampleInvoice,
                    shouldShow,
                    dhlResponse_labelPdf: !!dhlResponse?.labelPdf,
                    dhlResponse_invoicePdf: !!dhlResponse?.invoicePdf,
                    dhlResponse_full: dhlResponse
                  });

                  return shouldShow;
                })() && (
                    <div className="p-2 rounded border border-gray-200 bg-blue-50">
                      <div className="flex items-center gap-2 mb-2">
                        <Box className="h-3 w-3 text-blue-600" />
                        <span className="text-sm font-medium text-blue-800">Shipping Documents</span>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {/* New shipment PDFs from dhlResponse */}
                        {dhlResponse?.labelPdf && (
                          <Button
                            onClick={() => handleDownloadLabel()}
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs border-blue-200 text-blue-700 hover:bg-blue-100"
                          >
                            📄 Label PDF (New)
                          </Button>
                        )}
                        {dhlResponse?.invoicePdf && (
                          <Button
                            onClick={() => handleDownloadInvoice()}
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs border-blue-200 text-blue-700 hover:bg-blue-100"
                          >
                            📋 Invoice PDF (New)
                          </Button>
                        )}

                        {/* Existing PDFs from sample data */}
                        {sampleData.shipping_label_pdf && typeof sampleData.shipping_label_pdf === 'string' && (
                          <Button
                            onClick={() => {
                              console.log("🖱️ Label PDF button clicked!");
                              handleDownloadSampleLabel();
                            }}
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs border-green-200 text-green-700 hover:bg-green-100"
                          >
                            📄 Label PDF
                          </Button>
                        )}
                        {sampleData.shipping_invoice_pdf && typeof sampleData.shipping_invoice_pdf === 'string' && (
                          <Button
                            onClick={() => {
                              console.log("🖱️ Invoice PDF button clicked!");
                              handleDownloadSampleInvoice();
                            }}
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs border-green-200 text-green-700 hover:bg-green-100"
                          >
                            📋 Invoice PDF
                          </Button>
                        )}
                      </div>
                    </div>
                  )}

                {/* Unified Shipment & Pickup Section */}
                <div className={`p-3 rounded border ${(() => {
                  const hasPickupData = sampleData.pickup_confirmation_number ||
                    sampleData.pickup_date ||
                    sampleData.pickup_location ||
                    sampleData.pickup_instructions ||
                    sampleData.pickup_close_time;

                  const isScheduledForPickup = sampleData.status &&
                    sampleData.status.toLowerCase().includes('scheduled') &&
                    sampleData.status.toLowerCase().includes('pickup');

                  if (hasPickupData && isScheduledForPickup) {
                    return 'border-green-200 bg-green-50';
                  } else if (isShipmentCreated) {
                    return 'border-orange-200 bg-orange-50';
                  } else {
                    return 'border-gray-200 bg-gray-50';
                  }
                })()}`}>

                  {/* Header with dynamic title and status */}
                  <div className="flex items-center justify-between mb-3">
                    <Label className={`font-medium flex items-center gap-2 ${(() => {
                      const hasPickupData = sampleData.pickup_confirmation_number ||
                        sampleData.pickup_date ||
                        sampleData.pickup_location ||
                        sampleData.pickup_instructions ||
                        sampleData.pickup_close_time;

                      const isScheduledForPickup = sampleData.status &&
                        sampleData.status.toLowerCase().includes('scheduled') &&
                        sampleData.status.toLowerCase().includes('pickup');

                      if (hasPickupData && isScheduledForPickup) {
                        return 'text-green-800';
                      } else if (isShipmentCreated) {
                        return 'text-orange-700';
                      } else {
                        return 'text-gray-700';
                      }
                    })()}`}>
                      {(() => {
                        const hasPickupData = sampleData.pickup_confirmation_number ||
                          sampleData.pickup_date ||
                          sampleData.pickup_location ||
                          sampleData.pickup_instructions ||
                          sampleData.pickup_close_time;

                        const isScheduledForPickup = sampleData.status &&
                          sampleData.status.toLowerCase().includes('scheduled') &&
                          sampleData.status.toLowerCase().includes('pickup');

                        if (hasPickupData && isScheduledForPickup) {
                          return (
                            <>
                              <div className="p-1.5 bg-green-100 rounded">
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              </div>
                              Pickup Information
                            </>
                          );
                        } else if (isShipmentCreated) {
                          return (
                            <>
                              <Calendar className="h-4 w-4 text-orange-600" />
                              Schedule Pickup
                            </>
                          );
                        } else {
                          return (
                            <>
                              <Truck className="h-4 w-4 text-gray-600" />
                              Shipment & Pickup
                            </>
                          );
                        }
                      })()}
                    </Label>

                    {(() => {
                      const hasPickupData = sampleData.pickup_confirmation_number ||
                        sampleData.pickup_date ||
                        sampleData.pickup_location ||
                        sampleData.pickup_instructions ||
                        sampleData.pickup_close_time;

                      const isScheduledForPickup = sampleData.status &&
                        sampleData.status.toLowerCase().includes('scheduled') &&
                        sampleData.status.toLowerCase().includes('pickup');

                      if (hasPickupData && isScheduledForPickup) {
                        return (
                          <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
                            <Lock className="h-3 w-3 mr-1" />
                            Read Only
                          </Badge>
                        );
                      } else if (isPickupScheduled) {
                        return (
                          <Badge className="bg-green-100 text-green-800 border-green-200">
                            Scheduled
                          </Badge>
                        );
                      } else if (isShipmentCreated) {
                        return (
                          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                            Shipment Created
                          </Badge>
                        );
                      }
                      return null;
                    })()}
                  </div>

                  <div className="space-y-3">
                    {/* Show pickup information if available (Read-Only) */}
                    {(() => {
                      const hasPickupData = sampleData.pickup_confirmation_number ||
                        sampleData.pickup_date ||
                        sampleData.pickup_location ||
                        sampleData.pickup_instructions ||
                        sampleData.pickup_close_time;

                      const isScheduledForPickup = sampleData.status &&
                        sampleData.status.toLowerCase().includes('scheduled') &&
                        sampleData.status.toLowerCase().includes('pickup');

                      return hasPickupData && isScheduledForPickup;
                    })() ? (
                      <div className="space-y-3">
                        {sampleData.pickup_confirmation_number && (
                          <div>
                            <Label className="text-xs text-green-600 mb-1 block font-medium">Pickup Confirmation Number</Label>
                            <div className="p-2 bg-white border border-green-200 rounded text-sm font-mono">
                              {sampleData.pickup_confirmation_number}
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {sampleData.pickup_date && (
                            <div>
                              <Label className="text-xs text-green-600 mb-1 block font-medium">Pickup Date</Label>
                              <div className="p-2 bg-white border border-green-200 rounded text-sm">
                                {formatToSriLankanTime(sampleData.pickup_date)}
                              </div>
                            </div>
                          )}

                          {sampleData.pickup_close_time && (
                            <div>
                              <Label className="text-xs text-green-600 mb-1 block font-medium">Pickup Close Time</Label>
                              <div className="p-2 bg-white border border-green-200 rounded text-sm">
                                {sampleData.pickup_close_time}
                              </div>
                            </div>
                          )}
                        </div>

                        {sampleData.pickup_location && (
                          <div>
                            <Label className="text-xs text-green-600 mb-1 block font-medium">Pickup Location</Label>
                            <div className="p-2 bg-white border border-green-200 rounded text-sm">
                              {sampleData.pickup_location}
                            </div>
                          </div>
                        )}

                        {sampleData.pickup_instructions && (
                          <div>
                            <Label className="text-xs text-green-600 mb-1 block font-medium">Pickup Instructions</Label>
                            <div className="p-2 bg-white border border-green-200 rounded text-sm">
                              {sampleData.pickup_instructions}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      // Show shipment creation or pickup scheduling form
                      <>
                        {/* Shipping Information - only show if shipment not created */}
                        {!isShipmentCreated && (
                          <div className="space-y-3">
                            {/* First Row: Unit Price and Package Weight */}
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label className="text-sm font-medium text-gray-700 mb-1 block">Unit Price</Label>
                                <Input
                                  type="number"
                                  min="1.00"
                                  step="0.01"
                                  value={unitPrice ?? ''}
                                  onChange={(e) => {
                                    const parsed = parseFloat(e.target.value);
                                    setUnitPrice(isNaN(parsed) ? undefined : Math.max(parsed, 1.00));
                                  }}
                                  placeholder="Min $1.00"
                                  className="h-8 text-sm border border-gray-300"
                                  disabled={!selectedCourierId}
                                />
                              </div>
                              <div>
                                <Label className="text-sm font-medium text-gray-700 mb-1 block">
                                  Package Weight (kg) <span className="text-red-600">*</span>
                                </Label>
                                <div className="flex gap-2">
                                  <Input
                                    type="number"
                                    value={packageWeight ?? ''}
                                    onChange={(e) => {
                                      const parsed = parseFloat(e.target.value)
                                      if (!isNaN(parsed) && parsed >= 0) {
                                        setPackageWeight(parsed)
                                        setWeightSource('shipment')
                                        // Update sample lines proportionally when package weight changes
                                        if (sampleLines && sampleLines.length > 0) {
                                          const totalWeightInGrams = parsed * 1000 // Convert kg to grams
                                          const currentTotalShipmentWeight = sampleLines.reduce((sum, line) =>
                                            sum + (parseFloat(String(line.shipment_weight)) || 0), 0)

                                          if (currentTotalShipmentWeight > 0) {
                                            // Distribute proportionally
                                            const ratio = totalWeightInGrams / currentTotalShipmentWeight
                                            sampleLines.forEach(line => {
                                              const currentWeight = parseFloat(String(line.shipment_weight)) || 0
                                              const newWeight = currentWeight * ratio
                                              const maxWeight = parseFloat(String(line.quantity)) || newWeight
                                              const finalWeight = Math.min(newWeight, maxWeight)
                                              if (onUpdateSampleLine) {
                                                onUpdateSampleLine(line.id, { shipment_weight: finalWeight })
                                              }
                                            })
                                          } else {
                                            // Distribute equally if no current weights
                                            const weightPerLine = totalWeightInGrams / sampleLines.length
                                            sampleLines.forEach(line => {
                                              const maxWeight = parseFloat(String(line.quantity)) || weightPerLine
                                              const finalWeight = Math.min(weightPerLine, maxWeight)
                                              if (onUpdateSampleLine) {
                                                onUpdateSampleLine(line.id, { shipment_weight: finalWeight })
                                              }
                                            })
                                          }
                                        }
                                      } else if (e.target.value === '') {
                                        setPackageWeight(undefined)
                                      }
                                    }}
                                    placeholder={weightSource === 'shipment' ? "Calculated from shipment weights" : "Calculated from previous weights"}
                                    className="h-8 text-sm border border-gray-300 flex-1"
                                    disabled={!selectedCourierId}
                                    min="0.1"
                                    step="0.1"
                                  />
                                </div>
                                {packageWeight && (
                                  <p className="text-xs text-gray-500 mt-1">
                                    {weightSource === 'shipment'
                                      ? `Total shipment weight: ${packageWeight.toFixed(2)} kg`
                                      : `Previous weight (from quantities): ${packageWeight.toFixed(2)} kg`
                                    }
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Pickup form - only show if shipment is created */}
                        {isShipmentCreated && (
                          <>
                            {/* Pickup Date and Time */}
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label className="text-xs text-gray-500 mb-1 block">Pickup Date *</Label>
                                <Input
                                  type="date"
                                  value={pickupDate}
                                  onChange={(e) => setPickupDate(e.target.value)}
                                  min={new Date().toISOString().split('T')[0]}
                                  className="h-8 text-sm border-gray-300"
                                  disabled={!selectedCourierId}
                                />
                              </div>
                              <div>
                                <Label className="text-xs text-gray-500 mb-1 block">Pickup Time *</Label>
                                <TimePicker
                                  value={pickupTime}
                                  onChange={setPickupTime}
                                  disabled={!selectedCourierId}
                                  is12Hour={true}
                                  placeholder="Select pickup time"
                                  className="h-8 text-sm border-gray-300"
                                />
                              </div>
                            </div>

                            {/* Pickup Close Time and Location */}
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label className="text-xs text-gray-500 mb-1 block">Location Close Time</Label>
                                <TimePicker
                                  value={pickupCloseTime}
                                  onChange={setPickupCloseTime}
                                  disabled={!selectedCourierId}
                                  is12Hour={true}
                                  placeholder="Select close time"
                                  className="h-8 text-sm border-gray-300"
                                />
                              </div>
                              <div>
                                <Label className="text-xs text-gray-500 mb-1 block">Pickup Location</Label>
                                <Input
                                  value={pickupLocation}
                                  onChange={(e) => setPickupLocation(e.target.value)}
                                  placeholder="e.g., Front desk, Reception"
                                  className="h-8 text-sm border-gray-300"
                                  disabled={!selectedCourierId}
                                />
                              </div>
                            </div>

                            {/* Special Instructions */}
                            <div>
                              <Label className="text-xs text-gray-500 mb-1 block">Special Instructions</Label>
                              <Input
                                value={pickupInstructions}
                                onChange={(e) => setPickupInstructions(e.target.value)}
                                placeholder="Special pickup instructions (optional)"
                                className="h-8 text-sm border-gray-300"
                                disabled={!selectedCourierId}
                              />
                            </div>

                            {/* Pickup Summary */}
                            {pickupDate && pickupTime && (
                              <div className="p-2 rounded border border-orange-200 bg-orange-100 text-sm">
                                <div className="flex items-center gap-2 text-orange-800">
                                  <Clock className="h-3 w-3" />
                                  <span className="font-medium">Pickup scheduled for:</span>
                                </div>
                                <div className="text-orange-700 mt-1">
                                  {new Date(`${pickupDate}T${pickupTime}`).toLocaleDateString('en-US', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })} at {new Date(`${pickupDate}T${pickupTime}`).toLocaleTimeString('en-US', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    hour12: true
                                  })}
                                </div>
                              </div>
                            )}
                          </>
                        )}

                        {/* Action Button */}
                        {!isShipmentCreated ? (
                          <Button
                            onClick={handleCreateShipment}
                            disabled={isCreateShipmentDisabled}
                            className="w-full font-medium h-10 bg-gray-800 hover:bg-gray-900 text-white disabled:bg-gray-400"
                          >
                            <Truck className="h-4 w-4 mr-2" />
                            Create Shipment
                          </Button>
                        ) : (
                          <Button
                            onClick={handleSchedulePickup}
                            disabled={isSchedulePickupDisabled || pickupLoading}
                            className={`w-full font-medium h-10 ${isPickupScheduled
                              ? 'bg-green-600 hover:bg-green-700 text-white'
                              : 'bg-orange-600 hover:bg-orange-700 text-white disabled:bg-gray-400'
                              }`}
                          >
                            {pickupLoading ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Scheduling...
                              </>
                            ) : isPickupScheduled ? (
                              <>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Pickup Scheduled
                              </>
                            ) : (
                              <>
                                <Calendar className="h-4 w-4 mr-2" />
                                Schedule Pickup
                              </>
                            )}
                          </Button>
                        )}

                        {/* ETD Upload Section - Only show for FedEx after shipment is created */}
                        {isShipmentCreated && getSelectedCourierCode().toLowerCase() === 'fedex' && onUploadEtd && (
                          <div className="mt-4 p-4 border border-blue-200 rounded-lg bg-blue-50">
                            <Label className="text-sm font-medium text-blue-900 mb-2 block">
                              Upload ETD Document (Optional)
                            </Label>
                            <p className="text-xs text-blue-700 mb-3">
                              Upload commercial invoice or other trade documents for customs clearance.
                            </p>

                            {/* Document Type Selector */}
                            <div className="mb-3">
                              <Label className="text-xs text-blue-800 mb-1 block">Document Type</Label>
                              <Select
                                value={etdDocumentType}
                                onValueChange={setEtdDocumentType}
                              >
                                <SelectTrigger className="h-8 text-sm bg-white">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="COMMERCIAL_INVOICE">Commercial Invoice</SelectItem>
                                  <SelectItem value="PRO_FORMA_INVOICE">Pro Forma Invoice</SelectItem>
                                  <SelectItem value="CERTIFICATE_OF_ORIGIN">Certificate of Origin</SelectItem>
                                  <SelectItem value="NAFTA_CERTIFICATE_OF_ORIGIN">NAFTA Certificate of Origin</SelectItem>
                                  <SelectItem value="OTHER">Other Document</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            {/* File Input */}
                            <div className="mb-3">
                              <Label className="text-xs text-blue-800 mb-1 block">Select Document</Label>
                              <Input
                                type="file"
                                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                onChange={(e) => {
                                  const file = e.target.files?.[0]
                                  if (file) {
                                    setEtdFile(file)
                                    setIsEtdUploaded(false)
                                  }
                                }}
                                className="h-8 text-sm bg-white cursor-pointer"
                              />
                              {etdFile && (
                                <p className="text-xs text-blue-600 mt-1">
                                  Selected: {etdFile.name} ({(etdFile.size / 1024).toFixed(1)} KB)
                                </p>
                              )}
                            </div>

                            {/* Upload Button */}
                            <Button
                              onClick={handleUploadEtd}
                              disabled={!etdFile || etdUploadLoading || isEtdUploaded}
                              className={`w-full h-8 text-sm ${isEtdUploaded
                                ? 'bg-green-600 hover:bg-green-700'
                                : 'bg-blue-600 hover:bg-blue-700'
                                } text-white`}
                            >
                              {etdUploadLoading ? (
                                <>
                                  <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                                  Uploading...
                                </>
                              ) : isEtdUploaded ? (
                                <>
                                  <CheckCircle className="h-3 w-3 mr-2" />
                                  Document Uploaded
                                </>
                              ) : (
                                <>
                                  <Package className="h-3 w-3 mr-2" />
                                  Upload ETD Document
                                </>
                              )}
                            </Button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

              </div>
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  )
}
