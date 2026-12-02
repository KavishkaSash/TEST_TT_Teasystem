'use client'

import { jsPDF } from 'jspdf'
import JsBarcode from 'jsbarcode'

// --- Interface Definitions ---
interface BatchData {
  additional_note: string
  serial_number: string
  line_numbers: string[]
  delivery_person?: string
  isWithoutPermission?: boolean
  items: Array<{
    id?: number
    name?: string
    line_number?: string
    blend_no?: string
    box_no?: string
    garden_mark?: string
    quantity?: string | number
    description?: string
    trader?: string
    additional_note?: string
    created_at?: string
    [key: string]: any
  }>
}

export class GatepassPDF {
  generateDocument(): any {
    throw new Error('Method not implemented.')
  }
  private batch: BatchData
  private pdf: jsPDF
  private pageWidth: number
  private pageHeight: number
  private margin = 6
  private primaryColor = [0, 0, 0]
  private secondaryColor = [150, 150, 150]
  private lightGrayBg = [240, 240, 240]
  private darkText = [0, 0, 0]
  private borderColor = [180, 180, 180]
  private isWithoutPermission: boolean
  doc: any
  private tableEndY: number = 0 // Track where table ends

  constructor(batch: BatchData) {
    this.batch = batch
    this.isWithoutPermission = batch.isWithoutPermission || false
    this.pdf = new jsPDF('p', 'mm', [110, 210])
    this.pageWidth = this.pdf.internal.pageSize.getWidth()
    this.pageHeight = this.pdf.internal.pageSize.getHeight()

    this.pdf.setFont('helvetica', 'normal')
    this.pdf.setTextColor(0, 0, 0)
    this.pdf.setDrawColor(180, 180, 180)
  }

  async generate() {
    try {
      await this.addHeader()
      this.addGatepassInfoGrid()
      this.addItemsTable()
      this.addSignatures()
      this.pdf.save(`Gatepass_${this.batch.serial_number}.pdf`)
    } catch (error) {
      console.error('Error generating PDF:', error)
      throw new Error('Failed to generate PDF.')
    }
  }

  generateForPrint(): jsPDF {
    try {
      this.addHeaderSync()
      this.addGatepassInfoGrid()
      this.addItemsTable()
      this.addSignatures()
      return this.pdf
    } catch (error) {
      console.error('Error generating PDF for print:', error)
      throw new Error('Failed to generate PDF for printing.')
    }
  }

  private calculateTotalQuantity(): number {
    return this.batch.items.reduce((sum, item) => {
      const qty =
        typeof item.quantity === 'string'
          ? parseInt(item.quantity)
          : item.quantity || 0
      return sum + qty
    }, 0)
  }

  private generateBarcodeSync(serialNumber: string): string | null {
    try {
      const canvas = document.createElement('canvas')
      JsBarcode(canvas, serialNumber, {
        format: 'CODE128',
        width: 1.2,
        height: 12,
        margin: 0,
        displayValue: false,
      })
      return canvas.toDataURL('image/png')
    } catch (error) {
      console.error('Error generating barcode:', error)
      return null
    }
  }

  private async addHeader() {
    const startY = this.margin
    const headerHeight = 28

    this.pdf.setDrawColor(180, 180, 180)
    this.pdf.setLineWidth(0.2)
    this.pdf.rect(
      this.margin,
      startY,
      this.pageWidth - 2 * this.margin,
      headerHeight,
      'S',
    )

    const contentY = startY + 3
    const textX = this.margin + 3

    this.pdf.setFontSize(6)
    this.pdf.setFont('helvetica', 'bold')
    this.pdf.setTextColor(0, 0, 0)
    this.pdf.text('Tea Tang (Pvt) Ltd', textX, contentY + 4)

    this.pdf.setFontSize(4.5)
    this.pdf.setFont('helvetica', 'normal')
    this.pdf.setTextColor(60, 60, 60)
    this.pdf.text('2352, Awissawella Rd, Orugodawatte', textX, contentY + 8)
    this.pdf.text('TEL: 2533157, 2533328, 4411245', textX, contentY + 11)

    this.pdf.setFontSize(12)
    this.pdf.setFont('helvetica', 'bold')
    this.pdf.setTextColor(0, 0, 0)
    this.pdf.text('GATE PASS', this.pageWidth / 2, contentY + 9, {
      align: 'center',
    })

    this.pdf.setFontSize(8)
    this.pdf.setFont('helvetica', 'normal')
    this.pdf.setTextColor(60, 60, 60)
    this.pdf.text('TT / QA / 8.3 / 9', textX + 45, contentY + 13, {
      align: 'center',
    })

    const rightX = this.pageWidth - this.margin - 3

    this.pdf.setFontSize(5)
    this.pdf.setFont('helvetica', 'normal')
    this.pdf.setTextColor(60, 60, 60)
    this.pdf.text('Gate Pass No.', rightX, contentY + 4, { align: 'right' })

    this.pdf.setFontSize(7)
    this.pdf.setFont('helvetica', 'bold')
    this.pdf.setTextColor(0, 0, 0)
    this.pdf.text(this.batch.serial_number, rightX, contentY + 9, {
      align: 'right',
    })

    const barcodeDataUrl = this.generateBarcodeSync(this.batch.serial_number)
    if (barcodeDataUrl) {
      this.pdf.addImage(
        barcodeDataUrl,
        'PNG',
        this.pageWidth - this.margin - 32,
        contentY + 10,
        30,
        8,
      )
    }
  }

