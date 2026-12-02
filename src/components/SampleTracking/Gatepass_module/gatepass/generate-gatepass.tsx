'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Search, Trash2, Download, Loader2, Check, Printer } from 'lucide-react'
import { GatepassPDF } from './gatepass-pdf'
import { useGatepasss } from '../hooks/useGatepasss'

interface SelectedSample {
  trader: any
  requesting_user_email: any
  id: number
  name: string
  description: string
  garden_mark: string
  quantity: number
  blend_no?: string
  box_no?: string
  default_code?: string
}

interface SelectedWithoutSample {
  product_id: number
  product_code: string
  lot_number: string // Changed from product_name to lot_number
  on_hand_qty: number
  quantity: number
  location_name?: string
  uom?: string
}

interface GatepassBatch {
  additional_note: string
  serial_number: string
  count: number
  line_numbers: string[]
  delivery_person?: string
  data: GatepassItem[]
}

interface GatepassItem {
  blend_no: string
  box_no: string
  garden_mark: string
  quantity: string
  line_number: string
  trader?: string
  additional_note: string
  created_at: string
}

const TableRow = ({ children, className = '' }: any) => (
  <tr
    className={`border-b border-border transition-colors hover:bg-muted/50 ${className}`}
  >
    {children}
  </tr>
)

const TableCell = ({ children, className = '' }: any) => {
  const baseClass = 'px-2 py-1.5 text-foreground text-xs'
  return <td className={`${baseClass} ${className}`}>{children}</td>
}

// Helper function to adjust timezone offset
const adjustTimezoneOffset = (dateString: string): string => {
  const d = new Date(dateString)
  const offset = d.getTimezoneOffset() * 60 * 1000
  const adjustedDate = new Date(d.getTime() - offset)
  return adjustedDate.toISOString()
}

// Helper function to format date and time
const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString)
  const dateStr = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
  const timeStr = date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
  return `${dateStr} ${timeStr}`
}

