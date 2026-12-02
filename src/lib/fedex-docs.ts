export type CommercialInvoiceParty = {
    name: string
    company?: string
    addressLine1?: string
    addressLine2?: string
    city?: string
    stateOrProvince?: string
    postalCode?: string
    countryCode?: string
    phone?: string
    email?: string
}

export type CommercialInvoiceItem = {
    description: string
    quantity: number
    unitPrice: number
    unitWeight?: number
    weight?: number
    harmonizedCode?: string
    hsCode?: string
    countryOfManufacture?: string
    originCountry?: string
    sku?: string
}

export type CommercialInvoiceData = {
    invoiceNumber?: string
    invoiceDate?: string // ISO date
    currency?: string
    terms?: string
    shipper: CommercialInvoiceParty
    recipient: CommercialInvoiceParty
    items: CommercialInvoiceItem[]
    notes?: string
    remarks?: string
}

export async function generateCommercialInvoicePdfBase64(data: CommercialInvoiceData): Promise<string> {
    if (!data?.items?.length) throw new Error('No items provided')
    if (!data.shipper?.name || !data.recipient?.name) throw new Error('Missing shipper or recipient name')

    let PDFDocument: any, StandardFonts: any, rgb: any
    try {
        const pdfLib = await import('pdf-lib')
        PDFDocument = pdfLib.PDFDocument
        StandardFonts = pdfLib.StandardFonts
        rgb = pdfLib.rgb
    } catch {
        throw new Error('pdf-lib is required. Install with: npm install pdf-lib')
    }

    const doc = await PDFDocument.create()
    const fontRegular = await doc.embedFont(StandardFonts.Helvetica)
    const fontBold = await doc.embedFont(StandardFonts.HelveticaBold)
    const page = doc.addPage([612, 792]) // Letter size
    const { width, height } = page.getSize()

    // Professional color palette
    const primaryBlue = rgb(0.18, 0.31, 0.56)
    const accentGold = rgb(0.82, 0.71, 0.29)
    const darkGray = rgb(0.2, 0.2, 0.2)
    const mediumGray = rgb(0.4, 0.4, 0.4)
    const lightGray = rgb(0.9, 0.9, 0.9)

    const currency = data.currency || 'USD'
    const subtotal = data.items.reduce((s, item) => s + item.quantity * item.unitPrice, 0)
    const totalWeight = data.items.reduce((s, item) => {
        const w = item.unitWeight ?? item.weight ?? 0
        return s + w * item.quantity
    }, 0)

    // Header with company branding
    page.drawRectangle({
        x: 0,
        y: height - 100,
        width: width,
        height: 100,
        color: primaryBlue,
    })

    page.drawText('COMMERCIAL INVOICE', {
        x: 40,
        y: height - 45,
        size: 24,
        font: fontBold,
        color: rgb(1, 1, 1),
    })

    page.drawText('International Trade Document', {
        x: 40,
        y: height - 70,
        size: 10,
        font: fontRegular,
        color: rgb(0.9, 0.9, 0.9),
    })

    // Invoice details box (top right)
    const infoBoxX = width - 220
    page.drawRectangle({
        x: infoBoxX,
        y: height - 95,
        width: 180,
        height: 85,
        color: rgb(1, 1, 1),
        borderColor: accentGold,
        borderWidth: 2,
    })

    page.drawText('Invoice No:', {
        x: infoBoxX + 10,
        y: height - 35,
        size: 9,
        font: fontBold,
        color: mediumGray,
    })
    page.drawText(data.invoiceNumber || 'N/A', {
        x: infoBoxX + 10,
        y: height - 50,
        size: 11,
        font: fontBold,
        color: darkGray,
    })

    page.drawText('Date:', {
        x: infoBoxX + 10,
        y: height - 65,
        size: 9,
        font: fontBold,
        color: mediumGray,
    })
    page.drawText(data.invoiceDate || new Date().toISOString().slice(0, 10), {
        x: infoBoxX + 10,
        y: height - 80,
        size: 10,
        font: fontRegular,
        color: darkGray,
    })

    // Shipper and Recipient section
    let currentY = height - 130

    // Shipper section
    page.drawText('SHIPPER / EXPORTER', {
        x: 40,
        y: currentY,
        size: 10,
        font: fontBold,
        color: primaryBlue,
    })
    currentY -= 5
    page.drawLine({
        start: { x: 40, y: currentY },
        end: { x: 280, y: currentY },
        thickness: 1,
        color: accentGold,
    })
    currentY -= 15

    const shipperLines = formatPartyLines(data.shipper)
    shipperLines.forEach(line => {
        page.drawText(line, {
            x: 40,
            y: currentY,
            size: 9,
            font: fontRegular,
            color: darkGray,
        })
        currentY -= 12
    })

    // Recipient section (right side)
    let recipientY = height - 130
    page.drawText('CONSIGNEE / IMPORTER', {
        x: 320,
        y: recipientY,
        size: 10,
        font: fontBold,
        color: primaryBlue,
    })
    recipientY -= 5
    page.drawLine({
        start: { x: 320, y: recipientY },
        end: { x: 560, y: recipientY },
        thickness: 1,
        color: accentGold,
    })
    recipientY -= 15

    const recipientLines = formatPartyLines(data.recipient)
    recipientLines.forEach(line => {
        page.drawText(line, {
            x: 320,
            y: recipientY,
            size: 9,
            font: fontRegular,
            color: darkGray,
        })
        recipientY -= 12
    })

    currentY = Math.min(currentY, recipientY) - 25

    // Items table header
    page.drawRectangle({
        x: 40,
        y: currentY - 2,
        width: width - 80,
        height: 20,
        color: lightGray,
    })

    page.drawText('No.', { x: 45, y: currentY + 5, size: 9, font: fontBold, color: darkGray })
    page.drawText('Description', { x: 75, y: currentY + 5, size: 9, font: fontBold, color: darkGray })
    page.drawText('HS Code', { x: 280, y: currentY + 5, size: 9, font: fontBold, color: darkGray })
    page.drawText('Origin', { x: 355, y: currentY + 5, size: 9, font: fontBold, color: darkGray })
    page.drawText('Qty', { x: 420, y: currentY + 5, size: 9, font: fontBold, color: darkGray })
    page.drawText('Unit Price', { x: 465, y: currentY + 5, size: 9, font: fontBold, color: darkGray })
    page.drawText('Total', { x: 525, y: currentY + 5, size: 9, font: fontBold, color: darkGray })

    currentY -= 22

    // Items rows
    data.items.forEach((item, idx) => {
        const hs = item.harmonizedCode || item.hsCode || '-'
        const coo = item.countryOfManufacture || item.originCountry || '-'
        const lineTotal = item.quantity * item.unitPrice

        // Alternating row colors
        if (idx % 2 === 0) {
            page.drawRectangle({
                x: 40,
                y: currentY - 2,
                width: width - 80,
                height: 18,
                color: rgb(0.98, 0.98, 0.98),
            })
        }

        page.drawText(`${idx + 1}`, { x: 45, y: currentY + 3, size: 8, font: fontRegular, color: darkGray })
        page.drawText(truncate(item.description, 28), { x: 75, y: currentY + 3, size: 8, font: fontRegular, color: darkGray })
        page.drawText(hs, { x: 280, y: currentY + 3, size: 8, font: fontRegular, color: darkGray })
        page.drawText(coo, { x: 355, y: currentY + 3, size: 8, font: fontRegular, color: darkGray })
        page.drawText(`${item.quantity}`, { x: 420, y: currentY + 3, size: 8, font: fontRegular, color: darkGray })
        page.drawText(fmt(item.unitPrice, currency), { x: 465, y: currentY + 3, size: 8, font: fontRegular, color: darkGray })
        page.drawText(fmt(lineTotal, currency), { x: 525, y: currentY + 3, size: 8, font: fontRegular, color: darkGray })

        currentY -= 18
    })

    // Totals section
    currentY -= 10
    page.drawLine({
        start: { x: 450, y: currentY },
        end: { x: width - 40, y: currentY },
        thickness: 2,
        color: primaryBlue,
    })
    currentY -= 18

    page.drawText('Subtotal:', {
        x: 450,
        y: currentY,
        size: 10,
        font: fontBold,
        color: darkGray,
    })
    page.drawText(fmt(subtotal, currency), {
        x: 525,
        y: currentY,
        size: 10,
        font: fontBold,
        color: darkGray,
    })
    currentY -= 15

    page.drawText('Total Weight:', {
        x: 450,
        y: currentY,
        size: 9,
        font: fontRegular,
        color: mediumGray,
    })
    page.drawText(`${totalWeight.toFixed(3)} kg`, {
        x: 525,
        y: currentY,
        size: 9,
        font: fontRegular,
        color: mediumGray,
    })
    currentY -= 20

    page.drawRectangle({
        x: 450,
        y: currentY - 5,
        width: width - 490,
        height: 22,
        color: primaryBlue,
    })
    page.drawText('TOTAL:', {
        x: 455,
        y: currentY + 3,
        size: 11,
        font: fontBold,
        color: rgb(1, 1, 1),
    })
    page.drawText(fmt(subtotal, currency), {
        x: 525,
        y: currentY + 3,
        size: 11,
        font: fontBold,
        color: rgb(1, 1, 1),
    })
    currentY -= 30

    // Terms and notes
    if (data.terms) {
        page.drawText('Payment Terms:', {
            x: 40,
            y: currentY,
            size: 9,
            font: fontBold,
            color: mediumGray,
        })
        page.drawText(data.terms, {
            x: 125,
            y: currentY,
            size: 9,
            font: fontRegular,
            color: darkGray,
        })
        currentY -= 15
    }

    if (data.notes || data.remarks) {
        page.drawText('Remarks:', {
            x: 40,
            y: currentY,
            size: 9,
            font: fontBold,
            color: mediumGray,
        })
        currentY -= 12
        const remarks = data.notes || data.remarks || ''
        page.drawText(remarks, {
            x: 40,
            y: currentY,
            size: 8,
            font: fontRegular,
            color: darkGray,
        })
        currentY -= 15
    }

    // Footer
    const footerY = 50
    page.drawLine({
        start: { x: 40, y: footerY + 10 },
        end: { x: width - 40, y: footerY + 10 },
        thickness: 0.5,
        color: mediumGray,
    })
    page.drawText('This document certifies that the merchandise described herein is of the origin stated.', {
        x: 40,
        y: footerY - 5,
        size: 7,
        font: fontRegular,
        color: mediumGray,
    })

    const pdfBytes = await doc.save()
    return Buffer.from(pdfBytes).toString('base64')

    function fmt(value: number, cur: string): string {
        return `${cur} ${value.toFixed(2)}`
    }

    function truncate(str: string, maxLen: number): string {
        return str.length > maxLen ? str.substring(0, maxLen - 3) + '...' : str
    }

    function formatPartyLines(p: CommercialInvoiceParty): string[] {
        const lines: string[] = []
        if (p.company || p.name) lines.push(p.company || p.name)
        if (p.company && p.name && p.company !== p.name) lines.push(p.name)
        if (p.addressLine1) lines.push(p.addressLine1)
        if (p.addressLine2) lines.push(p.addressLine2)
        const cityLine = [p.city, p.stateOrProvince, p.postalCode].filter(Boolean).join(', ')
        if (cityLine) lines.push(cityLine)
        if (p.countryCode) lines.push(p.countryCode)
        if (p.phone) lines.push(`Tel: ${p.phone}`)
        if (p.email) lines.push(p.email)
        return lines
    }
}