  private addHeaderSync() {
    const startY = this.margin
    const headerHeight = 28

    this.pdf.setDrawColor(180, 180, 180)
    this.pdf.setLineWidth(0.2)
    this.pdf.rect(
      this.margin,
      startY,
      this.pageWidth - 2 * this.margin,
      headerHeight,
      'S',
    )

    const contentY = startY + 3
    const textX = this.margin + 3

    this.pdf.setFontSize(7)
    this.pdf.setFont('helvetica', 'bold')
    this.pdf.setTextColor(0, 0, 0)
    this.pdf.text('Tea Tang (Pvt) Ltd', textX, contentY + 4)

    this.pdf.setFontSize(5)
    this.pdf.setFont('helvetica', 'normal')
    this.pdf.setTextColor(60, 60, 60)
    this.pdf.text('2352, Awissawella Road, Orugodawatte', textX, contentY + 8)
    this.pdf.text(
      'TEL: 2533157, 2533328, 4411245 | Fax: 2572771',
      textX,
      contentY + 11,
    )

    this.pdf.setFontSize(14)
    this.pdf.setFont('helvetica', 'bold')
    this.pdf.setTextColor(0, 0, 0)
    this.pdf.text('GATE PASS', this.pageWidth / 2, contentY + 9, {
      align: 'center',
    })

    const rightX = this.pageWidth - this.margin - 3

    this.pdf.setFontSize(5)
    this.pdf.setFont('helvetica', 'normal')
    this.pdf.setTextColor(60, 60, 60)
    this.pdf.text('Gate Pass No.', rightX, contentY + 4, { align: 'right' })

    this.pdf.setFontSize(7)
    this.pdf.setFont('helvetica', 'bold')
    this.pdf.setTextColor(0, 0, 0)
    this.pdf.text(this.batch.serial_number, rightX, contentY + 9, {
      align: 'right',
    })

    const barcodeDataUrl = this.generateBarcodeSync(this.batch.serial_number)
    if (barcodeDataUrl) {
      this.pdf.addImage(
        barcodeDataUrl,
        'PNG',
        this.pageWidth - this.margin - 32,
        contentY + 10,
        30,
        8,
      )
    }
  }

  private addGatepassInfoGrid() {
    const startY = this.margin + 32
    const docWidth = this.pageWidth - 2 * this.margin
    const rowHeight = 6
    const colWidth = docWidth / 2
    const textYOffset = rowHeight / 2 + 1.5

    this.pdf.setFontSize(5.5)
    this.pdf.setLineWidth(0.2)
    this.pdf.setDrawColor(180, 180, 180)

    const firstItem = this.batch.items[0]
    const totalItems = this.batch.items.length.toString()
    const totalQty = this.calculateTotalQuantity().toString()
    const deliveryPerson = this.batch.delivery_person || 'N/A'
    const additional_note = this.batch.additional_note || 'N/A'

    const formatDateWithTime = (dateString: string) => {
      const d = new Date(dateString)
      const colomboTime = new Date(
        d.toLocaleString('en-US', { timeZone: 'Asia/Colombo' }),
      )

      const dateStr = colomboTime
        .toLocaleDateString('en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        })
        .replace(/\//g, '-')
      const timeStr = colomboTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      })
      return `${dateStr} ${timeStr}`
    }

    const formattedDate = firstItem?.created_at
      ? formatDateWithTime(firstItem.created_at)
      : formatDateWithTime(new Date().toISOString())

    const fields = [
      { label: 'Date:', value: formattedDate, col: 1, row: 1 },
      { label: 'From:', value: 'O2', col: 1, row: 2 },
      { label: 'Total Items:', value: `${totalItems} items`, col: 1, row: 3 },
      { label: 'Delivery Person:', value: deliveryPerson, col: 1, row: 4 },

      { label: 'To:', value: 'Tea Room', col: 2, row: 1 },
      { label: 'Total Qty:', value: `${totalQty} g`, col: 2, row: 2 },
      { label: 'Addtional Note:', value: additional_note, col: 2, row: 3 },
      { label: '', value: '', col: 2, row: 4 },
    ]

    fields.forEach((field) => {
      const x = field.col === 1 ? this.margin : this.margin + colWidth
      const y = startY + (field.row - 1) * rowHeight

      this.pdf.rect(x, y, colWidth, rowHeight, 'S')

      if (field.label) {
        this.pdf.setFont('helvetica', 'bold')
        this.pdf.setTextColor(0, 0, 0)
        this.pdf.text(field.label, x + 2, y + textYOffset)

        this.pdf.setFont('helvetica', 'normal')
        const labelEnd = this.pdf.getTextWidth(field.label) + 4
        this.pdf.text(field.value, x + labelEnd, y + textYOffset)
      }
    })
  }