export function GenerateGatepass() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<
    'create' | 'previous' | 'without-permission'
  >('create')
  const [searchQuery, setSearchQuery] = useState('')
  const [availableSamples, setAvailableSamples] = useState<any[]>([])
  const [selectedSamples, setSelectedSamples] = useState<SelectedSample[]>([])
  const [additionalNote, setAdditionalNote] = useState('')
  const [deliveryPerson, setDeliveryPerson] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [gatepassBatches, setGatepassBatches] = useState<GatepassBatch[]>([])
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [printingId, setPrintingId] = useState<string | null>(null)
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [lastGeneratedBatch, setLastGeneratedBatch] =
    useState<GatepassBatch | null>(null)

  // Without Permission tab states
  const [wpSearchQuery, setWpSearchQuery] = useState('')
  const [wpAvailableSamples, setWpAvailableSamples] = useState<any[]>([])
  const [wpSelectedSamples, setWpSelectedSamples] = useState<
    SelectedWithoutSample[]
  >([])
  const [wpAdditionalNote, setWpAdditionalNote] = useState('')
  const [wpDeliveryPerson, setWpDeliveryPerson] = useState('')
  const [wpIsGenerating, setWpIsGenerating] = useState(false)
  const [wpIsLoading, setWpIsLoading] = useState(true)

  const {
    getLeads,
    getStoreSamples,
    createGatepass,
    fetchPreviousGatepasses,
    geto2es,
  } = useGatepasss()

  const setupQZSecurity = () => {
    if (typeof window === 'undefined' || !(window as any).qz) {
      return false
    }

    const qz = (window as any).qz

    // Set up certificate/signature if required
    qz.security.setCertificatePromise(function (resolve: any, reject: any) {
      // For trusted environments, you can skip certificate validation
      // Or provide your certificate here
      resolve()
    })

    return true
  }

  const [qzReady, setQzReady] = useState(false)
  const [qzStatus, setQzStatus] = useState('Checking QZ Tray...')

  // Add this useEffect for QZ Tray initialization (place it with your other useEffects)
  useEffect(() => {
    const initQZ = async () => {
      try {
        // Load QZ Tray script
        const script = document.createElement('script')
        script.src = 'https://cdn.jsdelivr.net/npm/qz-tray@2.2.4/qz-tray.min.js'
        script.onload = async () => {
          try {
            if (window.qz) {
              await window.qz.websocket.connect()
              setQzReady(true)
              setQzStatus('QZ Tray Connected')
            }
          } catch (error) {
            console.error('QZ Tray connection failed:', error)
            setQzStatus('QZ Tray connection failed. Please install QZ Tray.')
          }
        }
        script.onerror = () => {
          setQzStatus('Failed to load QZ Tray script')
        }
        document.head.appendChild(script)
      } catch (error) {
        console.error('QZ Tray initialization error:', error)
        setQzStatus('QZ Tray initialization failed')
      }
    }

    initQZ()

    return () => {
      if (window.qz && window.qz.websocket.isActive()) {
        window.qz.websocket.disconnect()
      }
    }
  }, [])

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)
      try {
        const [gatepassResponse, doneResponse] = await Promise.all([
          getLeads(),
          getStoreSamples('tea_room'),
        ])

        const gatepassDataArray = Array.isArray(gatepassResponse?.data)
          ? gatepassResponse.data
          : []

        const usedLineNumbers = new Set<string>()
        gatepassDataArray.forEach((batch: GatepassBatch) => {
          batch.line_numbers?.forEach((lineNum: string) => {
            usedLineNumbers.add(lineNum)
          })
        })

        const doneDataArray = Array.isArray(doneResponse?.data)
          ? doneResponse.data
          : []

        const filtered = doneDataArray.filter(
          (sample: any) => !usedLineNumbers.has(sample.name),
        )

        setAvailableSamples(filtered)
      } catch (error) {
        console.error('Error loading samples:', error)
        setAvailableSamples([])
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [getLeads, getStoreSamples, refreshKey])

  useEffect(() => {
    const loadGatepasses = async () => {
      try {
        const response = await fetchPreviousGatepasses()
        let gatepassesArray = Array.isArray(response?.data) ? response.data : []

        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

        gatepassesArray = gatepassesArray.filter((batch: GatepassBatch) => {
          const batchDate = new Date(batch.data[0]?.created_at)
          return batchDate >= sevenDaysAgo
        })

        setGatepassBatches(gatepassesArray)
      } catch (error) {
        console.error('Error loading gatepasses:', error)
        setGatepassBatches([])
      }
    }

    loadGatepasses()
  }, [refreshKey, fetchPreviousGatepasses])

  // Load Without Permission data
  useEffect(() => {
    const loadWithoutPermissionData = async () => {
      setWpIsLoading(true)
      try {
        const [o2esResponse, gatepassResponse] = await Promise.all([
          geto2es(),
          getLeads(),
        ])

        const o2esDataArray = Array.isArray(o2esResponse?.data)
          ? o2esResponse.data
          : []

        const gatepassDataArray = Array.isArray(gatepassResponse?.data)
          ? gatepassResponse.data
          : []

        // Extract all blend_no from gatepasses
        const usedBlendNumbers = new Set<string>()
        gatepassDataArray.forEach((batch: GatepassBatch) => {
          batch.data?.forEach((item: GatepassItem) => {
            if (item.blend_no) {
              usedBlendNumbers.add(item.blend_no)
            }
          })
        })

        // Filter o2es data - only show items NOT in gatepasses
        const filtered = o2esDataArray.filter(
          (item: any) => !usedBlendNumbers.has(item.product_code),
        )

        setWpAvailableSamples(filtered)
      } catch (error) {
        console.error('Error loading without permission data:', error)
        setWpAvailableSamples([])
      } finally {
        setWpIsLoading(false)
      }
    }

    loadWithoutPermissionData()
  }, [geto2es, getLeads, refreshKey])

  const filteredSamples = availableSamples.filter((sample: any) => {
    if (!searchQuery.trim()) return true

    const query = searchQuery.toLowerCase()
    return (
      sample?.description?.toLowerCase().includes(query) ||
      sample?.name?.toLowerCase().includes(query) ||
      sample?.product_name?.toLowerCase().includes(query) ||
      sample?.default_code?.toLowerCase().includes(query)
    )
  })

  const wpFilteredSamples = wpAvailableSamples.filter((sample: any) => {
    // Remove items that include "BB" in the lot_number
    if (sample?.lot_number?.includes('BB')) return false

    if (!wpSearchQuery.trim()) return true

    const query = wpSearchQuery.toLowerCase()
    return (
      sample?.lot_number?.toLowerCase().includes(query) ||
      sample?.product_code?.toLowerCase().includes(query) ||
      sample?.category?.toLowerCase().includes(query)
    )
  })

  const handleAddSample = useCallback((sample: any) => {
    setSelectedSamples((prev: any) => {
      // Check if already selected
      if (prev.some((s: any) => s.id === sample.id)) {
        return prev
      }

      // Check if limit reached
      if (prev.length >= 10) {
        alert('Maximum 10 items allowed per gatepass')
        return prev
      }

      return [
        ...prev,
        {
          id: sample.id,
          name: sample.name,
          description: sample.description,
          garden_mark: sample.garden_mark || '',
          quantity: sample.quantity || 0,
          blend_no: sample.blend_no,
          box_no: sample.box_no,
          default_code: sample.default_code,
          trader: sample.requesting_user_email?.split('@')[0],
        },
      ]
    })
  }, [])

  const handleWpAddSample = useCallback((sample: any) => {
    setWpSelectedSamples((prev: any) => {
      if (prev.some((s: any) => s.product_id === sample.product_id)) {
        return prev
      }

      return [
        ...prev,
        {
          product_id: sample.product_id,
          product_code: sample.product_code,
          lot_number: sample.lot_number, // Store lot_number instead of product_name
          on_hand_qty: sample.on_hand_qty,
          quantity: 0,
          location_name: sample.location_name,
          uom: sample.uom,
        },
      ]
    })
  }, [])

  const handleRemoveSample = useCallback((id: number) => {
    setSelectedSamples((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const handleWpRemoveSample = useCallback((product_id: number) => {
    setWpSelectedSamples((prev) =>
      prev.filter((s) => s.product_id !== product_id),
    )
  }, [])

  const handleWpUpdateQuantity = useCallback(
    (product_id: number, quantity: number) => {
      setWpSelectedSamples((prev) =>
        prev.map((s) =>
          s.product_id === product_id ? { ...s, quantity: quantity } : s,
        ),
      )
    },
    [],
  )

  const handlePrintGatepass = async (batch: GatepassBatch) => {
    if (!qzReady) {
      alert('QZ Tray is not connected. Please install and start QZ Tray.')
      return
    }

    try {
      const currentDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: '2-digit',
      })

      // Adjust timezone for items
      const adjustedItems = batch.data.map((item) => ({
        ...item,
        created_at: adjustTimezoneOffset(item.created_at),
      }))

      const pdfGenerator = new GatepassPDF({
        serial_number: batch.serial_number,
        line_numbers: batch.line_numbers,
        delivery_person: batch.delivery_person,
        items: adjustedItems,
        additional_note: batch.additional_note,
      })

      // Generate PDF for printing
      const pdfDoc = pdfGenerator.generateForPrint()

      // Get PDF as base64
      const pdfBase64 = pdfDoc.output('datauristring').split(',')[1]

      // Define your printer name - update this to match your printer
      const PRINTER_NAME = 'EPSON L130 Series' // e.g., 'Microsoft Print to PDF'

      const config = window.qz.configs.create(PRINTER_NAME)

      // Print the PDF
      await window.qz.print(config, [
        {
          type: 'pixel',
          format: 'pdf',
          flavor: 'base64',
          data: pdfBase64,
        },
      ])

      alert('Gatepass sent to printer successfully!')
    } catch (error: any) {
      console.error('Print error:', error)
      alert('Print failed: ' + error.message)
    }
  }

  const handleGenerateGatepass = async () => {
    if (!selectedSamples.length) {
      alert('Please select at least one sample')
      return
    }

    if (!deliveryPerson.trim()) {
      alert('Please enter delivery person name')
      return
    }

    setIsGenerating(true)
    try {
      const payloads = selectedSamples.map((sample) => ({
        quantity: sample.quantity.toString(),
        line_number: sample.name,
        blend_no: sample.default_code || '',
        box_no: sample.description || '',
        garden_mark: sample.garden_mark || '',
        trader: sample.trader,
        additional_note: additionalNote,
        delivery_person: deliveryPerson,
      }))

      await createGatepass(payloads)

      setSelectedSamples([])
      setAdditionalNote('')
      setDeliveryPerson('')

      setIsLoading(true)
      try {
        const [gatepassResponse, doneResponse] = await Promise.all([
          getLeads(),
          getStoreSamples('tea_room'),
        ])

        const gatepassDataArray = Array.isArray(gatepassResponse?.data)
          ? gatepassResponse.data
          : []

        const usedLineNumbers = new Set<string>()
        gatepassDataArray.forEach((batch: GatepassBatch) => {
          batch.line_numbers?.forEach((lineNum: string) => {
            usedLineNumbers.add(lineNum)
          })
        })

        const doneDataArray = Array.isArray(doneResponse?.data)
          ? doneResponse.data
          : []

        const filtered = doneDataArray.filter(
          (sample: any) => !usedLineNumbers.has(sample.name),
        )

        setAvailableSamples(filtered)

        let gatepassesArray = Array.isArray(gatepassResponse?.data)
          ? gatepassResponse.data
          : []
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

        gatepassesArray = gatepassesArray.filter((batch: GatepassBatch) => {
          const batchDate = new Date(batch.data[0]?.created_at)
          return batchDate >= sevenDaysAgo
        })

        setGatepassBatches(gatepassesArray)

        // Store the most recently generated batch
        if (gatepassesArray.length > 0) {
          setLastGeneratedBatch(gatepassesArray[0])
        }
      } catch (error) {
        console.error('Error reloading samples:', error)
        setAvailableSamples([])
      } finally {
        setIsLoading(false)
      }

      alert('Gatepasses generated successfully!')
    } catch (error) {
      console.error('Error generating gatepasses:', error)
      alert('Failed to generate gatepasses')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleWpGenerateGatepass = async () => {
    if (!wpSelectedSamples.length) {
      alert('Please select at least one sample')
      return
    }

    if (!wpDeliveryPerson.trim()) {
      alert('Please enter delivery person name')
      return
    }

    // Check if all samples have quantity > 0
    const hasInvalidQuantity = wpSelectedSamples.some((s) => s.quantity <= 0)
    if (hasInvalidQuantity) {
      alert('Please enter valid quantities for all selected samples')
      return
    }

    setWpIsGenerating(true)
    try {
      const payloads = wpSelectedSamples.map((sample) => ({
        quantity: sample.quantity.toString(),
        line_number: sample.product_code,
        blend_no: sample.product_code,
        box_no: sample.lot_number, // Use lot_number instead of product_name
        garden_mark: sample.location_name || '',
        trader: 'Without Permission',
        additional_note: wpAdditionalNote,
        delivery_person: wpDeliveryPerson,
      }))

      await createGatepass(payloads)

      setWpSelectedSamples([])
      setWpAdditionalNote('')
      setWpDeliveryPerson('')

      // Refresh data
      setRefreshKey((prev) => prev + 1)

      alert('Gatepasses generated successfully!')
    } catch (error) {
      console.error('Error generating gatepasses:', error)
      alert('Failed to generate gatepasses')
    } finally {
      setWpIsGenerating(false)
    }
  }

  const handleGenerateAndPrint = async () => {
    if (!selectedSamples.length) {
      alert('Please select at least one sample')
      return
    }

    if (!deliveryPerson.trim()) {
      alert('Please enter delivery person name')
      return
    }

    if (!qzReady) {
      alert('QZ Tray is not connected. Please install and start QZ Tray.')
      return
    }

    setIsGenerating(true)
    try {
      const payloads = selectedSamples.map((sample) => ({
        quantity: sample.quantity.toString(),
        line_number: sample.name,
        blend_no: sample.default_code || '',
        box_no: sample.description || '',
        garden_mark: sample.garden_mark || '',
        trader: sample.trader,
        additional_note: additionalNote,
        delivery_person: deliveryPerson,
      }))

      // Create the gatepass first
      await createGatepass(payloads)

      // Wait for server to process
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Reload data to get the newly created gatepass
      const gatepassResponse = await getLeads()

      const gatepassDataArray = Array.isArray(gatepassResponse?.data)
        ? gatepassResponse.data
        : []

      if (gatepassDataArray.length > 0) {
        const latestBatch = gatepassDataArray[0]

        // Print the gatepass
        await handlePrintGatepass(latestBatch)

        // Update UI state
        const doneResponse = await getStoreSamples('tea_room')

        const usedLineNumbers = new Set<string>()
        gatepassDataArray.forEach((batch: GatepassBatch) => {
          batch.line_numbers?.forEach((lineNum: string) => {
            usedLineNumbers.add(lineNum)
          })
        })

        const doneDataArray = Array.isArray(doneResponse?.data)
          ? doneResponse.data
          : []

        const filtered = doneDataArray.filter(
          (sample: any) => !usedLineNumbers.has(sample.name),
        )

        setAvailableSamples(filtered)

        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

        const gatepassesArray = gatepassDataArray.filter(
          (batch: GatepassBatch) => {
            const batchDate = new Date(batch.data[0]?.created_at)
            return batchDate >= sevenDaysAgo
          },
        )

        setGatepassBatches(gatepassesArray)

        setSelectedSamples([])
        setAdditionalNote('')
        setDeliveryPerson('')
      } else {
        alert('Failed to retrieve the generated gatepass')
      }
    } catch (error: any) {
      console.error('Error generating and printing gatepass:', error)
      alert('Failed to generate and print gatepass: ' + error.message)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleWpGenerateAndPrint = async () => {
    if (!wpSelectedSamples.length) {
      alert('Please select at least one sample')
      return
    }

    if (!wpDeliveryPerson.trim()) {
      alert('Please enter delivery person name')
      return
    }

    // Check if all samples have quantity > 0
    const hasInvalidQuantity = wpSelectedSamples.some((s) => s.quantity <= 0)
    if (hasInvalidQuantity) {
      alert('Please enter valid quantities for all selected samples')
      return
    }

    if (!qzReady) {
      alert('QZ Tray is not connected. Please install and start QZ Tray.')
      return
    }

    setWpIsGenerating(true)
    try {
      const payloads = wpSelectedSamples.map((sample) => ({
        quantity: sample.quantity.toString(),
        line_number: sample.product_code,
        blend_no: sample.product_code,
        box_no: sample.lot_number, // Use lot_number instead of product_name
        garden_mark: sample.location_name || '',
        trader: 'Without Permission',
        additional_note: wpAdditionalNote,
        delivery_person: wpDeliveryPerson,
      }))

      await createGatepass(payloads)
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const gatepassResponse = await getLeads()
      const gatepassDataArray = Array.isArray(gatepassResponse?.data)
        ? gatepassResponse.data
        : []

      if (gatepassDataArray.length > 0) {
        const latestBatch = gatepassDataArray[0]
        await handlePrintGatepass(latestBatch)

        setWpSelectedSamples([])
        setWpAdditionalNote('')
        setWpDeliveryPerson('')

        // Refresh data
        setRefreshKey((prev) => prev + 1)
      } else {
        alert('Failed to retrieve the generated gatepass')
      }
    } catch (error: any) {
      console.error('Error generating and printing gatepass:', error)
      alert('Failed to generate and print gatepass: ' + error.message)
    } finally {
      setWpIsGenerating(false)
    }
  }

  const handleDownload = async (batch: GatepassBatch) => {
    setDownloadingId(batch.serial_number)
    try {
      const adjustedItems = batch.data.map((item) => ({
        ...item,
        created_at: adjustTimezoneOffset(item.created_at),
      }))

      const isWithoutPermission = batch.data[0]?.trader === 'Without Permission'

      const pdfGenerator = new GatepassPDF({
        serial_number: batch.serial_number,
        line_numbers: batch.line_numbers,
        delivery_person: batch.delivery_person,
        items: adjustedItems,
        isWithoutPermission: isWithoutPermission,
        additional_note: batch.data[0].additional_note,
      })
      await pdfGenerator.generate()
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Failed to generate PDF')
    } finally {
      setDownloadingId(null)
    }
  }

  const handlePrint = async (batch: GatepassBatch) => {
    setPrintingId(batch.serial_number)
    try {
      await handlePrintGatepass(batch)
    } catch (error) {
      console.error('Error printing gatepass:', error)
      alert('Failed to print gatepass')
    } finally {
      setPrintingId(null)
    }
  }

  const isSelected = (sampleId: number) =>
    selectedSamples.some((s) => s.id === sampleId)

  const isWpSelected = (product_id: number) =>
    wpSelectedSamples.some((s) => s.product_id === product_id)

  return (
    <div className="min-h-screen bg-background">
      {/* Tab Navigation */}
      <div className="sticky top-0 z-40 border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="flex gap-4 overflow-x-auto">
            <button
              onClick={() => setActiveTab('create')}
              className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === 'create'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Create Gatepass (With Request)
            </button>
            <button
              onClick={() => setActiveTab('without-permission')}
              className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === 'without-permission'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Create Gatepass (Without Request)
            </button>
            <button
              onClick={() => setActiveTab('previous')}
              className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === 'previous'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Previous Gatepasses ({gatepassBatches.length})
            </button>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="mx-auto max-w-7xl p-4 md:p-6">
        {/* Create Gatepass Tab */}
        {activeTab === 'create' && (
          <div className="space-y-3">
            {/* Select Samples & Selected Samples Grid */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.2fr_1.8fr]">
              {/* Sample Selection */}
              <Card className=" border border-border">
                <CardHeader className="bg-card pb-2">
                  <CardTitle className="text-xs">
                    Select Samples ({availableSamples.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 p-3 pt-2">
                  <div className="relative">
                    <Search className="absolute left-2 top-2 h-3 w-3 text-muted-foreground" />
                    <Input
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-7 border border-border bg-card pl-7 pr-2 text-xs text-foreground"
                    />
                  </div>

                  <div className="max-h-56 space-y-0.5 overflow-y-auto">
                    {isLoading && (
                      <div className="py-2 text-center text-xs text-muted-foreground">
                        Loading...
                      </div>
                    )}

                    {!isLoading && availableSamples.length === 0 && (
                      <div className="py-2 text-center text-xs text-muted-foreground">
                        No samples
                      </div>
                    )}

                    {!isLoading &&
                      availableSamples.length > 0 &&
                      filteredSamples.length === 0 && (
                        <div className="py-2 text-center text-xs text-muted-foreground">
                          No match
                        </div>
                      )}

                    {filteredSamples.map((sample) => (
                      <div
                        key={sample.id}
                        className="flex items-center justify-between rounded border border-border bg-muted p-1.5 transition-colors hover:bg-card"
                      >
                        <p className="flex-1 truncate text-xs font-medium text-foreground">
                          {`${sample.name || sample.product_name} | ${sample.requesting_user_email?.split('@')[0]} | ${sample.updated_date?.split(' ')[0]}`}
                        </p>

                        <Button
                          onClick={() => handleAddSample(sample)}
                          size="sm"
                          disabled={
                            selectedSamples.length >= 10 &&
                            !isSelected(sample.id)
                          }
                          className={`ml-1 h-6 flex-shrink-0 border-0 px-2 text-xs ${
                            isSelected(sample.id)
                              ? 'bg-green-600 text-white hover:bg-green-700'
                              : 'bg-primary text-primary-foreground hover:bg-primary/90'
                          }`}
                        >
                          {isSelected(sample.id) ? 'Added' : 'Add'}
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Selected Samples */}
              <Card className=" border border-border">
                <CardHeader className="bg-card pb-2">
                  <CardTitle className="text-xs">
                    Selected Samples ({selectedSamples.length}/10)
                  </CardTitle>
                </CardHeader>
                <CardContent className="overflow-x-auto p-3 pt-2">
                  {selectedSamples.length === 0 ? (
                    <div className="py-3 text-center text-xs text-muted-foreground">
                      No samples selected
                    </div>
                  ) : (
                    <table className="w-full text-xs">
                      <thead>
                        <TableRow className="border-b border-border">
                          {['No.', 'Line No', 'Box', 'Mark', 'Qty(g)', ''].map(
                            (col) => (
                              <th
                                key={col}
                                className="bg-muted px-2 py-1 text-left text-xs font-semibold text-foreground"
                              >
                                {col}
                              </th>
                            ),
                          )}
                        </TableRow>
                      </thead>
                      <tbody>
                        {selectedSamples.map((sample, i) => (
                          <TableRow key={sample.id}>
                            <TableCell>{i + 1}</TableCell>
                            <TableCell className="max-w-20 truncate font-medium">
                              {sample.name}
                            </TableCell>
                            <TableCell className="max-w-16 truncate">
                              {sample.description || '-'}
                            </TableCell>
                            <TableCell className="max-w-16 truncate">
                              {sample.garden_mark || '-'}
                            </TableCell>
                            <TableCell>{sample.quantity || 0}</TableCell>
                            <TableCell>
                              <Button
                                onClick={() => handleRemoveSample(sample.id)}
                                variant="ghost"
                                size="sm"
                                className="h-5 w-5 p-0 text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </tbody>
                    </table>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Additional Notes, Delivery Person & Generate Button */}
            {selectedSamples.length > 0 && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <Card className="border border-border">
                  <CardHeader className="bg-card pb-2">
                    <CardTitle className="text-xs">Notes</CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 pt-2">
                    <Textarea
                      placeholder="Add notes..."
                      value={additionalNote}
                      onChange={(e) => setAdditionalNote(e.target.value)}
                      className="min-h-12 border border-border bg-yellow-50 p-2 text-xs text-foreground placeholder:text-muted-foreground"
                    />
                  </CardContent>
                </Card>

                <Card className="border border-border">
                  <CardHeader className="bg-card pb-2">
                    <CardTitle className="text-xs">Delivery Person</CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 pt-2">
                    <Input
                      placeholder="Enter delivery person name"
                      value={deliveryPerson}
                      onChange={(e) => setDeliveryPerson(e.target.value)}
                      className="h-8 border border-border bg-card p-2 text-xs text-foreground placeholder:text-muted-foreground"
                    />
                  </CardContent>
                </Card>

                <div className="flex flex-col justify-end gap-2">
                  <Button
                    onClick={handleGenerateGatepass}
                    disabled={isGenerating}
                    className="h-9 bg-primary text-xs text-primary-foreground hover:bg-primary/90"
                  >
                    {isGenerating
                      ? 'Generating...'
                      : `Generate (${selectedSamples.length})`}
                  </Button>
                  <Button
                    onClick={handleGenerateAndPrint}
                    disabled={isGenerating}
                    className="h-9 bg-green-600 text-xs text-white hover:bg-green-700"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                        Printing...
                      </>
                    ) : (
                      <>
                        <Printer className="mr-1 h-3 w-3" />
                        Generate & Print
                      </>
                    )}
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    {selectedSamples.length} selected
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Without Permission Tab */}
        {activeTab === 'without-permission' && (
          <div className="space-y-3">
            {/* Select Samples & Selected Samples Grid */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.2fr_1.8fr]">
              {/* Sample Selection */}
              <Card className=" border border-border">
                <CardHeader className="bg-card pb-2">
                  <CardTitle className="text-xs">
                    Select Samples ({wpAvailableSamples.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 p-3 pt-2">
                  <div className="relative">
                    <Search className="absolute left-2 top-2 h-3 w-3 text-muted-foreground" />
                    <Input
                      placeholder="Search..."
                      value={wpSearchQuery}
                      onChange={(e) => setWpSearchQuery(e.target.value)}
                      className="h-7 border border-border bg-card pl-7 pr-2 text-xs text-foreground"
                    />
                  </div>

                  <div className="max-h-56 space-y-0.5 overflow-y-auto">
                    {wpIsLoading && (
                      <div className="py-2 text-center text-xs text-muted-foreground">
                        Loading...
                      </div>
                    )}

                    {!wpIsLoading && wpAvailableSamples.length === 0 && (
                      <div className="py-2 text-center text-xs text-muted-foreground">
                        No samples
                      </div>
                    )}

                    {!wpIsLoading &&
                      wpAvailableSamples.length > 0 &&
                      wpFilteredSamples.length === 0 && (
                        <div className="py-2 text-center text-xs text-muted-foreground">
                          No match
                        </div>
                      )}

                    {wpFilteredSamples.map((sample) => (
                      <div
                        key={sample.product_id}
                        className="flex items-center justify-between rounded border border-border bg-muted p-1.5 transition-colors hover:bg-card"
                      >
                        <div className="flex-1 truncate">
                          <p className="text-xs font-medium text-foreground">
                            {sample.lot_number}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Stock: {sample.on_hand_qty} {sample.uom}
                          </p>
                        </div>

                        <Button
                          onClick={() => handleWpAddSample(sample)}
                          size="sm"
                          className={`ml-1 h-6 flex-shrink-0 border-0 px-2 text-xs ${
                            isWpSelected(sample.product_id)
                              ? 'bg-green-600 text-white hover:bg-green-700'
                              : 'bg-primary text-primary-foreground hover:bg-primary/90'
                          }`}
                        >
                          {isWpSelected(sample.product_id) ? 'Added' : 'Add'}
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Selected Samples */}
              <Card className=" border border-border">
                <CardHeader className="bg-card pb-2">
                  <CardTitle className="text-xs">
                    Selected Samples ({wpSelectedSamples.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="overflow-x-auto p-3 pt-2">
                  {wpSelectedSamples.length === 0 ? (
                    <div className="py-3 text-center text-xs text-muted-foreground">
                      No samples selected
                    </div>
                  ) : (
                    <table className="w-full text-xs">
                      <thead>
                        <TableRow className="border-b border-border">
                          {[
                            'No.',
                            // 'Code',
                            'Lot Number',
                            'Stock',
                            // 'Part',
                            'Qty(g)',
                            '',
                          ].map((col) => (
                            <th
                              key={col}
                              className="bg-muted px-2 py-1 text-left text-xs font-semibold text-foreground"
                            >
                              {col}
                            </th>
                          ))}
                        </TableRow>
                      </thead>
                      <tbody>
                        {wpSelectedSamples.map((sample, i) => (
                          <TableRow key={sample.product_id}>
                            <TableCell>{i + 1}</TableCell>
                            {/* <TableCell className="max-w-20 truncate font-medium">
                              {sample.product_code}
                            </TableCell> */}
                            <TableCell className="max-w-32 truncate">
                              {sample.lot_number}
                            </TableCell>

                            <TableCell className="whitespace-nowrap">
                              {sample.on_hand_qty} {sample.uom}
                            </TableCell>
                            {/* <TableCell className="max-w-20 truncate font-medium">
                              <Input
                                type="number"
                                min="0"
                                max={50}
                                className="h-6 w-16 border border-border bg-card px-1 text-xs"
                                placeholder="0"
                              />
                            </TableCell> */}
                            <TableCell>
                              <Input
                                type="number"
                                min="0"
                                max={sample.on_hand_qty}
                                value={sample.quantity || ''}
                                onChange={(e) =>
                                  handleWpUpdateQuantity(
                                    sample.product_id,
                                    parseFloat(e.target.value) || 0,
                                  )
                                }
                                className="h-6 w-16 border border-border bg-card px-1 text-xs"
                                placeholder="0"
                              />
                            </TableCell>
                            <TableCell>
                              <Button
                                onClick={() =>
                                  handleWpRemoveSample(sample.product_id)
                                }
                                variant="ghost"
                                size="sm"
                                className="h-5 w-5 p-0 text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </tbody>
                    </table>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Additional Notes, Delivery Person & Generate Button */}
            {wpSelectedSamples.length > 0 && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <Card className="border border-border">
                  <CardHeader className="bg-card pb-2">
                    <CardTitle className="text-xs">Notes</CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 pt-2">
                    <Textarea
                      placeholder="Add notes..."
                      value={wpAdditionalNote}
                      onChange={(e) => setWpAdditionalNote(e.target.value)}
                      className="min-h-12 border border-border bg-yellow-50 p-2 text-xs text-foreground placeholder:text-muted-foreground"
                    />
                  </CardContent>
                </Card>

                <Card className="border border-border">
                  <CardHeader className="bg-card pb-2">
                    <CardTitle className="text-xs">Delivery Person</CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 pt-2">
                    <Input
                      placeholder="Enter delivery person name"
                      value={wpDeliveryPerson}
                      onChange={(e) => setWpDeliveryPerson(e.target.value)}
                      className="h-8 border border-border bg-card p-2 text-xs text-foreground placeholder:text-muted-foreground"
                    />
                  </CardContent>
                </Card>

                <div className="flex flex-col justify-end gap-2">
                  <Button
                    onClick={handleWpGenerateGatepass}
                    disabled={wpIsGenerating}
                    className="h-9 bg-primary text-xs text-primary-foreground hover:bg-primary/90"
                  >
                    {wpIsGenerating
                      ? 'Generating...'
                      : `Generate (${wpSelectedSamples.length})`}
                  </Button>
                  <Button
                    onClick={handleWpGenerateAndPrint}
                    disabled={wpIsGenerating}
                    className="h-9 bg-green-600 text-xs text-white hover:bg-green-700"
                  >
                    {wpIsGenerating ? (
                      <>
                        <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                        Printing...
                      </>
                    ) : (
                      <>
                        <Printer className="mr-1 h-3 w-3" />
                        Generate & Print
                      </>
                    )}
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    {wpSelectedSamples.length} selected
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Previous Gatepasses Tab */}
        {activeTab === 'previous' && (
          <Card className="border border-border">
            <CardContent className="p-3 pt-2">
              {gatepassBatches.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  No gatepasses
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <TableRow className="border-b border-border">
                        {[
                          'No.',
                          'Serial No.',
                          'Date',
                          'Line Numbers',
                          'Delivery Person',
                          'Actions',
                        ].map((col) => (
                          <th
                            key={col}
                            className="bg-muted px-2 py-1 text-left text-xs font-semibold text-foreground"
                          >
                            {col}
                          </th>
                        ))}
                      </TableRow>
                    </thead>
                    <tbody>
                      {gatepassBatches.map((batch, i) => {
                        const isWithoutPermission =
                          batch.data[0]?.trader === 'Without Permission'
                        return (
                          <TableRow
                            key={i}
                            className={
                              isWithoutPermission
                                ? 'bg-orange-50 hover:bg-orange-100'
                                : ''
                            }
                          >
                            <TableCell className="font-medium">
                              {i + 1}
                            </TableCell>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-1">
                                {batch.serial_number}
                                {isWithoutPermission && (
                                  <Badge
                                    variant="secondary"
                                    className="bg-orange-200 px-1 py-0 text-xs text-orange-800"
                                  ></Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="whitespace-nowrap">
                              {batch.data[0]?.created_at
                                ? formatDateTime(batch.data[0].created_at)
                                : '-'}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {batch.line_numbers.map((lineNum, idx) => (
                                  <Badge
                                    key={idx}
                                    variant="secondary"
                                    className="px-1.5 py-0 text-xs"
                                  >
                                    {lineNum}
                                  </Badge>
                                ))}
                              </div>
                            </TableCell>
                            <TableCell>
                              {batch.delivery_person || '-'}
                            </TableCell>

                            <TableCell>
                              <div className="flex gap-1">
                                <Button
                                  onClick={() => handleDownload(batch)}
                                  disabled={
                                    downloadingId === batch.serial_number
                                  }
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 border-border p-0 text-primary hover:bg-primary/10"
                                  title="Download PDF"
                                >
                                  {downloadingId === batch.serial_number ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Download className="h-3 w-3" />
                                  )}
                                </Button>
                                <Button
                                  onClick={() => handlePrint(batch)}
                                  disabled={printingId === batch.serial_number}
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 border-border p-0 text-green-600 hover:bg-green-50"
                                  title="Print Gatepass"
                                >
                                  {printingId === batch.serial_number ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Printer className="h-3 w-3" />
                                  )}
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
