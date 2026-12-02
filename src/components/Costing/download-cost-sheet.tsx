'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Loader2, FileText, Check } from 'lucide-react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { useToast } from '@/hooks/use-toast'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

// types/cost-sheet.ts
export interface CostSheetHeaderData {
  salesContract?: string;
  type?: string;
  exchRateBuying?: number;
  exchRateFreight?: string;
  casesPerFcl?: any;
  quantityPerCase?: string;
  qtyPerFclUnpalletised?: any;
  creditPeriod?: string;
  id?: number;
  name?: string;
  sheet_id?: number;
  date?: string;
  description?: string;
  product_id?: boolean | null;
  product_name?: string | null;
  cost_line_ids?: any[];
  material_line_ids?: any[];
  total_cost?: number;
  total_other_cost?: number;
  final_cost?: number;
  sale_line_id?: boolean | null;
  sale_order_line_name?: string | null;
  client: string;  // Required field
  trader?: string;
  sales_contract_number?: string;
  amount?: number;
  currency?: string;
  credit_period?: number;
  exch_rate_buying?: number;
  exch_rate_freight?: number;
  second_exch_rate?: number;
  port?: string;
  cases_per_fcl?: number;
  pallet_per_fcl?: number;
  quantity_per_case?: number;
  total_quantity_per_fcl?: number;
  qty_per_pallet?: number;
  qty_per_fcl_unpalletised?: number;
  std?: string;
  remark?: string;
  is_template?: boolean;
  status?: string;
}

export interface CostItem {
  perKgPrice: string
  totalPrice: any
  id: number;
  name: string;
  uom: string;
  currency: string;
  price: number;
  cost_per_kg: number;
  total_cost: number;
  description?: string;
  product_id?: number | null;
  product_name?: string | null;
}
interface DownloadCostSheetProps {
  costSheet: CostSheetHeaderData
  teaItems: CostItem[]
  factoryItems: CostItem[]
  pmItems: CostItem[]
  shippingItems: CostItem[]
  financeItems: CostItem[]
  totalCost: number
}

