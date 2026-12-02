'use client'

import React, { useState } from 'react'
import { AlertCircle, Printer, FileText } from 'lucide-react'
import { Button } from '../ui/button'
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '../ui/table'
import { Checkbox } from '../ui/checkbox'
import { Badge } from '../ui/badge'
import Link from 'next/link'

// Define the type for our table data
type LabelData = {
  id: number
  date: string
  serialNumber: string
  type: 'Blend' | 'Straight Line' | 'Blend Balance'
  reference: string
  weight: number
  systemUser: 'Admin' | 'Aswer' | 'Tearoom'
  hasGatePass: boolean
  gatePassNumber?: string
  // Additional fields for gate pass
  sampleType?: string
  invoiceNo?: string
  gardenMark?: string
  grade?: string
  boxNo?: string
  storeLocation?: string
  customer?: string
  blendNo?: string
  salesQuotationNo?: string
  standard?: string
}

// Mock data with additional fields
const mockData: LabelData[] = Array.from(
  {
    length: 30,
  },
  (_, i) => ({
    id: i + 1,
    date: new Date(
      Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000,
    ).toISOString(),
    serialNumber: `${Math.floor(1 + Math.random() * 999999)}`,
    type: ['Blend', 'Straight Line', 'Blend Balance'][
      Math.floor(Math.random() * 3)
    ] as LabelData['type'],
    reference: `REF-${Math.floor(1000 + Math.random() * 9000)}`,
    weight: Math.floor(100 + Math.random() * 900),
    systemUser: ['Admin', 'Aswer', 'Tearoom'][
      Math.floor(Math.random() * 3)
    ] as LabelData['systemUser'],
    hasGatePass: Math.random() > 0.7,
    gatePassNumber:
      Math.random() > 0.7
        ? `GP-${Math.floor(1000 + Math.random() * 9000)}`
        : undefined,
    // Mock additional data
    sampleType: 'Black Tea',
    invoiceNo: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
    gardenMark: `Garden-${Math.floor(1 + Math.random() * 10)}`,
    grade: ['BOPF', 'PEKOE', 'OP', 'FBOP'][Math.floor(Math.random() * 4)],
    boxNo: `BOX-${Math.floor(100 + Math.random() * 900)}`,
    storeLocation: `Store-${Math.floor(1 + Math.random() * 5)}`,
    customer: `Customer-${Math.floor(1 + Math.random() * 10)}`,
    blendNo: `BL-${Math.floor(1000 + Math.random() * 9000)}`,
    salesQuotationNo: `SQ-${Math.floor(1000 + Math.random() * 9000)}`,
    standard: ['Premium', 'Standard', 'Economy'][Math.floor(Math.random() * 3)],
  }),
).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) // Sort by latest date first

