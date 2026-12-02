import { NextRequest, NextResponse } from 'next/server'
import { getFedExAccessToken, validateFedExCredentials } from '@/lib/fedex-auth'
import { CommercialInvoiceData, generateCommercialInvoicePdfBase64 } from '@/lib/fedex-docs'

export async function POST(request: NextRequest) {
    try {
        validateFedExCredentials()

        const body = await request.json()

        // Validate request body
        if (!body.documentBase64 && !body.invoiceData) {
            return NextResponse.json(
                {
                    error: 'Missing required fields',
                    message: 'Either documentBase64 or invoiceData must be provided',
                },
                { status: 400 },
            )
        }

        // If client passed a pre-generated base64, keep it. Otherwise generate.
        let invoiceBase64: string | null = body.documentBase64 || null

        if (!invoiceBase64) {
            const data: CommercialInvoiceData = body.invoiceData

            // Validate required invoice fields
            if (!data || !data.items || !data.shipper || !data.recipient) {
                return NextResponse.json(
                    {
                        error: 'Invalid invoiceData',
                        message: 'invoiceData must include shipper, recipient, and items arrays',
                        required: ['shipper', 'recipient', 'items'],
                    },
                    { status: 400 },
                )
            }

            if (data.items.length === 0) {
                return NextResponse.json(
                    {
                        error: 'Invalid invoiceData',
                        message: 'items array cannot be empty',
                    },
                    { status: 400 },
                )
            }

            try {
                invoiceBase64 = await generateCommercialInvoicePdfBase64(data)
            } catch (error: any) {
                return NextResponse.json(
                    {
                        error: 'PDF generation failed',
                        message: error?.message || 'Failed to generate commercial invoice PDF',
                    },
                    { status: 500 },
                )
            }
        }

        // Optionally obtain FedEx token if needed downstream
        let token: string | null = null
        try {
            token = await getFedExAccessToken()
        } catch (error) {
            console.warn('Could not obtain FedEx token:', error)
            // Don't fail invoice generation if token fails; it's optional
        }

        return NextResponse.json({
            success: true,
            message: 'Commercial invoice generated successfully',
            documentBase64: invoiceBase64,
            token: token || undefined,
        })
    } catch (error: any) {
        console.error('Commercial invoice endpoint error:', error)
        return NextResponse.json(
            {
                error: 'Internal server error',
                message: error?.message || 'Failed to generate commercial invoice',
            },
            { status: 500 },
        )
    }
}
