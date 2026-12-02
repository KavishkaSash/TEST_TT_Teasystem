// components/SampleTracking/SampleReportExport.tsx
'use client'
import React, { useState } from 'react'
import { format, startOfDay, subDays, startOfMonth } from 'date-fns'
import { Download, Calendar, BarChart3, FileText, CalendarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Calendar as CalendarComponent } from '@/components/ui/calendar'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { cn } from '@/utils/tailwind'
import { useSampleApiMethods } from '@/hooks/useSampleApiMethods'

// TypeScript declaration for autoTable
declare module 'jspdf' {
    interface jsPDF {
        autoTable: (options: any) => jsPDF
    }
}

interface TransformedSample {
    header_name: string
    garden_mark: any
    invoice_number: any
    processing_time: any
    id: number
    request_name: string
    sample_name: string
    description: string
    quantity: number
    line_status: string
    creation_date: string
    updated_date: string
    product_display_name: string
    sample_type: string
    requesting_user_email: string
    notes: string
    location?: string
    
}

interface DateRange {
    from: Date | undefined
    to: Date | undefined
}

interface SampleReportExportProps {
    samples: TransformedSample[]
    filteredSamples: TransformedSample[] // kept in props but unused after simplification
    selectedSamples: number[]
    locationFilter: string // kept for compatibility but not used in filtering
    statusFilter: string // kept for compatibility but not used in filtering
    typeFilter: string // kept for compatibility but not used in filtering
}