export const PreviousPrintedLabels = () => {
  const [selectedRows, setSelectedRows] = useState<number[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [data, setData] = useState<LabelData[]>(mockData)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isPrinting, setIsPrinting] = useState(false)

  const rowsPerPage = 15
  const totalPages = Math.ceil(data.length / rowsPerPage)
  const currentData = data.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  )

  const handleSelectRow = (id: number) => {
    if (selectedRows.includes(id)) {
      setSelectedRows(selectedRows.filter((rowId) => rowId !== id))
    } else {
      setSelectedRows([...selectedRows, id])
    }
  }

  const handleSelectAll = () => {
    if (selectedRows.length === currentData.length) {
      setSelectedRows([])
    } else {
      setSelectedRows(currentData.map((row) => row.id))
    }
  }

  // Gate pass printing function
  const printGatePass = async (selectedData: LabelData[]) => {
    // Check if QZ Tray is available (similar to your existing print function)
    if (!window.qz || !window.qz.websocket.isActive()) {
      alert('QZ Tray is not connected. Please install and start QZ Tray.')
      return false
    }

    try {
      const currentDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: '2-digit',
      })

      // Generate gate pass number
      const gatePassNumber = `GP/${String(Date.now()).slice(-6)}`

      // Calculate total weight
      const totalWeight = selectedData.reduce(
        (sum, item) => sum + item.weight,
        0,
      )

      // Generate ZPL data for gate pass
      const printData = [
        '^XA',
        '^FWN',
        '^PW812', // A4 width
        '^LL1218', // A4 length
        '^CF0,24',

        // Header
        '^FO50,50^A0N,36,36^FDTea Tang (pvt) Ltd^FS',
        '^FO50,90^A0N,20,20^FD235/2 A, Avissawella Road, Orugodawatte.^FS',
        '^FO50,115^A0N,18,18^FDTEL: 2533157, 2533328, 4411245^FS',
        '^FO50,135^A0N,18,18^FDFax: 2572771^FS',

        // Horizontal line
        '^FO50,165^GB712,2,2^FS',

        // Gate Pass Title
        '^FO300,190^A0N,48,48^FDGATE PASS^FS',
        `^FO350,240^A0N,24,24^FD${gatePassNumber}^FS`,

        // Date section
        '^FO50,290^A0N,24,24^FDFrom:^FS',
        `^FO500,290^A0N,24,24^FDDate: ${currentDate}^FS`,
        '^FO50,320^A0N,24,24^FDTo:^FS',
        '^FO50,350^A0N,24,24^FDRemark:^FS',

        // Table header
        '^FO50,400^GB712,30,2^FS',
        '^FO60,410^A0N,20,20^FDNo^FS',
        '^FO120,410^A0N,20,20^FDSample Type^FS',
        '^FO280,410^A0N,20,20^FDReference^FS',
        '^FO420,410^A0N,20,20^FDSerial Number^FS',
        '^FO600,410^A0N,20,20^FDWeight^FS',
        '^FO50,430^GB712,2,2^FS',
      ]

      // Add table rows
      selectedData.forEach((item, index) => {
        const yPos = 450 + index * 30
        printData.push(
          `^FO60,${yPos}^A0N,18,18^FD${index + 1}^FS`,
          `^FO120,${yPos}^A0N,18,18^FD${item.sampleType || item.type}^FS`,
          `^FO280,${yPos}^A0N,18,18^FD${item.reference}^FS`,
          `^FO420,${yPos}^A0N,18,18^FD${formatSerialNumber(item.serialNumber)}^FS`,
          `^FO600,${yPos}^A0N,18,18^FD${item.weight}g^FS`,
        )
      })

      // Total row
      const totalYPos = 450 + selectedData.length * 30
      printData.push(
        `^FO50,${totalYPos}^GB712,2,2^FS`,
        `^FO60,${totalYPos + 10}^A0N,20,20^FDSum of Qty:^FS`,
        `^FO600,${totalYPos + 10}^A0N,20,20^FD${totalWeight}g^FS`,
      )

      // Footer
      const footerYPos = totalYPos + 80
      printData.push(
        `^FO50,${footerYPos}^A0N,18,18^FDPrepared by: _______________^FS`,
        `^FO450,${footerYPos}^A0N,18,18^FDApproved by: _______________^FS`,
        '^XZ',
      )

      // Raw text fallback
      const rawTextData = [
        'Tea Tang (pvt) Ltd',
        '235/2 A, Avissawella Road, Orugodawatte.',
        'TEL: 2533157, 2533328, 4411245',
        'Fax: 2572771',
        '═══════════════════════════════════════════════════════════',
        '',
        '                    GATE PASS',
        `                    ${gatePassNumber}`,
        '',
        `From:                                    Date: ${currentDate}`,
        'To:',
        'Remark:',
        '',
        '═══════════════════════════════════════════════════════════',
        'No  Sample Type    Reference    Serial Number    Weight',
        '═══════════════════════════════════════════════════════════',
        ...selectedData.map(
          (item, index) =>
            `${index + 1}   ${item.sampleType || item.type}    ${item.reference}    ${formatSerialNumber(item.serialNumber)}    ${item.weight}g`,
        ),
        '═══════════════════════════════════════════════════════════',
        `Sum of Qty:                                      ${totalWeight}g`,
        '',
        '',
        'Prepared by: _______________    Approved by: _______________',
      ]

      // Print configuration
      const config = window.qz.configs.create('GATE_PASS_PRINTER') // Use your specific printer name

      try {
        // Try ZPL print first
        await window.qz.print(config, printData)
        return gatePassNumber
      } catch (zplError) {
        console.warn('ZPL printing failed, trying raw text fallback:', zplError)
        try {
          await window.qz.print(config, [
            {
              type: 'raw',
              format: 'plain',
              data: rawTextData.join('\n'),
            },
          ])
          return gatePassNumber
        } catch (rawError) {
          console.error('Raw text printing also failed:', rawError)
          throw rawError
        }
      }
    } catch (error) {
      console.error('Gate pass print error:', error)
      throw error
    }
  }

  const handleGenerateGatePass = async () => {
    if (selectedRows.length === 0) {
      alert('Please select at least one row')
      return
    }

    const selectedData = data.filter((row) => selectedRows.includes(row.id))
    const alreadyHasGatePass = selectedData.some((row) => row.hasGatePass)

    if (alreadyHasGatePass) {
      alert('One or more selected rows already have a gate pass generated')
      return
    }

    setIsGenerating(true)

    try {
      const gatePassNumber = await printGatePass(selectedData)

      // Update data with gate pass information
      const updatedData = data
        .map((row: any) =>
          selectedRows.includes(row.id)
            ? {
                ...row,
                hasGatePass: true,
                gatePassNumber: gatePassNumber,
              }
            : row,
        )
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) // Maintain sort order

      setData(updatedData)
      setSelectedRows([])
      alert(`Gate pass ${gatePassNumber} generated and printed successfully!`)
    } catch (error) {
      alert('Failed to generate gate pass: ')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleReprintGatePass = async () => {
    if (selectedRows.length === 0) {
      alert('Please select at least one row')
      return
    }

    const selectedData = data.filter((row) => selectedRows.includes(row.id))
    const missingGatePass = selectedData.some((row) => !row.hasGatePass)

    if (missingGatePass) {
      alert("One or more selected rows don't have a gate pass to reprint")
      return
    }

    setIsPrinting(true)

    try {
      await printGatePass(selectedData)
      alert('Gate pass reprinted successfully!')
    } catch (error) {
      alert('Failed to reprint gate pass: ')
    } finally {
      setIsPrinting(false)
    }
  }

  const handleReprintLabel = async () => {
    if (selectedRows.length === 0) {
      alert('Please select at least one row')
      return
    }

    const selectedData = data.filter((row) => selectedRows.includes(row.id))
    setIsPrinting(true)

    try {
      // Use your existing handlePrint function logic here
      for (const item of selectedData) {
        // You would call your existing handlePrint function here
        // await handlePrint(item.serialNumber, item)
        console.log('Reprinting label for:', item.serialNumber)
      }
      alert('Labels reprinted successfully!')
    } catch (error) {
      alert('Failed to reprint labels: ')
    } finally {
      setIsPrinting(false)
    }
  }

  // Format date helper
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  // Format serial number with prefix LBL- and zero pad 6 digits
  const formatSerialNumber = (sn: string) => {
    const num = sn.replace(/\D/g, '')
    return 'LBL-' + num.padStart(6, '0')
  }

  return (
    <div className="mx-auto w-full px-0 ps-0">
      <div className="mb-0 rounded-none bg-[#875A7B] px-4 py-3">
        <Link href={'/stickers'}>
          <Button>← Back</Button>
        </Link>
        <h2 className="mt-2 text-2xl font-bold text-white">
          Previous Printed Labels
        </h2>
      </div>
      <div className="px-8">
        <div className="mb-6 mt-6 flex flex-wrap gap-2 ">
          <Button
            onClick={handleGenerateGatePass}
            disabled={isGenerating || isPrinting}
          >
            <FileText className="mr-2 h-4 w-4" />
            {isGenerating ? 'Generating...' : 'Generate GatePass'}
          </Button>
          <Button
            variant="outline"
            onClick={handleReprintGatePass}
            disabled={isGenerating || isPrinting}
          >
            <Printer className="mr-2 h-4 w-4" />
            {isPrinting ? 'Printing...' : 'Reprint GatePass'}
          </Button>
          <Button
            variant="outline"
            onClick={handleReprintLabel}
            disabled={isGenerating || isPrinting}
          >
            <Printer className="mr-2 h-4 w-4" />
            {isPrinting ? 'Printing...' : 'Reprint Label'}
          </Button>
        </div>
        <div className="overflow-hidden rounded-md border-2 border-primary bg-white px-5 shadow-sm">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="h-16">
                  <TableHead className=" w-[50px] ">
                    <Checkbox
                      checked={
                        selectedRows.length === currentData.length &&
                        currentData.length > 0
                      }
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Serial Number</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Weight (G)</TableHead>
                  <TableHead>System User</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentData.map((row) => (
                  <TableRow
                    key={row.id}
                    className={`h-14 py-4 ${
                      selectedRows.includes(row.id) ? 'bg-purple-50' : ''
                    }`}
                  >
                    <TableCell>
                      <Checkbox
                        checked={selectedRows.includes(row.id)}
                        onCheckedChange={() => handleSelectRow(row.id)}
                      />
                    </TableCell>
                    <TableCell>{formatDate(row.date)}</TableCell>
                    <TableCell className="font-medium">
                      {formatSerialNumber(row.serialNumber)}
                    </TableCell>
                    <TableCell>{row.type}</TableCell>
                    <TableCell>{row.reference}</TableCell>
                    <TableCell>{row.weight}</TableCell>
                    <TableCell>{row.systemUser}</TableCell>
                    <TableCell>
                      {row.hasGatePass ? (
                        <Badge variant="default">
                          Generated - {row.gatePassNumber || 'GP-001'}
                        </Badge>
                      ) : (
                        <span className="italic text-gray-400">
                          Not Generated
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {/* Pagination */}
          <div className="flex items-center justify-between border-t px-4 py-3">
            <div className="text-sm text-gray-700">
              Showing{' '}
              <span className="font-medium">
                {(currentPage - 1) * rowsPerPage + 1}
              </span>{' '}
              to{' '}
              <span className="font-medium">
                {Math.min(currentPage * rowsPerPage, data.length)}
              </span>{' '}
              of <span className="font-medium">{data.length}</span> results
            </div>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                &larr;
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                ),
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
              >
                &rarr;
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