export function DownloadCostSheet({

  costSheet,
  teaItems,
  factoryItems,
  pmItems,
  shippingItems,
  financeItems,
  totalCost,
}: DownloadCostSheetProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [logoLoaded, setLogoLoaded] = useState(false)
  const [logoImage, setLogoImage] = useState<string | null>(null)
  const [downloadComplete, setDownloadComplete] = useState(false)
  const { toast } = useToast()

  // Load the logo image
  useEffect(() => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      // Convert the image to a data URL
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(img, 0, 0)
        setLogoImage(canvas.toDataURL('image/png'))
        setLogoLoaded(true)
      }
    }
    img.onerror = (err) => {
      console.error('Error loading logo:', err)
      setLogoLoaded(true) // Continue without logo
    }
    img.src =
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRW6ioaEiX1dd7w5Js79VazfBuY_IJx3EcSdw&s'
  }, [])

  // Reset download complete status after 3 seconds
  useEffect(() => {
    if (downloadComplete) {
      const timer = setTimeout(() => {
        setDownloadComplete(false)
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [downloadComplete])

  // Calculate section totals
  const calculateSectionTotal = (items: CostItem[]) => {
    return items.reduce(
      (sum, item) => sum + Number.parseFloat(item.perKgPrice || '0'),
      0,
    )
  }

  const teaTotal = calculateSectionTotal(teaItems)
  const factoryTotal = calculateSectionTotal(factoryItems)
  const pmTotal = calculateSectionTotal(pmItems)
  const shippingTotal = calculateSectionTotal(shippingItems)
  const financeTotal = calculateSectionTotal(financeItems)

  // Format currency
  const formatCurrency = (value: number) => {
    return value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  }

  // Add watermark to PDF
  //   const addWatermark = (doc: jsPDF) => {
  //     const totalPages = doc.getNumberOfPages()

  //     for (let i = 1; i <= totalPages; i++) {
  //       doc.setPage(i)
  //       doc.setFontSize(60)
  //       doc.setTextColor(230, 230, 230) // Light gray
  //       doc.setFont('helvetica', 'italic')
  //       doc.text('TEA TANG', 105, 150, {
  //         align: 'center',
  //         angle: 45,
  //       })
  //     }
  //   }

  // Add page numbers
  const addPageNumbers = (doc: jsPDF) => {
    const totalPages = doc.getNumberOfPages()

    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i)
      doc.setFontSize(10)
      doc.setTextColor(100, 100, 100)
      doc.text(`Page ${i} of ${totalPages}`, 195, 285, { align: 'right' })
    }
  }

  // Create a pie chart for cost distribution
  // const createCostDistributionChart = (doc: jsPDF, y: number) => {
  //   const sections = [
  //     { name: 'Tea', value: teaTotal, color: [135, 90, 123] },
  //     { name: 'Factory', value: factoryTotal, color: [90, 135, 123] },
  //     { name: 'PM', value: pmTotal, color: [123, 90, 135] },
  //     { name: 'Shipping', value: shippingTotal, color: [123, 135, 90] },
  //     { name: 'Finance', value: financeTotal, color: [90, 123, 135] },
  //   ]

  //   const total = sections.reduce((sum, section) => sum + section.value, 0)
  //   const centerX = 105
  //   const centerY = y + 60
  //   const radius = 40

  //   let startAngle = 0

  //   // Draw pie chart
  //   sections.forEach((section) => {
  //     const portion = section.value / total
  //     const endAngle = startAngle + portion * 2 * Math.PI

  //     doc.setFillColor(section.color[0], section.color[1], section.color[2])

  //     // Draw pie slice
  //     doc.ellipse(centerX, centerY, radius, radius, 'F')

  //     // Calculate arc points
  //     const x1 = centerX + radius * Math.cos(startAngle)
  //     const y1 = centerY + radius * Math.sin(startAngle)
  //     const x2 = centerX + radius * Math.cos(endAngle)
  //     const y2 = centerY + radius * Math.sin(endAngle)

  //     // Draw slice
  //     doc.triangle(centerX, centerY, x1, y1, x2, y2, 'F')

  //     startAngle = endAngle
  //   })

  //   // Draw legend
  //   let legendY = y + 20
  //   sections.forEach((section) => {
  //     doc.setFillColor(section.color[0], section.color[1], section.color[2])
  //     doc.rect(160, legendY, 10, 10, 'F')
  //     doc.setTextColor(0, 0, 0)
  //     doc.setFontSize(10)
  //     doc.text(
  //       `${section.name}: $${formatCurrency(section.value)}`,
  //       175,
  //       legendY + 7,
  //     )
  //     legendY += 15
  //   })

  //   return centerY + radius + 20 // Return the Y position after the chart
  // }

  const generatePDF = async () => {
    setIsGenerating(true)
    toast({
      title: 'Generating PDF',
      description: 'Please wait while we generate your cost sheet document...',
    })

    try {
      // Create a new PDF document
      const doc = new jsPDF()

      // Define colors
      const primaryColor: [number, number, number] = [0, 0, 0] // #000000
      const secondaryColor: [number, number, number] = [90, 135, 123] // #5A877B
      const accentColor: [number, number, number] = [200, 160, 180] // #C8A0B4

      // Add Tea Tang header with logo (only on first page)
      if (logoImage) {
        doc.addImage(logoImage, 'PNG', 14, 15, 40, 40)
      } else {
        // Fallback if logo doesn't load
        doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2])
        doc.rect(14, 15, 40, 40, 'F')
        doc.setTextColor(255, 255, 255)
        doc.setFontSize(12)
        doc.text('TEA TANG', 34, 35, { align: 'center' })
        doc.setTextColor(0, 0, 0)
      }

      // Add company name and details
      doc.setFontSize(22)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.text('TEA TANG (PVT) LTD', 105, 25, { align: 'center' })

      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(80, 80, 80)
      doc.text('235/4 OLD AVISSAWELLA ROAD,', 105, 35, { align: 'center' })
      doc.text('ORUGODAWATTE COLOMBO SRI LANKA', 105, 40, { align: 'center' })
      doc.text('TEL: +94114607500', 105, 45, { align: 'center' })

      // Add "CO REG NO PV69" under the logo
      doc.setFontSize(8)
      doc.text('CO REG NO PV69', 34, 60, { align: 'center' })

      // Add "COST SHEET" as document title with decorative elements
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.rect(70, 50, 70, 15, 'F')
      doc.setFontSize(16)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(255, 255, 255)
      doc.text('COST SHEET', 105, 60, { align: 'center' })

      // Add horizontal line
      doc.setDrawColor(accentColor[0], accentColor[1], accentColor[2])
      doc.setLineWidth(0.5)
      doc.line(14, 70, 196, 70)

      // Add document reference number and date
      doc.setFontSize(9)
      doc.setFont('helvetica', 'italic')
      doc.setTextColor(100, 100, 100)
      doc.text(
        `Ref: CS-${costSheet.salesContract || costSheet.std || new Date().getTime()}`,
        14,
        78,
      )
      doc.text(`Generated: ${new Date().toLocaleString()}`, 196, 78, {
        align: 'right',
      })

      // Add all header data fields in a structured format
      doc.setFontSize(11)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 0, 0)

      // Create a styled header box
      doc.setFillColor(245, 245, 250)
      doc.roundedRect(14, 85, 182, 65, 3, 3, 'F')
      doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.setLineWidth(0.2)
      doc.roundedRect(14, 85, 182, 65, 3, 3, 'S')

      // Left column
      let yPos = 95
      const leftX = 20
      const rightX = 110

      // Add section title
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.text('CLIENT INFORMATION', leftX, yPos - 5)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 0, 0)

      // Left column fields
      yPos += 2
      doc.setFontSize(10)
      doc.text('Client:', leftX, yPos)
      doc.setFont('helvetica', 'bold')
      doc.text('Client_ABC', leftX + 30, yPos)
      doc.setFont('helvetica', 'normal')

      yPos += 7
      doc.text('Description:', leftX, yPos)
      doc.setFont('helvetica', 'bold')
      doc.text('Standerd XYZ', leftX + 30, yPos)
      doc.setFont('helvetica', 'normal')

      yPos += 7
      doc.text('Type:', leftX, yPos)
      doc.text(costSheet.type || '', leftX + 30, yPos)

      yPos += 7
      doc.text('Date:', leftX, yPos)
      doc.text(
        costSheet.date ? new Date(costSheet.date).toLocaleDateString() : '',
        leftX + 30,
        yPos,
      )

      yPos += 7
      doc.text('Trader:', leftX, yPos)
      doc.text(costSheet.trader || '', leftX + 30, yPos)

      yPos += 7
      doc.text('Amount:', leftX, yPos)
      doc.text(`${costSheet.amount || ''} kg`, leftX + 30, yPos)

      yPos += 7
      doc.text('Port:', leftX, yPos)
      doc.text(costSheet.port || '', leftX + 30, yPos)

      yPos += 7
      doc.text('STD:', leftX, yPos)
      doc.text(costSheet.std || '', leftX + 30, yPos)

      // Right column
      yPos = 95

      // Add section title
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.text('SHIPPING & FINANCIAL DETAILS', rightX, yPos - 5)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 0, 0)

      // Right column fields\
      yPos += 2
      doc.setFontSize(10)
      doc.text('Currency:', rightX, yPos)
      doc.text(costSheet.currency || '', rightX + 50, yPos)

      yPos += 7
      doc.text('Exchange Rate (Buying):', rightX, yPos)
      doc.text(String(costSheet.exchRateBuying || 0), rightX + 50, yPos)

      yPos += 7
      doc.text('Exchange Rate (Freight):', rightX, yPos)
      doc.text(String(costSheet.exchRateFreight || ''), rightX + 50, yPos)

      yPos += 7
      doc.text('Cases/Paper Sacks per FCL:', rightX, yPos)
      doc.text(costSheet.casesPerFcl?.toString() || '', rightX + 50, yPos)

      yPos += 7
      doc.text('Quantity per Case/Paper Sack:', rightX, yPos)
      doc.text(String(costSheet.quantityPerCase || ''), rightX + 50, yPos)

      yPos += 7
      doc.text('Total Quantity per FCL:', rightX, yPos)
      doc.text(costSheet.qtyPerFclUnpalletised?.toString() || '', rightX + 50, yPos)

      yPos += 7
      doc.text('Credit Period:', rightX, yPos)
      doc.text(String(costSheet.creditPeriod || ''), rightX + 50, yPos)

      // Add total cost with a highlighted box
      yPos = 160

      //doc.roundedRect(14, yPos - 10, 80, 20, 3, 3, 'F')
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      // doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.text(
        `Total Cost of Per 1kg : LKR ${formatCurrency(totalCost)}`,
        54,
        yPos,
        {
          align: 'center',
        },
      )
      // Add Tea Department section
      yPos = 170 + 10
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.text('Tea Department', 14, yPos)

      // Add decorative element
      doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.setLineWidth(0.5)
      doc.line(14, yPos + 2, 80, yPos + 2)

      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 0, 0)

      // Use autoTable for Tea Department
      autoTable(doc, {
        startY: yPos + 5,
        head: [['Item', 'UOM', 'Currency', 'Total Price', 'Per 1Kg price']],
        body: teaItems.map((item) => [
          item.name,
          item.uom,
          item.currency,
          item.totalPrice,
          item.perKgPrice,
        ]),
        foot: [
          [
            'Total',
            '',
            '',
            '',
            `LKR ${formatCurrency(teaTotal)}
          `,
          ],
        ],
        theme: 'grid',
        headStyles: {
          fillColor: primaryColor,
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          halign: 'center',
        },
        alternateRowStyles: {
          fillColor: [245, 245, 250],
        },
        footStyles: {
          fillColor: [220, 220, 230],
          textColor: [0, 0, 0],
          fontStyle: 'bold',
        },
        styles: {
          fontSize: 9,
          cellPadding: 3,
        },
        columnStyles: {
          0: { cellWidth: 60 },
          4: { halign: 'right' },
        },
      })

      // Get the Y position after the last table
      const factoryY = (doc as any).lastAutoTable.finalY + 10

      // Check if we need a new page
      if (factoryY > 250) {
        doc.addPage()
        // Add Factory section on new page
        doc.setFontSize(14)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2])
        doc.text('Factory', 14, 20)

        // Add decorative element
        doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2])
        doc.setLineWidth(0.5)
        doc.line(14, 22, 50, 22)

        doc.setFont('helvetica', 'normal')
        doc.setTextColor(0, 0, 0)

        // Add Factory section
        autoTable(doc, {
          startY: 25,
          head: [['Item', 'UOM', 'Currency', 'Total Price', 'Per 1Kg price']],
          body: factoryItems.map((item) => [
            item.name,
            item.uom,
            item.currency,
            item.totalPrice,
            item.perKgPrice,
          ]),
          foot: [['Total', '', '', '', `LKR ${formatCurrency(factoryTotal)}`]],
          theme: 'grid',
          headStyles: {
            fillColor: secondaryColor,
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            halign: 'center',
          },
          alternateRowStyles: {
            fillColor: [245, 245, 250],
          },
          footStyles: {
            fillColor: [220, 220, 230],
            textColor: [0, 0, 0],
            fontStyle: 'bold',
          },
          styles: {
            fontSize: 9,
            cellPadding: 3,
          },
          columnStyles: {
            0: { cellWidth: 60 },
            4: { halign: 'right' },
          },
        })
      } else {
        // Add Factory section on same page
        doc.setFontSize(14)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(
          secondaryColor[0],
          secondaryColor[1],
          secondaryColor[2],
        )
        doc.text('Factory', 14, factoryY)

        // Add decorative element
        doc.setDrawColor(
          secondaryColor[0],
          secondaryColor[1],
          secondaryColor[2],
        )
        doc.setLineWidth(0.5)
        doc.line(14, factoryY + 2, 50, factoryY + 2)

        doc.setFont('helvetica', 'normal')
        doc.setTextColor(0, 0, 0)

        // Add Factory section
        autoTable(doc, {
          startY: factoryY + 5,
          head: [['Item', 'UOM', 'Currency', 'Total Price', 'Per 1Kg price']],
          body: factoryItems.map((item) => [
            item.name,
            item.uom,
            item.currency,
            item.totalPrice,
            item.perKgPrice,
          ]),
          foot: [['Total', '', '', '', `LKR ${formatCurrency(factoryTotal)}`]],
          theme: 'grid',
          headStyles: {
            fillColor: secondaryColor,
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            halign: 'center',
          },
          alternateRowStyles: {
            fillColor: [245, 245, 250],
          },
          footStyles: {
            fillColor: [220, 220, 230],
            textColor: [0, 0, 0],
            fontStyle: 'bold',
          },
          styles: {
            fontSize: 9,
            cellPadding: 3,
          },
          columnStyles: {
            0: { cellWidth: 60 },
            4: { halign: 'right' },
          },
        })
      }

      // Add a new page for the remaining sections
      doc.addPage()

      // Add PM section
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.text('Packaging Materials (PM)', 14, 20)

      // Add decorative element
      doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.setLineWidth(0.5)
      doc.line(14, 22, 100, 22)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 0, 0)

      autoTable(doc, {
        startY: 25,
        head: [['Item', 'UOM', 'Currency', 'Total Price', 'Per 1Kg price']],
        body: pmItems.map((item) => [
          item.name,
          item.uom,
          item.currency,
          item.totalPrice,
          item.perKgPrice,
        ]),
        foot: [['Total', '', '', '', `LKR ${formatCurrency(pmTotal)}`]],
        theme: 'grid',
        headStyles: {
          fillColor: [123, 90, 135],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          halign: 'center',
        },
        alternateRowStyles: {
          fillColor: [245, 245, 250],
        },
        footStyles: {
          fillColor: [220, 220, 230],
          textColor: [0, 0, 0],
          fontStyle: 'bold',
        },
        styles: {
          fontSize: 9,
          cellPadding: 3,
        },
        columnStyles: {
          0: { cellWidth: 60 },
          4: { halign: 'right' },
        },
      })

      // Add Shipping section
      const shippingY = (doc as any).lastAutoTable.finalY + 10
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2])
      doc.text('Shipping', 14, shippingY)

      // Add decorative element
      doc.setDrawColor(secondaryColor[0], secondaryColor[1], secondaryColor[2])
      doc.setLineWidth(0.5)
      doc.line(14, shippingY + 2, 50, shippingY + 2)

      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 0, 0)

      autoTable(doc, {
        startY: shippingY + 5,
        head: [['Item', 'UOM', 'Currency', 'Total Price', 'Per 1Kg price']],
        body: shippingItems.map((item) => [
          item.name,
          item.uom,
          item.currency,
          item.totalPrice,
          item.perKgPrice,
        ]),
        foot: [['Total', '', '', '', `LKR ${formatCurrency(shippingTotal)}`]],
        theme: 'grid',
        headStyles: {
          fillColor: [123, 135, 90],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          halign: 'center',
        },
        alternateRowStyles: {
          fillColor: [245, 245, 250],
        },
        footStyles: {
          fillColor: [220, 220, 230],
          textColor: [0, 0, 0],
          fontStyle: 'bold',
        },
        styles: {
          fontSize: 9,
          cellPadding: 3,
        },
        columnStyles: {
          0: { cellWidth: 60 },
          4: { halign: 'right' },
        },
      })

      // Add Finance section
      const financeY = (doc as any).lastAutoTable.finalY + 10
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.text('Finance', 14, financeY)

      // Add decorative element
      doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.setLineWidth(0.5)
      doc.line(14, financeY + 2, 50, financeY + 2)

      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 0, 0)

      autoTable(doc, {
        startY: financeY + 5,
        head: [['Item', 'UOM', 'Currency', 'Per 1Kg price', 'Total Price']],
        body: financeItems.map((item) => [
          item.name,
          item.uom,
          item.currency,
          item.totalPrice,
          item.perKgPrice,
        ]),
        foot: [['Total', '', '', '', `LKR ${formatCurrency(financeTotal)}`]],
        theme: 'grid',
        headStyles: {
          fillColor: [90, 123, 135],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          halign: 'center',
        },
        alternateRowStyles: {
          fillColor: [245, 245, 250],
        },
        footStyles: {
          fillColor: [220, 220, 230],
          textColor: [0, 0, 0],
          fontStyle: 'bold',
        },
        styles: {
          fontSize: 9,
          cellPadding: 3,
        },
        columnStyles: {
          0: { cellWidth: 60 },
          4: { halign: 'right' },
        },
      })

      // Add grand total at the bottom with a styled box
      const grandTotalY = (doc as any).lastAutoTable.finalY + 15

      // Create a styled box for grand total

      // Add page numbers
      addPageNumbers(doc)

      // Add footer with date and disclaimer
      doc.setFontSize(8)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(100, 100, 100)
      doc.text(
        `Generated on: ${new Date().toLocaleString()} | This document is confidential and intended for internal use only.`,
        105,
        280,
        { align: 'center' },
      )

      // Save the PDF
      doc.save(
        `Cost_Sheet_${costSheet?.client.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`,
      )

      toast({
        title: 'PDF Generated',
        description: 'Your cost sheet has been downloaded successfully.',
        variant: 'default',
      })

      setDownloadComplete(true)
    } catch (error) {
      console.error('Error generating PDF:', error)
      toast({
        title: 'Error',
        description: 'There was an error generating the PDF. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            onClick={generatePDF}
            disabled={isGenerating || !logoLoaded}
            variant="outline"
            className="flex items-center gap-2 border-[#875A7B] text-[#875A7B] hover:bg-[#875A7B]/10"
          >
            <div className="relative flex items-center justify-center">
              {/* Base icon */}
              <FileText className={`h-5 w-5 transition-opacity ${(isGenerating || !logoLoaded || downloadComplete) ? 'opacity-0' : 'opacity-100'}`} />

              {/* Generating state */}
              {isGenerating && (
                <Loader2 className="absolute h-5 w-5 animate-spin text-white" />
              )}

              {/* Loading assets state */}
              {!logoLoaded && !isGenerating && (
                <Loader2 className="absolute h-5 w-5 animate-spin text-white" />
              )}

              {/* Download complete state */}
              {downloadComplete && !isGenerating && (
                <Check className="absolute h-5 w-5 text-white" />
              )}
            </div>

            <span className="whitespace-nowrap">
              {isGenerating
                ? 'Generating PDF...'
                : !logoLoaded
                  ? 'Loading assets...'
                  : downloadComplete
                    ? 'Download Complete!'
                    : 'Export Cost Sheet'}
            </span>

            {/* Animated download arrow for normal state */}
            {!isGenerating && logoLoaded && !downloadComplete && (
              <svg
                className="ml-1 h-4 w-4 translate-y-0 transform transition-transform group-hover:translate-y-1"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 5v14" />
                <path d="m19 12-7 7-7-7" />
              </svg>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>
            Generate a professional PDF cost sheet with all sections and totals
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
