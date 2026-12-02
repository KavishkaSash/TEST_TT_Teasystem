import jsPDF from 'jspdf'
import JsBarcode from 'jsbarcode'

interface FormData {
  date: string
  from: string
  to: string
  reference: string
  serialNumber: string
}

interface Sample {
  id: number
  sampleType: string
  lotNo: string
  blendNo: string
  qty: string
  receptionNumber?: string
}

export async function generatePDF(formData: FormData, samples: any[]) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  })
  console.log(formData)
  console.log(samples)

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  let yPosition = 10

  // Set page background to white
  doc.setFillColor(255, 255, 255)
  doc.rect(0, 0, pageWidth, pageHeight, 'F')

  // Header Background with subtle border
  doc.setFillColor(250, 250, 252)
  doc.rect(10, yPosition, pageWidth - 20, 38, 'F')

  doc.setDrawColor(135, 90, 123)
  doc.setLineWidth(0.8)
  doc.rect(10, yPosition, pageWidth - 20, 38)

  // LEFT SECTION - Company Name
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(135, 90, 123)
  doc.text('Tea Tang Ceylon (Pvt) Ltd', 15, yPosition + 9)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.setTextColor(60, 60, 60)
  doc.text('235/2 A, Avissawella Road, Orugodaswatte.', 15, yPosition + 14)
  doc.text('TEL: 2533157, 2533328, 4411245 | Fax: 2572771', 15, yPosition + 18)

  // CENTER SECTION - Gate Pass Title
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(135, 90, 123)
  doc.text('GATE PASS', pageWidth / 2, yPosition + 12, { align: 'center' })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(80, 80, 80)
  doc.text(
    formData.reference || 'TT / QA / 8.3 / 9',
    pageWidth / 2,
    yPosition + 20,
    { align: 'center' },
  )

  // RIGHT SECTION - Serial Number and Barcode
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(60, 60, 60)
  doc.text('Gate Pass No.', pageWidth - 35, yPosition + 6, { align: 'center' })

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(135, 90, 123)
  doc.text(formData.serialNumber, pageWidth - 35, yPosition + 13, {
    align: 'center',
  })

  // Barcode
  try {
    const barcodeCanvas = document.createElement('canvas')
    JsBarcode(barcodeCanvas, formData.serialNumber, {
      format: 'CODE128',
      width: 1.8,
      height: 30,
      displayValue: false,
    })
    const barcodeImageData = barcodeCanvas.toDataURL('image/png')
    doc.addImage(
      barcodeImageData,
      'PNG',
      pageWidth - 50,
      yPosition + 20,
      40,
      13,
    )
  } catch (error) {
    console.error('Error generating barcode:', error)
  }

  yPosition += 43

  // Decorative line separator
  doc.setDrawColor(135, 90, 123)
  doc.setLineWidth(0.5)
  doc.line(10, yPosition, pageWidth - 10, yPosition)
  yPosition += 6

  // Date, From, To - Enhanced styling
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)

  const infoBoxY = yPosition
  const infoBoxHeight = 10

  // Background for info section
  doc.setFillColor(248, 248, 250)
  doc.rect(10, infoBoxY, pageWidth - 20, infoBoxHeight, 'F')

  doc.setDrawColor(220, 220, 225)
  doc.setLineWidth(0.3)
  doc.rect(10, infoBoxY, pageWidth - 20, infoBoxHeight)

  const colWidth = (pageWidth - 20) / 3
  const textY = infoBoxY + 6.5

  // Date
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(60, 60, 60)
  doc.text('Date:', 15, textY)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(80, 80, 80)
  doc.text(formData.date, 28, textY)

  // From
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(60, 60, 60)
  doc.text('From:', 15 + colWidth, textY)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(80, 80, 80)
  doc.text(formData.from, 30 + colWidth, textY)

  // To
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(60, 60, 60)
  doc.text('To:', 15 + 2 * colWidth, textY)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(80, 80, 80)
  doc.text(formData.to, 25 + 2 * colWidth, textY)

  yPosition += infoBoxHeight + 8

  // Table with new column layout - Full width
  const tableStartX = 10
  const tableWidth = pageWidth - 20
  const colWidths = [15, 50, 35, 45, 45] // No., Sample Type, Blend No, Lot No, Qty
  const headers = ['No.', 'Sample Type', 'Blend No.', 'Lot No.', 'Qty']

  // Table Headers with gradient-like effect
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.setFillColor(135, 90, 123)
  doc.setTextColor(255, 255, 255)
  doc.setDrawColor(135, 90, 123)
  doc.setLineWidth(0.5)

  let xPos = tableStartX
  headers.forEach((header, i) => {
    doc.rect(xPos, yPosition, colWidths[i], 9, 'FD')
    const headerX = xPos + colWidths[i] / 2
    doc.text(header, headerX, yPosition + 6, { align: 'center' })
    xPos += colWidths[i]
  })

  yPosition += 9

  // Table Rows with alternating colors for better readability
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setDrawColor(200, 200, 205)
  doc.setLineWidth(0.3)

  samples.forEach((sample, index) => {
    if (yPosition > pageHeight - 60) {
      doc.addPage()
      doc.setFillColor(255, 255, 255)
      doc.rect(0, 0, pageWidth, pageHeight, 'F')
      yPosition = 10
    }

    const rowHeight = 9
    xPos = tableStartX

    // Alternating row colors
    if (index % 2 === 0) {
      doc.setFillColor(252, 252, 254)
    } else {
      doc.setFillColor(255, 255, 255)
    }
    doc.rect(tableStartX, yPosition, tableWidth, rowHeight, 'F')

    doc.setTextColor(40, 40, 40)

    const rowData = [
      (index + 1).toString(),
      sample.description || '-',
      sample.sampleType || '-',
      sample.lotNo || '-',
      sample.qty || '-',
    ]

    console.log(rowData)

    xPos = tableStartX
    rowData.forEach((data, i) => {
      doc.rect(xPos, yPosition, colWidths[i], rowHeight)
      const cellX = xPos + colWidths[i] / 2

      // Add bold formatting for the first column (No.)
      if (i === 0) {
        doc.setFont('helvetica', 'bold')
      } else {
        doc.setFont('helvetica', 'normal')
      }

      // Handle text wrapping for longer content
      const maxWidth = colWidths[i] - 4
      const lines = doc.splitTextToSize(data.toString(), maxWidth)
      const textY = yPosition + 6

      if (lines.length === 1) {
        doc.text(lines[0], cellX, textY, { align: 'center' })
      } else {
        // For wrapped text, left align and adjust position
        doc.text(lines[0], xPos + 2, textY)
      }

      xPos += colWidths[i]
    })

    yPosition += rowHeight
  })

  // Empty rows with subtle styling
  const emptyRowsNeeded = Math.max(0, 5 - samples.length)
  for (let i = 0; i < emptyRowsNeeded; i++) {
    if (yPosition > pageHeight - 60) {
      doc.addPage()
      doc.setFillColor(255, 255, 255)
      doc.rect(0, 0, pageWidth, pageHeight, 'F')
      yPosition = 10
    }

    const rowHeight = 9
    xPos = tableStartX

    doc.setFillColor(250, 250, 252)
    doc.rect(tableStartX, yPosition, tableWidth, rowHeight, 'F')

    xPos = tableStartX
    colWidths.forEach((width) => {
      doc.rect(xPos, yPosition, width, rowHeight)
      xPos += width
    })

    yPosition += rowHeight
  }

  yPosition += 20

  // Signature Section with improved layout
  const signatureY = yPosition
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(60, 60, 60)

  // Authorized Signature Box
  doc.setDrawColor(180, 180, 185)
  doc.setLineWidth(0.3)
  doc.line(30, signatureY + 20, 85, signatureY + 20)
  doc.setFont('helvetica', 'bold')
  doc.text('Authorized Signature', 57.5, signatureY + 26, { align: 'center' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7)
  doc.setTextColor(120, 120, 120)
  doc.text('Date: _______________', 57.5, signatureY + 31, { align: 'center' })

  // Receiver Box
  doc.setDrawColor(180, 180, 185)
  doc.setLineWidth(0.3)
  doc.line(115, signatureY + 20, 180, signatureY + 20)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.setTextColor(60, 60, 60)
  doc.text('Receiver', 147.5, signatureY + 26, { align: 'center' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7)
  doc.setTextColor(120, 120, 120)
  doc.text('Date: _______________', 147.5, signatureY + 31, { align: 'center' })

  // Footer
  doc.setFontSize(6.5)
  doc.setTextColor(150, 150, 150)
  doc.text(
    `Generated on ${new Date().toLocaleString()}`,
    pageWidth / 2,
    pageHeight - 5,
    { align: 'center' },
  )

  // Save the PDF
  doc.save(`gatepass-${formData.serialNumber}-${formData.date}.pdf`)
}