  private addItemsTable() {
    const startY = this.margin + 58
    const cellHeight = 6
    const docWidth = this.pageWidth - 2 * this.margin

    // Different column widths based on whether it's without permission
    let colWidths: number[]
    let colHeaders: string[]

    if (this.isWithoutPermission) {
      // Without Permission: Show Code and Lot Number (box_no contains lot_number)
      colWidths = [
        docWidth * 0.1, // No. - 10%
        docWidth * 0.3, // Code - 30%
        docWidth * 0.4, // Lot Number - 40%
        docWidth * 0.2, // Qty - 20%
      ]
      colHeaders = ['No.', 'Code', 'Lot Number', 'Qty']
    } else {
      // With Request: Include Line No and Trader
      colWidths = [
        docWidth * 0.08, // No. - 8%
        docWidth * 0.18, // Line No - 18%
        docWidth * 0.18, // Product code - 18%
        docWidth * 0.18, // Box No / Blend NO - 18%
        docWidth * 0.22, // Trader - 22%
        docWidth * 0.16, // Qty - 16%
      ]
      colHeaders = ['No.', 'Line No', 'Code', 'Box/Blend', 'Trader', 'Qty']
    }

    this.pdf.setFontSize(5)
    this.pdf.setLineWidth(0.2)
    this.pdf.setDrawColor(180, 180, 180)

    // --- Header Row ---
    this.pdf.setFont('helvetica', 'bold')
    this.pdf.setTextColor(0, 0, 0)

    let currentX = this.margin
    colHeaders.forEach((header, idx) => {
      const headerX = currentX + 2
      this.pdf.text(header, headerX, startY + 3.5, { align: 'left' })
      currentX += colWidths[idx]
    })

    // --- Data Rows ---
    this.pdf.setFont('helvetica', 'normal')
    this.pdf.setTextColor(0, 0, 0)

    let rowY = startY + cellHeight
    this.batch.items.forEach((item, index) => {
      currentX = this.margin

      let rowData: string[]
      if (this.isWithoutPermission) {
        // Without Permission format: box_no contains lot_number
        rowData = [
          (index + 1).toString(),
          item.blend_no || '-', // Product code
          item.box_no || '-', // Lot Number (from box_no)
          item.quantity?.toString() || '1',
        ]
      } else {
        // With Request format
        rowData = [
          (index + 1).toString(),
          item.line_number || item.name || '-',
          item.blend_no || '-',
          item.box_no || '-',
          item.trader || '-',
          item.quantity?.toString() || '1',
        ]
      }

      rowData.forEach((value, colIdx) => {
        if (index % 2 === 0) {
          this.pdf.setFillColor(255, 255, 255)
        } else {
          this.pdf.setFillColor(255, 255, 255)
        }

        this.pdf.rect(currentX, rowY, colWidths[colIdx], cellHeight, 'F')

        this.pdf.line(
          currentX,
          rowY + cellHeight,
          currentX + colWidths[colIdx],
          rowY + cellHeight,
        )

        const xPos = currentX + 2
        this.pdf.text(value, xPos, rowY + 3.5, { align: 'left' })

        currentX += colWidths[colIdx]
      })
      rowY += cellHeight
    })

    // Draw left and right borders for the entire table
    this.pdf.line(this.margin, startY, this.margin, rowY)
    this.pdf.line(this.margin + docWidth, startY, this.margin + docWidth, rowY)

    // Store where the table ends
    this.tableEndY = rowY
  }

  private addSignatures() {
    // Start signatures right after the table with some spacing
    const startY = this.tableEndY + 8 // 8mm gap after table
    const docWidth = this.pageWidth - 2 * this.margin
    const signatureWidth = docWidth / 2
    const signatureLineLength = signatureWidth - 2 * this.margin

    this.pdf.setLineWidth(0.3)
    this.pdf.setDrawColor(0, 0, 0)
    this.pdf.setFontSize(5.5)
    this.pdf.setFont('helvetica', 'normal')
    this.pdf.setTextColor(0, 0, 0)

    const lineY = startY + 4

    // Left signature area
    const leftX = this.margin + 6
    this.pdf.line(leftX, lineY, leftX + signatureLineLength, lineY)

    this.pdf.setFont('helvetica', 'bold')
    this.pdf.text(
      'Authorized Signature',
      leftX + signatureLineLength / 2,
      lineY + 3,
      { align: 'center' },
    )

    this.pdf.setFont('helvetica', 'normal')
    this.pdf.text('Date:', leftX, lineY + 8)

    // Right signature area
    const rightX = this.margin + signatureWidth + 6
    this.pdf.line(rightX, lineY, rightX + signatureLineLength, lineY)

    this.pdf.setFont('helvetica', 'bold')
    this.pdf.text(
      'Receiver/Stamp',
      rightX + signatureLineLength / 2,
      lineY + 3,
      { align: 'center' },
    )

    this.pdf.setFont('helvetica', 'normal')
    this.pdf.text('Date:', rightX, lineY + 8)
  }
}