export default function SampleReportExport({
    samples, // eslint-disable-line @typescript-eslint/no-unused-vars
    filteredSamples, // eslint-disable-line @typescript-eslint/no-unused-vars
    selectedSamples, // eslint-disable-line @typescript-eslint/no-unused-vars
    locationFilter, // eslint-disable-line @typescript-eslint/no-unused-vars
    statusFilter, // eslint-disable-line @typescript-eslint/no-unused-vars
    typeFilter, // eslint-disable-line @typescript-eslint/no-unused-vars
}: SampleReportExportProps) {
    const { getStoreSamples } = useSampleApiMethods()
    const [open, setOpen] = useState(false)
    const [isExporting, setIsExporting] = useState(false)
    const [isLoadingSamples, setIsLoadingSamples] = useState(false)
    const [allSamples, setAllSamples] = useState<TransformedSample[]>([])
    const [dateRange, setDateRange] = useState<DateRange>({
        from: startOfMonth(new Date()),
        to: new Date()
    })
    const [exportStatusFilter, setExportStatusFilter] = useState<string>('all')

    // Transform store samples to match the expected format
    const transformStoreSamples = (storeSamples: any): TransformedSample[] => {
        if (!Array.isArray(storeSamples)) return []
        return storeSamples.map((sample: any) => {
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
                request_name: sample.request_id_name,
                sample_name: sample.name,
                description: sample.description,
                quantity: sample.quantity,
                line_status: sample.line_status,
                creation_date: formatDateSL(sample.creation_date),
                updated_date: formatDateSL(sample.updated_date),
                garden_mark: sample.garden_mark,
                invoice_number: sample.invoice_number,
                sample_type: sample.sample_type,
                product_display_name: sample.product_display_name || 'N/A',
                notes: sample.notes || 'N/A',
                requesting_user_email: sample.requesting_user_email || 'N/A',
                processing_time: sample.time_difference || 'N/A',
                location: sample.location || 'N/A',
            }
        })
    }

    // Fetch ALL samples from API (bulk data) regardless of table filters
    const fetchAllSamples = async (): Promise<TransformedSample[]> => {
        try {
            // Fetch from all locations to get complete dataset
            const [o2Response, teaRoomResponse] = await Promise.all([
                getStoreSamples('o2'),
                getStoreSamples('tea_room')
            ])

            const o2Data = transformStoreSamples(o2Response?.data || [])
            const teaRoomData = transformStoreSamples(teaRoomResponse?.data || [])

            // Combine all samples and remove duplicates by ID
            const allSamplesMap = new Map<number, TransformedSample>()
            const combinedSamples = [...o2Data, ...teaRoomData]

            combinedSamples.forEach(sample => {
                allSamplesMap.set(sample.id, sample)
            })

            return Array.from(allSamplesMap.values())
        } catch (error) {
            console.error('Error fetching all samples:', error)
            return []
        }
    }

    const getExportData = (): TransformedSample[] => {
        // Use allSamples (bulk data from API) not the filtered table data
        return allSamples.filter(sample => {
            try {
                // Date filtering using updated_date instead of creation_date
                const sampleDate = new Date(sample.updated_date)
                if (isNaN(sampleDate.getTime())) return true

                // If no date range is set, include all
                if (!dateRange.from && !dateRange.to) return true

                // Check if sample date is within the selected range
                if (dateRange.from && sampleDate < startOfDay(dateRange.from)) return false
                if (dateRange.to && sampleDate > startOfDay(new Date(dateRange.to.getTime() + 24 * 60 * 60 * 1000))) return false

                // Status filtering
                if (exportStatusFilter !== 'all') {
                    const sampleStatus = (sample.line_status || '').toLowerCase()

                    if (exportStatusFilter === 'dispatched') {
                        // Dispatched includes both 'recieved' and 'done' statuses
                        return sampleStatus === 'done' || sampleStatus === 'recieved'
                    } else if (exportStatusFilter === 'requested') {
                        return sampleStatus === 'requested'
                    } else if (exportStatusFilter === 'sent') {
                        return sampleStatus === 'sent'
                    } else if (exportStatusFilter === 'recieved') {
                        return sampleStatus === 'recieved'
                    } else if (exportStatusFilter === 'done') {
                        return sampleStatus === 'done'
                    }
                }

                return true
            } catch {
                return true
            }
        })
    }

    const generateProfessionalPDF = async (data: TransformedSample[]) => {
        try {
            const jsPDF = (await import('jspdf')).jsPDF
            await import('jspdf-autotable')

            const doc = new jsPDF('l', 'mm', 'a4')
            const pageWidth = doc.internal.pageSize.width
            const pageHeight = doc.internal.pageSize.height

            // Header
            doc.setFont('helvetica', 'bold')
            doc.setFontSize(22)
            doc.text('TEA TANG', pageWidth / 2, 20, { align: 'center' })

            doc.setFont('helvetica', 'normal')
            doc.setFontSize(10)
            doc.text('Sample Monitoring Report', pageWidth / 2, 27, { align: 'center' })

            doc.setLineWidth(0.5)
            doc.line(25, 32, pageWidth - 25, 32)

            // Info line
            let y = 40
            const dateRangeText = dateRange.from && dateRange.to
                ? `${format(dateRange.from, 'dd/MM/yyyy')} - ${format(dateRange.to, 'dd/MM/yyyy')}`
                : dateRange.from
                    ? `From ${format(dateRange.from, 'dd/MM/yyyy')}`
                    : dateRange.to
                        ? `Until ${format(dateRange.to, 'dd/MM/yyyy')}`
                        : 'All Dates'

            doc.setFont('helvetica', 'bold')
            doc.setFontSize(9)
            doc.text('REPORT DETAILS', 20, y)

            y += 5
            doc.setFont('helvetica', 'normal')
            doc.setFontSize(8)
            const statusText = exportStatusFilter === 'all' ? 'ALL' :
                exportStatusFilter === 'dispatched' ? 'DISPATCHED (Received + Done)' :
                    exportStatusFilter === 'recieved' ? 'RECEIVED' :
                        exportStatusFilter.toUpperCase()
            const infoText =
                `Generated: ${format(new Date(), 'dd/MM/yyyy HH:mm')} | ` +
                `Location: ALL | ` +
                `Status: ${statusText} | ` +
                `Type: ALL | ` +
                `Date Range: ${dateRangeText} | ` +
                `Records: ${data.length}`
            doc.text(infoText, 20, y)

            // Group
            const grouped = data.reduce((acc: Record<string, TransformedSample[]>, s) => {
                const k = s.header_name || 'Unknown'
                if (!acc[k]) acc[k] = []
                acc[k].push(s)
                return acc
            }, {})

            // Summary
            y += 12
            // Get status breakdown
            const statusCounts = data.reduce((acc: Record<string, number>, s) => {
                const status = s.line_status || 'unknown'
                acc[status] = (acc[status] || 0) + 1
                return acc
            }, {})

            const stats = [
                { label: 'Total Records', value: data.length },
                { label: 'Request Headers', value: Object.keys(grouped).length },
                ...Object.entries(statusCounts).map(([status, count]) => ({
                    label: status.charAt(0).toUpperCase() + status.slice(1),
                    value: count
                })),
                { label: `Weight: ${data.reduce((sum, s) => sum + (s.quantity || 0), 0).toFixed(0)}g`, value: '' },
            ]
            doc.setFont('helvetica', 'bold')
            doc.setFontSize(8)
            doc.text(`SUMMARY: ${stats.map(s => s.label + (s.value !== '' ? `: ${s.value}` : '')).join(' | ')}`, 20, y)

            // Table
            y += 10
            const headers = [
                'Request ID',
                'Lot Description',
                'Product',
                'Garden Mark',
                'Invoice #',
                'Processing Time',
                'Qty',
                'Status',
                'Location',
                'Type',
                'Requester',
                'Creation Date',
            ]

            const tableBody: any[] = []
            const sortedGroups = Object.keys(grouped).sort()

            sortedGroups.forEach(headerName => {
                const rows = grouped[headerName]
                tableBody.push([
                    {
                        content: `${headerName} (${rows.length} items)`,
                        colSpan: 12,
                        styles: {
                            fillColor: [248, 249, 250],
                            textColor: [33, 37, 41],
                            fontStyle: 'bold',
                            fontSize: 8,
                            cellPadding: 3,
                            halign: 'left',
                        },
                    },
                ])

                rows.forEach(sample => {
                    const sampleLocation = sample.location || 'UNKNOWN'
                    const statusDisplay = (sample.line_status || 'UNKNOWN').toUpperCase()

                    tableBody.push([
                        headerName,
                        sample.description || '-',
                        sample.product_display_name?.substring(0, 20) || '-',
                        sample.garden_mark?.substring(0, 15) || '-',
                        sample.invoice_number || '-',
                        sample.processing_time || '-',
                        (sample.quantity ?? 0).toFixed(0),
                        statusDisplay,
                        sampleLocation.toUpperCase(),
                        sample.sample_type?.substring(0, 6).toUpperCase() || '-',
                        sample.requesting_user_email?.split('@')[0]?.substring(0, 10) || '-',
                        sample.creation_date || '-',
                    ])
                })
            })

                ; (doc as any).autoTable({
                    head: [headers],
                    body: tableBody,
                    startY: y,
                    theme: 'plain',
                    tableWidth: 'auto',
                    margin: { left: 15, right: 15 },
                    headStyles: {
                        fillColor: [245, 245, 245],
                        textColor: [0, 0, 0],
                        fontSize: 8,
                        fontStyle: 'bold',
                        halign: 'center',
                        valign: 'middle',
                        cellPadding: 3,
                    },
                    bodyStyles: {
                        fontSize: 7,
                        textColor: [60, 60, 60],
                        valign: 'middle',
                        cellPadding: 2,
                        fillColor: [255, 255, 255],
                    },
                    alternateRowStyles: {
                        fillColor: [252, 252, 252],
                    },
                    styles: {
                        overflow: 'linebreak',
                        cellWidth: 'wrap',
                        lineWidth: 0,
                        fontSize: 7,
                        halign: 'left',
                    },
                    columnStyles: {
                        0: { minCellWidth: 20 },
                        1: { minCellWidth: 18 },
                        2: { minCellWidth: 25 },
                        3: { minCellWidth: 20 },
                        4: { minCellWidth: 12, halign: 'center' },
                        5: { minCellWidth: 15, halign: 'center' },
                        6: { minCellWidth: 10, halign: 'right' },
                        7: { minCellWidth: 18, halign: 'center' },
                        8: { minCellWidth: 12, halign: 'center' },
                        9: { minCellWidth: 10, halign: 'center' },
                        10: { minCellWidth: 15 },
                        11: { minCellWidth: 20, halign: 'center' },
                    },
                    showHead: 'everyPage',
                    pageBreak: 'auto',
                    didParseCell: (d: any) => {
                        if (d.cell.width > 40) d.cell.styles.cellWidth = 40
                    },
                })

            // Footer
            const pageCount = doc.getNumberOfPages()
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i)
                doc.setLineWidth(0.2)
                doc.line(15, pageHeight - 15, pageWidth - 15, pageHeight - 15)
                doc.setFont('helvetica', 'normal')
                doc.setFontSize(6)
                doc.text('Tea Tang Sample Report', 15, pageHeight - 10)
                doc.text(format(new Date(), 'dd/MM/yyyy'), pageWidth / 2, pageHeight - 10, { align: 'center' })
                doc.text(`${i}/${pageCount}`, pageWidth - 15, pageHeight - 10, { align: 'right' })
            }

            doc.save(`TeaTang_Report_${format(new Date(), 'yyyyMMdd_HHmm')}.pdf`)
        } catch (e) {
            console.error('PDF generation failed:', e)
            alert('Failed to generate PDF. Please try again.')
        }
    }

    // Handle opening dialog and fetch all samples
    const handleOpenDialog = async () => {
        setOpen(true)
        setIsLoadingSamples(true)
        try {
            // Fetch all samples when dialog opens
            const bulkSamples = await fetchAllSamples()
            setAllSamples(bulkSamples)
        } catch (error) {
            console.error('Error loading samples:', error)
        } finally {
            setIsLoadingSamples(false)
        }
    }

    const handleExport = async () => {
        setIsExporting(true)
        try {
            // If allSamples is empty, fetch them now
            if (allSamples.length === 0) {
                const bulkSamples = await fetchAllSamples()
                setAllSamples(bulkSamples)
            }

            const data = getExportData()
            if (!data.length) {
                alert('No data to export for the selected date range')
                return
            }
            await generateProfessionalPDF(data)
            setOpen(false)
        } catch (e) {
            console.error('Export failed:', e)
            alert('Export failed. Please try again.')
        } finally {
            setIsExporting(false)
        }
    }

    const selectedRangeLabel = dateRange.from && dateRange.to
        ? `${format(dateRange.from, 'MMM dd, yyyy')} - ${format(dateRange.to, 'MMM dd, yyyy')}`
        : dateRange.from
            ? `From ${format(dateRange.from, 'MMM dd, yyyy')}`
            : dateRange.to
                ? `Until ${format(dateRange.to, 'MMM dd, yyyy')}`
                : 'All Dates'

    const exportData = getExportData()

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                onClick={handleOpenDialog}
                className="border-[#875A7B] text-[#875A7B] hover:bg-[#875A7B] hover:text-white transition-colors"
            >
                <Download className="h-4 w-4 mr-2" />
                Export Report
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-[#875A7B] flex items-center">
                            <BarChart3 className="h-5 w-5 mr-2" />
                            Export Report
                        </DialogTitle>
                        <DialogDescription>
                            Generate a professional sample report (PDF) grouped by request header.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-5 py-4">
                        {/* Date Range Calendar */}
                        <div className="space-y-2">
                            <Label className="text-sm font-medium flex items-center">
                                <Calendar className="h-4 w-4 mr-1" />
                                Date Range
                            </Label>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <Label className="text-xs text-gray-500">From</Label>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className={cn(
                                                    "w-full justify-start text-left font-normal h-9",
                                                    !dateRange.from && "text-muted-foreground"
                                                )}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {dateRange.from ? format(dateRange.from, "MMM dd, yyyy") : "Pick a date"}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <CalendarComponent
                                                mode="single"
                                                selected={dateRange.from}
                                                onSelect={(date) => setDateRange(prev => ({ ...prev, from: date }))}
                                                disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                                                initialFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                </div>
                                <div>
                                    <Label className="text-xs text-gray-500">To</Label>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className={cn(
                                                    "w-full justify-start text-left font-normal h-9",
                                                    !dateRange.to && "text-muted-foreground"
                                                )}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {dateRange.to ? format(dateRange.to, "MMM dd, yyyy") : "Pick a date"}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <CalendarComponent
                                                mode="single"
                                                selected={dateRange.to}
                                                onSelect={(date) => setDateRange(prev => ({ ...prev, to: date }))}
                                                disabled={(date) =>
                                                    date > new Date() ||
                                                    date < new Date("1900-01-01") ||
                                                    (dateRange.from ? date < dateRange.from : false)
                                                }
                                                initialFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </div>
                            {/* Quick date range buttons */}
                            <div className="flex gap-1 mt-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-xs h-7"
                                    onClick={() => setDateRange({ from: startOfDay(new Date()), to: new Date() })}
                                >
                                    Today
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-xs h-7"
                                    onClick={() => setDateRange({ from: subDays(startOfDay(new Date()), 7), to: new Date() })}
                                >
                                    Last 7 Days
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-xs h-7"
                                    onClick={() => setDateRange({ from: startOfMonth(new Date()), to: new Date() })}
                                >
                                    This Month
                                </Button>
                            </div>
                        </div>

                        {/* Status Filter */}
                        <div className="space-y-2">
                            <Label className="text-sm font-medium flex items-center">
                                <BarChart3 className="h-4 w-4 mr-1" />
                                Status Filter
                            </Label>
                            <Select value={exportStatusFilter} onValueChange={setExportStatusFilter}>
                                <SelectTrigger className="w-full h-9">
                                    <SelectValue placeholder="Select status filter" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="requested">Requested</SelectItem>
                                    <SelectItem value="sent">Sent</SelectItem>
                                    <SelectItem value="recieved">Received</SelectItem>
                                    <SelectItem value="done">Done</SelectItem>
                                    <SelectItem value="dispatched">
                                        <div className="flex flex-col">
                                            <span className="font-medium">Dispatched</span>
                                            <span className="text-xs text-gray-500">Received + Done</span>
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <Separator />

                        {/* Preview */}
                        <div className="bg-gray-50 rounded p-3">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium">Preview</span>
                                <Badge variant="secondary" className="bg-gray-600 text-white">
                                    {isLoadingSamples ? 'Loading...' : `${exportData.length} records`}
                                </Badge>
                            </div>
                            <div className="text-xs text-gray-600">
                                {selectedRangeLabel} • PDF • Status: {exportStatusFilter === 'all' ? 'All' :
                                    exportStatusFilter === 'dispatched' ? 'Dispatched (Received + Done)' :
                                        exportStatusFilter === 'recieved' ? 'Received' :
                                            exportStatusFilter.charAt(0).toUpperCase() + exportStatusFilter.slice(1)} • All samples (bulk data from API)
                                {isLoadingSamples && ' - Loading samples...'}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end space-x-2">
                        <Button variant="outline" onClick={() => setOpen(false)} className="h-9">
                            Cancel
                        </Button>
                        <Button
                            onClick={handleExport}
                            disabled={isExporting || exportData.length === 0}
                            className="bg-[#875A7B] hover:bg-[#6B4C65] text-white h-9 min-w-[120px]"
                        >
                            {isExporting ? (
                                <div className="flex items-center">
                                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                                    Exporting...
                                </div>
                            ) : (
                                <>
                                    <FileText className="h-4 w-4 mr-2" />
                                    Export PDF ({exportData.length})
                                </>
                            )}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    )
}