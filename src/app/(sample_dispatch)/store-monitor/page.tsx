'use client'
import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import {
  Search,
  Printer,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ChevronDown as SortDown,
  CheckSquare,
  Square,
  FileText,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

import SamplesTable from '@/components/SampleTracking/sample-dispatch/SamplesTable'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'

import { useSampleApiMethods } from '@/hooks/useSampleApiMethods'
import { useUser } from '@/app/contexts/UserContext'
import BlendStraightLineDialog from '@/components/SampleTracking/PrintBlendSticker'
import { usePrintStickersApiMethods } from '@/hooks/usePrintStickerApiMethods'
import { LoadingSpinner } from '@/components/SampleTracking/LoadingSpinner'
import { useNotifications } from '@/app/contexts/NotificationContext'
import SampleReportExport from '@/components/SampleTracking/SampleReportExport'
import { Home as GatepassHome } from '@/components/SampleTracking/Gatepass_module/Home'

// ✅ NEW: React Query
import { useQuery, useQueryClient } from '@tanstack/react-query'

declare global {
  interface Window {
    qz: any
  }
}

interface StoreSampleLine {
  type_id: any
  blend_no: any
  blend_name: any
  customer_name: any
  garden_mark: any
  product_name: any
  invoice_number: any
  type: any
  header_name: any
  product_display_name: string
  sample_type: any
  requesting_user_email: string
  creation_date: string | number | Date
  request_id: number
  request_id_name: string
  gardan_mark: string
  name: string
  sequence: number
  description: string
  product_id: number
  product_id_name: string
  quantity: number
  line_reference: boolean | string
  line_status: string
  notes: string
  id: number
  create_date: string
  write_date: string
  product_location?: string | any
  location?: string
  time_difference?: string
}

export interface TransformedSample {
  blend_name: string | null
  id: number
  request_id: number
  request_name: string
  sample_name: string
  description: string
  product_code: string
  quantity: number
  status: string
  line_status: string
  creation_date: string
  notes: string
  sequence: number
  requesting_user_email: string
  originalData: StoreSampleLine
  garden_mark: any
  invoice_number: any
  header_name: any
  sample_type: any
  product_display_name: string
  processing_time: string
  location?: string
  updated_date: string
}

type SortField =
  | 'creation_date'
  | 'product_display_name'
  | 'description'
  | 'quantity'
  | 'sample_type'
  | 'requesting_user_email'
  | 'status'
type SortDirection = 'asc' | 'desc'

const ROLE = {
  ADMIN: 'admin',
  TRADER: 'trader',
  SAMPLE_REQUEST: 'sample-request',
  SAMPLE_DISPATCH: 'sample_dispatch',
} as const

function normalizeRole(r?: string | null) {
  if (!r) return ''
  const v = r.toLowerCase()
  if (v.includes('admin')) return ROLE.ADMIN
  if (v.includes('trader')) return ROLE.TRADER
  if (v.includes('sample') && v.includes('request')) return ROLE.SAMPLE_REQUEST
  if (v.includes('sample') && (v.includes('dispatch') || v.includes('dispath')))
    return ROLE.SAMPLE_DISPATCH
  return v
}

export default function StoreMonitorPage() {
  const router = useRouter()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [isGroup, setIsGroup] = useState<boolean>()

  const {
    newSamplesCount,
    setNewSamplesCount,
    addNotification,
    clearNewSamples,
  } = useNotifications()

  // Local state that remains
  const [samples, setSamples] = useState<TransformedSample[]>([])
  const [filteredSamples, setFilteredSamples] = useState<TransformedSample[]>(
    [],
  )
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentSample, setCurrentSample] = useState<TransformedSample | null>(
    null,
  )
  const [selectedSamples, setSelectedSamples] = useState<number[]>([])
  const [sortField, setSortField] = useState<SortField>('creation_date')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([])
  const [typeFilter, setTypeFilter] = useState('all')
  const [type, setType] = useState<any>()

  const [qzReady, setQzReady] = useState(false)
  const [qzStatus, setQzStatus] = useState('Checking QZ Tray...')

  const [showPrintDialog, setShowPrintDialog] = useState(false)
  const [printSample, setPrintSample] = useState<TransformedSample | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedData, setSelectedData] = useState<TransformedSample | null>(
    null,
  )
  const [selectedType, setSelectedType] = useState('')
  const [isPrinting, setIsPrinting] = useState(false)
  const [lineData, setLineData] = useState<any>(false)
  const [blendStraightLineId, setBlendStraightLineId] = useState<any>()
  const [user, setUser] = useState<any>()
  const [qty, setQty] = useState<any>()
  const [refNo, setRefNo] = useState<any>()
  const { userRole: rawUserRole, userEmail } = useUser()
  const userRole = useMemo(() => normalizeRole(rawUserRole), [rawUserRole])

  // ✅ NEW: Gatepass dialog state
  const [showGatepassDialog, setShowGatepassDialog] = useState(false)

  const [statusFilter, setStatusFilter] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('sampleMonitor_statusFilter') || 'sent'
    }
    return 'sent'
  })
  const [locationFilter, setLocationFilter] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('sampleMonitor_locationFilter') || 'o2'
    }
    return 'o2'
  })
  const [productLocationFilter, setProductLocationFilter] = useState<boolean>(
    () => {
      if (typeof window !== 'undefined') {
        return (
          localStorage.getItem('sampleMonitor_productLocationFilter') === 'true'
        )
      }
      return false
    },
  )

  const [showStandardDetails, setShowStandardDetails] = useState(false)
  const [standardDetails, setStandardDetails] = useState<{
    name: string
    details: Record<string, any>
  }>({ name: '', details: {} })
  const [confirmNotes, setConfirmNotes] = useState('')
  const samplesRef = useRef<TransformedSample[]>([])

  const {
    getStoreSamples,
    updateStoreSample,
    getBlendsById,
    getLineById,
    getBlendLineById,
    getBlendBalanceById,
    getStandardById,
  } = useSampleApiMethods()
  const { saveStraightLine, getBlendById } = usePrintStickersApiMethods()

  const isAdminOrTrader = userRole === ROLE.ADMIN || userRole === ROLE.TRADER
  const isSampleRequest = userRole === ROLE.SAMPLE_REQUEST
  const isSampleDispatch = userRole === ROLE.SAMPLE_DISPATCH

  const canChangeLocation = isAdminOrTrader

  const canChangeProductLocation = isAdminOrTrader || isSampleRequest

  const locationOptions = useMemo(
    () => [
      { value: 'o2', label: 'O2', icon: '🧪' },
      { value: 'tea_room', label: 'Tea Room', icon: '🫖' },
      { value: 'all', label: 'All Locations', icon: '🌍' },
    ],
    [],
  )

  const visibleLocationOptions = useMemo(() => {
    if (isAdminOrTrader) return locationOptions
    if (isSampleRequest)
      return locationOptions.filter((o) => o.value === 'tea_room')
    if (isSampleDispatch) return locationOptions.filter((o) => o.value === 'o2')
    return locationOptions
  }, [isAdminOrTrader, isSampleRequest, isSampleDispatch, locationOptions])

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'sent', label: 'Recieved' },
    { value: 'done', label: 'Done' },
  ]

  const typeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'customer', label: 'Customer' },
    { value: 'other', label: 'Other' },
    { value: 'export', label: 'Export' },
    { value: 'lab', label: 'Lab' },
    { value: 'prop', label: 'Prop' },
  ]

  // Enforce role-based defaults
  useEffect(() => {
    if (isSampleDispatch) {
      setLocationFilter('o2')
      localStorage.setItem('sampleMonitor_locationFilter', 'o2')
      setStatusFilter('sent')
      localStorage.setItem('sampleMonitor_statusFilter', 'sent')
      setProductLocationFilter(true)
      localStorage.setItem('sampleMonitor_productLocationFilter', 'true')
    } else if (isSampleRequest) {
      setLocationFilter('tea_room')
      localStorage.setItem('sampleMonitor_locationFilter', 'tea_room')
    }
  }, [isSampleRequest, isSampleDispatch])

  // QZ Tray init (unchanged)
  useEffect(() => {
    const initQZ = async () => {
      try {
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
        script.onerror = () => setQzStatus('Failed to load QZ Tray script')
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

  const getDisplayStatus = (status: string): string => {
    const statusMap: Record<string, string> = {
      request: 'sent',
      sent: 'sent',
      done: 'Done',
    }
    return statusMap[status] || 'Recieved'
  }
  const getStatusColorClass = (status: string): string => {
    const statusColors: Record<string, string> = {
      sent: 'bg-blue-100 text-blue-800',
      request: 'bg-blue-100 text-blue-800',
      done: 'bg-green-100 text-green-800',
    }
    return statusColors[status] || 'bg-blue-100 text-blue-800'
  }
  const getSampleTypeDisplay = (type: string): string => {
    const mappings: Record<string, string> = {
      customer: 'Customer',
      other: 'Other',
      export: 'Export',
      lab: 'Lab',
      prop: 'Prop',
    }
    return mappings[type] || type
  }
  const formatUserDisplay = (email: string): string => {
    if (!email) return ''
    const username = email.split('@')[0]
    return username.replace(/[._-]/g, ' ').toUpperCase()
  }

  const transformStoreSamples = (storeSamples: any): TransformedSample[] => {
    if (!Array.isArray(storeSamples)) return []
    return storeSamples.map((sample: StoreSampleLine) => {
      let productCode = 'N/A'
      if (sample.product_id_name) {
        const match = sample.product_id_name.match(/\*\*\[(.*?)\]\*\*/)
        productCode = match ? match[1] : 'N/A'
      }
      const formatDateSL = (input: string | number | Date | null): string => {
        if (!input) return 'N/A'
        const date = new Date(input)
        if (isNaN(date.getTime())) return 'Invalid Date'
        return new Intl.DateTimeFormat('en-LK', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(date)
      }
      return {
        id: sample.id,
        header_name: sample.header_name,
        request_id: sample.request_id,
        request_name: sample.request_id_name,
        sample_name: sample.name,
        description: sample.description,
        product_code: productCode,
        quantity: sample.quantity,
        status: sample.line_status,
        line_status: sample.line_status,
        creation_date: formatDateSL(sample.creation_date),
        sequence: sample.sequence,
        blend_name: sample.blend_name,
        originalData: sample,
        garden_mark: sample.garden_mark,
        invoice_number: sample.invoice_number,
        sample_type: sample.sample_type,
        product_display_name: sample.product_display_name || 'N/A',
        notes: sample.notes || 'N/A',
        requesting_user_email: sample.requesting_user_email || 'N/A',
        processing_time: sample.time_difference || 'N/A',
        location: sample.location || 'N/A',
        updated_date: sample.write_date ? formatDateSL(sample.write_date) : '',
      }
    })
  }

  const {
    data: querySamples,
    isLoading,
    isFetching,
    error,
  } = useQuery({
    queryKey: ['storeSamples', locationFilter],
    queryFn: async () => {
      const response = await getStoreSamples(locationFilter)
      if (!response?.data || !Array.isArray(response.data)) {
        throw new Error('Unexpected data format')
      }
      return transformStoreSamples(response.data)
    },
    refetchInterval: 10000,
    refetchOnWindowFocus: true,
    staleTime: 5000,
    gcTime: 5 * 60 * 1000,
  })

  useEffect(() => {
    if (!querySamples) return
    if (samplesRef.current.length === 0) {
      samplesRef.current = querySamples
      setSamples(querySamples)
      return
    }
    const prevIds = new Set(samplesRef.current.map((s) => s.id))
    const newOnes = querySamples.filter((s) => !prevIds.has(s.id))
    setSamples(querySamples)
    samplesRef.current = querySamples

    if (newOnes.length > 0) {
      setNewSamplesCount(newOnes.length)
      addNotification({
        type: 'new_samples',
        message: `${newOnes.length} new sample${newOnes.length === 1 ? '' : 's'} received`,
        count: newOnes.length,
      })
      toast({
        title: 'New samples received',
        description: `There are ${newOnes.length} new sample(s).`,
        variant: 'default',
        duration: 4000,
      })
    }
  }, [querySamples, setNewSamplesCount, addNotification, toast])

  const sortSamples = useCallback(
    (
      items: TransformedSample[],
      field: SortField,
      direction: SortDirection,
    ) => {
      return [...items].sort((a, b) => {
        let aVal: any = a[field]
        let bVal: any = b[field]
        if (field === 'quantity') {
          aVal = Number(aVal)
          bVal = Number(bVal)
        } else if (field === 'creation_date') {
          aVal = new Date(aVal).getTime()
          bVal = new Date(bVal).getTime()
        } else {
          aVal = String(aVal).toLowerCase()
          bVal = String(bVal).toLowerCase()
        }
        if (aVal < bVal) return direction === 'asc' ? -1 : 1
        if (aVal > bVal) return direction === 'asc' ? 1 : -1
        return 0
      })
    },
    [],
  )

  const handleProductLocationFilterChange = (checked: boolean) => {
    if (!canChangeProductLocation && isSampleDispatch) return
    setProductLocationFilter(!!checked)
    localStorage.setItem(
      'sampleMonitor_productLocationFilter',
      (!!checked).toString(),
    )
  }

  useEffect(() => {
    let filtered = [...samples]
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter((s) =>
        [
          'request_name',
          'sample_name',
          'product_code',
          'description',
          'product_display_name',
        ].some((f) => (s as any)[f]?.toString().toLowerCase().includes(q)),
      )
    }
    if (statusFilter) {
      if (statusFilter === 'requested' || statusFilter === 'sent') {
        filtered = filtered.filter(
          (s) => s.status === 'sent' || s.status === 'request',
        )
      } else if (statusFilter !== 'all') {
        filtered = filtered.filter((s) => s.status === statusFilter)
      }
    }
    if (typeFilter && typeFilter !== 'all')
      filtered = filtered.filter((s) => s.sample_type === typeFilter)
    if (productLocationFilter) {
      filtered = filtered.filter((s) => {
        const pl = s.originalData?.product_location
        return (
          pl !== undefined &&
          pl !== null &&
          pl !== '' &&
          pl !== 'N/A' &&
          pl.toString().trim() !== ''
        )
      })
    }
    const sorted = sortSamples(filtered, sortField, sortDirection)
    setFilteredSamples(sorted)
  }, [
    samples,
    searchQuery,
    statusFilter,
    typeFilter,
    productLocationFilter,
    sortField,
    sortDirection,
    sortSamples,
  ])

  const totalSamples = filteredSamples.length
  useEffect(() => {
    const headerSet = new Set<string>()
    filteredSamples.forEach((s) =>
      headerSet.add((s as any).header_name || 'No Header'),
    )
    setCollapsedGroups(Array.from(headerSet))
  }, [filteredSamples])

  const paginatedSamples = filteredSamples
  const paginatedGroups = filteredSamples.reduce(
    (groups, s) => {
      const header = (s as any).header_name || 'No Header'
      if (!groups[header]) groups[header] = []
      groups[header].push(s)
      return groups
    },
    {} as Record<string, TransformedSample[]>,
  )

  const handleSort = (field: SortField) => {
    if (sortField === field)
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const toggleGroup = (groupName: string) => {
    setCollapsedGroups((prev) =>
      prev.includes(groupName)
        ? prev.filter((n) => n !== groupName)
        : [...prev, groupName],
    )
  }

  const handleBlendPrintClick = async (sample: any) => {
    const sample_type = sample.originalData?.type
    console.log(sample)
    setUser(formatUserDisplay(sample.requesting_user_email))
    setQty(sample.originalData?.quantity)
    setRefNo(sample?.originalData?.header_name)

    const type = sample.originalData?.type?.toLowerCase()

    console.log('lowercase : ', type)

    if (!qzReady) {
      toast({
        variant: 'destructive',
        title: 'QZ Tray Not Connected',
        description: 'Please install and start QZ Tray to enable printing.',
        duration: 3000,
      })
      return
    }

    const arr: any = []
    if (isGroup) {
      console.log('this is Group')

      const promises = sample.map(async (sam: any) => {
        if (sam.originalData.type === 'Blend') {
          if (!sam.originalData?.blend_no) {
            console.log('Not Type Id')
            return null
          }
        } else {
          if (!sam.originalData?.type_id) {
            console.log('Not Type Id')
            return null
          }
        }

        setRefNo(sample[0]?.originalData?.header_name)
        console.log(sample[0]?.originalData?.header_name)
        const currentType = sam.originalData?.type?.toLowerCase()
        console.log(currentType)
        console.log(type)

        if (currentType === 'blend') {
          console.log(sam.originalData.blend_no)
          const data: any = await getBlendsById(sam.originalData.blend_no)
          console.log(data)
          return {
            ...data,
            weight: sam.originalData.quantity,
          }
        } else if (currentType === 'straightline') {
          console.log(sam.originalData.type_id)
          const data = await getLineById(sam.originalData.type_id)
          console.log(data)
          return {
            ...data?.data,
            weight: sam.originalData.quantity,
          }
        } else if (currentType === 'blendstraightline') {
          const lotName = sam.originalData.description
          console.log(lotName)

          const data = await getBlendLineById(lotName)
          return {
            ...data?.data,
            weight: sam.originalData.quantity,
          }
        } else if (currentType === 'blendbalance') {
          console.log(sam.originalData.type_id)
          const data = await getBlendBalanceById(sam.originalData.type_id)
          console.log(data)
          return {
            ...data,
            weight: sam.originalData.quantity,
          }
        } else if (currentType === 'standard') {
          console.log(sam.originalData.type_id)
          const data = await getStandardById(sam.originalData.type_id)
          return {
            ...data?.data,
            weight: sam.originalData.quantity,
          }
        }
        return null
      })

      setIsGroup(false)
      const results = await Promise.all(promises)
      console.log(results)
      const validResults = results.filter((result) => result != null)
      console.log('Valid results:', validResults)
      arr.push(...validResults)
      setLineData(arr)
      setType('BlendStraightLine')

      setPrintSample(sample)
      setShowPrintDialog(true)
      return
    }

    console.log(arr)

    if (!isGroup && type === 'blend') {
      if (sample?.originalData?.type_id != 0 || null) {
        const data = await getBlendsById(sample.originalData.type_id)
        setLineData(data)
        console.log(data)
      } else {
        const data = await getBlendsById(sample.originalData.blend_no)
        setLineData(data)
        console.log(data)
      }

      setType('blend')
    } else if (!isGroup && type === 'straightline') {
      console.log('Sample type is: straightLine')
      console.log(sample.originalData)

      const data = await getLineById(sample.originalData.type_id)
      console.log(data)
      setLineData(data?.data)

      setType('straightLine')
    } else if (!isGroup && type === 'blendstraightline') {
      console.log('Sample type is: BlendStraightLine')
      console.log(sample.originalData)
      console.log(sample.originalData.blend_name)
      setBlendStraightLineId(sample.originalData.name)

      try {
        const data = await getBlendLineById(sample.originalData.description)
        console.log('BlendStraightLine data received:', data)
        setLineData(data.data)
        console.log(sample.originalData.description)
        if (sample.originalData.description.startsWith('B')) {
          setType('blend')
        } else {
          setType('straightLine')
        }
        setPrintSample(sample)
        setShowPrintDialog(true)
        return
      } catch (error) {
        console.error('Error fetching blend data:', error)
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to load blend data. Please try again.',
          duration: 3000,
        })
        return
      }
    } else if (!isGroup && type === 'blendbalance') {
      const data = await getBlendBalanceById(sample.originalData.type_id)
      setLineData(data)
      console.log(data)
      setType('blendBalance')
    } else if (!isGroup && type === 'standard') {
      console.log(sample.originalData.type_id)
      const data = await getStandardById(sample.originalData.type_id)
      setLineData(data)
      console.log(data)
      setType('standard')
    } else {
      console.log('Sample type is:  ->', type)
    }

    setPrintSample(sample)
    setShowPrintDialog(true)
  }

  const handleSingleSampleUpdate = (sample: TransformedSample) => {
    setCurrentSample(sample)
    setShowConfirmDialog(true)
  }

  const handleBulkSampleUpdate = () => {
    if (selectedSamples.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No samples selected',
        description: 'Please select samples to mark as done.',
        duration: 3000,
      })
      return
    }
    setCurrentSample(null)
    setShowConfirmDialog(true)
  }

  const getSelectedSamplesData = (): TransformedSample[] =>
    samples.filter((s) => selectedSamples.includes(s.id))

  const handleSendSample = async () => {
    const samplesToUpdate = currentSample
      ? [currentSample]
      : getSelectedSamplesData()
    if (samplesToUpdate.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No samples to update',
        description: 'Please select samples to update.',
        duration: 3000,
      })
      return
    }
    try {
      const processingUserEmail = userEmail || ''
      const updatePromises = samplesToUpdate.map((s) =>
        updateStoreSample(s.id, {
          line_status: 'recieved',
          location: 'tea_room',
          id: s.id,
          processing_user_email: processingUserEmail,
          notes: confirmNotes,
        }),
      )
      await Promise.all(updatePromises)
      setSamples((prev) =>
        prev.map((s) =>
          samplesToUpdate.find((t) => t.id === s.id)
            ? { ...s, status: 'done', notes: confirmNotes }
            : s,
        ),
      )
      if (!currentSample) setSelectedSamples([])
      const message =
        samplesToUpdate.length === 1
          ? `Sample ${samplesToUpdate[0].sample_name} marked as completed`
          : `${samplesToUpdate.length} samples marked as completed`
      addNotification({ type: 'success', message })
      toast({
        variant: 'default',
        title: 'Sample(s) updated successfully',
        description: message,
        duration: 3000,
      })
      setCurrentSample(null)
      setShowConfirmDialog(false)
      setConfirmNotes('')
      queryClient.invalidateQueries({
        queryKey: ['storeSamples', locationFilter],
      })
    } catch (error) {
      console.error('Error updating sample(s):', error)
      addNotification({
        type: 'error',
        message: 'Failed to update sample(s). Please try again.',
      })
      toast({
        variant: 'destructive',
        title: 'Error updating sample(s)',
        description: 'Failed to update the sample(s). Please try again.',
        duration: 3000,
      })
    }
  }

  const handleLocationChange = (newLocation: string) => {
    if (!canChangeLocation) return
    setLocationFilter(newLocation)
    localStorage.setItem('sampleMonitor_locationFilter', newLocation)
  }
  const handleStatusChange = (value: string) => {
    setStatusFilter(value)
    localStorage.setItem('sampleMonitor_statusFilter', value)
  }

  const toggleSampleSelection = (sampleId: number) => {
    setSelectedSamples((prev) =>
      prev.includes(sampleId)
        ? prev.filter((id) => id !== sampleId)
        : [...prev, sampleId],
    )
  }
  const selectAllVisible = () => {
    const visibleSampleIds = paginatedSamples
      .filter((s) => s.status !== 'done')
      .map((s) => s.id)
    setSelectedSamples((prev) =>
      Array.from(new Set([...prev, ...visibleSampleIds])),
    )
  }
  const deselectAll = () => setSelectedSamples([])
  const toggleSelectAll = () => {
    const visible = paginatedSamples.filter((s) => s.status !== 'done')
    const allSelected = visible.every((s) => selectedSamples.includes(s.id))
    if (allSelected)
      setSelectedSamples((prev) =>
        prev.filter((id) => !visible.some((s) => s.id === id)),
      )
    else selectAllVisible()
  }

  const selectAllInGroup = (groupName: string) => {
    const groupSamples = paginatedGroups[groupName] || []
    const groupIds = groupSamples
      .filter((s) => s.status !== 'done')
      .map((s) => s.id)
    setSelectedSamples((prev) => Array.from(new Set([...prev, ...groupIds])))
  }
  const deselectAllInGroup = (groupName: string) => {
    const groupSamples = paginatedGroups[groupName] || []
    const groupIds = groupSamples.map((s) => s.id)
    setSelectedSamples((prev) => prev.filter((id) => !groupIds.includes(id)))
  }
  const isAllGroupSelected = (groupName: string): boolean => {
    const groupSamples = (paginatedGroups[groupName] || []).filter(
      (s) => s.status !== 'done',
    )
    if (groupSamples.length === 0) return false
    return groupSamples.every((s) => selectedSamples.includes(s.id))
  }
  const isGroupPartiallySelected = (groupName: string): boolean => {
    const selectable = (paginatedGroups[groupName] || []).filter(
      (s) => s.status !== 'done',
    )
    if (selectable.length === 0) return false
    const selectedInGroup = selectable.filter((s) =>
      selectedSamples.includes(s.id),
    )
    return (
      selectedInGroup.length > 0 && selectedInGroup.length < selectable.length
    )
  }
  const toggleGroupSelection = (groupName: string) => {
    if (isAllGroupSelected(groupName)) deselectAllInGroup(groupName)
    else selectAllInGroup(groupName)
  }

  const visiblePendingSamples = filteredSamples.filter(
    (s) => s.status !== 'done',
  )
  const selectedPendingCount = visiblePendingSamples.filter((s) =>
    selectedSamples.includes(s.id),
  ).length
  const allVisibleSelected =
    visiblePendingSamples.length > 0 &&
    visiblePendingSamples.every((s) => selectedSamples.includes(s.id))

  if (isLoading) return <LoadingSpinner />
  if (error) {
    return (
      <div className="p-6">
        <p className="text-red-600">
          Failed to load samples. Please try again.
        </p>
        <Button
          className="mt-3"
          onClick={() =>
            queryClient.invalidateQueries({
              queryKey: ['storeSamples', locationFilter],
            })
          }
        >
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div className="bg-white">
      <div className="bg-[#875A7B] p-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="relative h-10 w-10">
              <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-XUWqp10SrqLFPpCq4p2mXus0hcvi8O.png"
                alt="Tea Tang Logo"
                className="object-contain"
                width={40}
                height={40}
              />
            </div>
            <h1 className="text-xl font-semibold">Sample Monitor</h1>
          </div>
          <div className="text-sm">
            Total Samples: {samples.length} | QZ Tray: {qzStatus}
            {isFetching && (
              <span className="ml-2 opacity-80">(updating...)</span>
            )}
            {newSamplesCount > 0 && (
              <span className="ml-4 rounded bg-red-500 px-2 py-1 text-xs text-white">
                {newSamplesCount} new
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="mb-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 transform text-gray-400" />
              <Input
                placeholder="Search samples..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border-[#875A7B] pl-10 focus:ring-[#875A7B]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-4 py-4">
              {/* Location */}
              <Select
                value={locationFilter}
                onValueChange={handleLocationChange}
                disabled={!canChangeLocation}
              >
                <SelectTrigger
                  className={`w-[180px] border-[#875A7B] focus:ring-[#875A7B] ${!canChangeLocation ? 'cursor-not-allowed opacity-60' : ''}`}
                >
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  {visibleLocationOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center space-x-2">
                        <span>{option.icon}</span>
                        <span>{option.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* ✅ NEW: Generate Gatepass Button */}
              <Button
                onClick={() => setShowGatepassDialog(true)}
                className="bg-[#875A7B] text-white hover:bg-[#CC00CC]"
              >
                <FileText className="mr-2 h-4 w-4" />
                Generate Gatepass
              </Button>

              {/* Status */}
              <Select value={statusFilter} onValueChange={handleStatusChange}>
                <SelectTrigger
                  className={`w-[180px] border-[#875A7B] focus:ring-[#875A7B]`}
                >
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Type */}
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[180px] border-[#875A7B] focus:ring-[#875A7B]">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  {typeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Product Location (Received) */}
              <div
                className={`flex items-center space-x-2 rounded border border-[#875A7B] px-3 py-2 ${!canChangeProductLocation && isSampleDispatch ? 'opacity-60' : ''}`}
              >
                <Checkbox
                  id="product-location-filter"
                  checked={productLocationFilter}
                  onCheckedChange={handleProductLocationFilterChange}
                  className="border-[#875A7B] text-[#875A7B]"
                  disabled={!canChangeProductLocation && isSampleDispatch}
                />
                <label
                  htmlFor="product-location-filter"
                  className={`cursor-pointer text-sm font-medium text-gray-700 ${!canChangeProductLocation && isSampleDispatch ? 'cursor-not-allowed' : ''}`}
                >
                  Received
                </label>
              </div>

              <SampleReportExport
                samples={samples}
                filteredSamples={filteredSamples}
                selectedSamples={selectedSamples}
                locationFilter={locationFilter}
                statusFilter={statusFilter}
                typeFilter={typeFilter}
              />

              {newSamplesCount > 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={clearNewSamples}
                  className="border-[#875A7B] text-[#875A7B]"
                >
                  Clear ({newSamplesCount})
                </Button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
            <span>Active filters:</span>
            {statusFilter !== 'all' && (
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                Status:{' '}
                {statusOptions.find((opt) => opt.value === statusFilter)?.label}
              </Badge>
            )}
            {typeFilter !== 'all' && (
              <Badge
                variant="secondary"
                className="bg-green-100 text-green-800"
              >
                Type:{' '}
                {typeOptions.find((opt) => opt.value === typeFilter)?.label}
              </Badge>
            )}
            {locationFilter !== 'all' && (
              <Badge
                variant="secondary"
                className="bg-purple-100 text-purple-800"
              >
                Location:{' '}
                {
                  visibleLocationOptions.find(
                    (opt) => opt.value === locationFilter,
                  )?.label
                }
              </Badge>
            )}
            {productLocationFilter && (
              <Badge
                variant="secondary"
                className="bg-orange-100 text-orange-800"
              >
                Received
              </Badge>
            )}
            {searchQuery && (
              <Badge
                variant="secondary"
                className="bg-yellow-100 text-yellow-800"
              >
                Search: &quot;{searchQuery}&quot;
              </Badge>
            )}
          </div>
        </div>

        {selectedSamples.length > 0 && (
          <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-blue-900">
                  {selectedSamples.length} sample
                  {selectedSamples.length === 1 ? '' : 's'} selected
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={deselectAll}
                  className="border-blue-300 text-blue-600"
                >
                  Clear Selection
                </Button>
              </div>
              <Button
                size="sm"
                onClick={handleBulkSampleUpdate}
                className="bg-blue-600 text-white hover:bg-blue-700"
              >
                Mark Selected as Done
              </Button>
            </div>
          </div>
        )}

        <div className="overflow-hidden rounded-lg border border-gray-300 bg-white shadow-sm">
          <SamplesTable
            isGroup={isGroup}
            setIsGroup={setIsGroup}
            paginatedGroups={paginatedGroups}
            collapsedGroups={collapsedGroups}
            toggleGroup={toggleGroup}
            selectedSamples={selectedSamples}
            toggleSampleSelection={toggleSampleSelection}
            allVisibleSelected={allVisibleSelected}
            toggleSelectAll={toggleSelectAll}
            visiblePendingSamples={visiblePendingSamples}
            sortField={sortField}
            sortDirection={sortDirection}
            handleSort={handleSort}
            handleSingleSampleUpdate={handleSingleSampleUpdate}
            handleBlendPrintClick={handleBlendPrintClick}
            getDisplayStatus={getDisplayStatus}
            getSampleTypeDisplay={getSampleTypeDisplay}
            formatUserDisplay={formatUserDisplay}
            filteredSamples={filteredSamples}
            selectAllInGroup={selectAllInGroup}
            deselectAllInGroup={deselectAllInGroup}
            isAllGroupSelected={isAllGroupSelected}
            isGroupPartiallySelected={isGroupPartiallySelected}
            toggleGroupSelection={toggleGroupSelection}
          />
        </div>

        <div className="mt-4 text-sm text-gray-700">
          <p>
            Showing all {totalSamples} samples. Groups are collapsed by default.
          </p>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent className="border-[#875A7B]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#875A7B]">
              Confirm Sample Completion
            </AlertDialogTitle>
            <AlertDialogDescription>
              {currentSample ? (
                <>
                  Are you sure you want to mark this sample as done? This action
                  will change the status from &quot;
                  {getDisplayStatus(currentSample.status)}&quot; to &quot;Done&quot;.
                </>
              ) : (
                <>
                  Are you sure you want to mark {selectedSamples.length}{' '}
                  selected sample{selectedSamples.length === 1 ? '' : 's'} as
                  done? This will change their status to &quot;Done&quot;.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="p-4">
            <label className="mb-1 block text-sm font-medium">
              Notes (optional)
            </label>
            <textarea
              className="mb-2 w-full rounded border px-2 py-1"
              value={confirmNotes}
              onChange={(e) => setConfirmNotes(e.target.value)}
              placeholder="Add any notes for this update..."
              rows={2}
            />
            {!currentSample && selectedSamples.length > 0 && (
              <div className="mt-2 text-sm text-gray-600">
                Selected samples:{' '}
                {getSelectedSamplesData()
                  .map((s) => s.sample_name)
                  .join(', ')}
              </div>
            )}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#875A7B] text-[#875A7B]">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleSendSample}
              className="bg-[#875A7B] text-white hover:bg-[#CC00CC]"
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={showStandardDetails} onOpenChange={setShowStandardDetails}>
        <DialogContent className="border-[#875A7B] sm:max-w-md">
          <DialogHeader>
            <div className="mb-4 flex items-center justify-center">
              <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-XUWqp10SrqLFPpCq4p2mXus0hcvi8O.png"
                alt="Tea Tang Logo"
                className="h-16 w-16 object-contain"
              />
            </div>
            <DialogTitle className="text-xl text-[#875A7B]">
              {standardDetails.name}
            </DialogTitle>
            <DialogDescription>Sample details</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {Object.entries(standardDetails.details).map(([key, value]) => (
              <div
                key={key}
                className="grid grid-cols-3 items-center gap-4 border-b pb-2"
              >
                <p className="text-sm font-medium text-[#875A7B]">{key}:</p>
                <p className="col-span-2 text-sm">{String(value)}</p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* ✅ NEW: Gatepass Dialog */}
      <Dialog open={showGatepassDialog} onOpenChange={setShowGatepassDialog}>
        <DialogContent className="max-w-6xl border-[#875A7B]">
          <div className="max-h-[80vh] overflow-y-auto">
            <GatepassHome />
          </div>
        </DialogContent>
      </Dialog>

      <BlendStraightLineDialog
        user={user}
        blendStraightLineId={blendStraightLineId}
        setIsGroup={setIsGroup}
        open={showPrintDialog}
        setData={setLineData}
        type={type}
        setType={setType}
        data={lineData}
        qty={qty}
        refNo={refNo}
        setRefNo={setRefNo}
        setQty={setQty}
        onOpenChange={setShowPrintDialog}
        blendNo={printSample ? printSample.blend_name : null}
        qzReadyy={qzReady}
        noOfPrint={1}
      />
    </div>
  )
}
