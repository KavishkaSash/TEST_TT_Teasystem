import { NextRequest, NextResponse } from 'next/server'
import { getFedExAccessToken, validateFedExCredentials } from '@/lib/fedex-auth'
import { CommercialInvoiceData, generateCommercialInvoicePdfBase64 } from '@/lib/fedex-docs'

// FedEx Documents API - use environment variable with fallback to sandbox
const FEDEX_ETD_UPLOAD_URL = 'https://documentapi.prod.fedex.com/documents/v1/etds/upload'

export async function POST(request: NextRequest) {
    try {
        validateFedExCredentials()

        const contentType = request.headers.get('content-type') || ''
        let attachmentFile: File | null = null
        let documentMetadata: any = null

        // Handle multipart/form-data for ETD upload
        if (contentType.includes('multipart/form-data')) {
            const formData = await request.formData()

            // FedEx ETD structure: document=JSON metadata, attachment=file
            const documentString = formData.get('document') as string | null
            attachmentFile = formData.get('attachment') as File | null

            if (!documentString) {
                return NextResponse.json(
                    {
                        error: 'Missing required field',
                        message: 'document metadata is required',
                    },
                    { status: 400 },
                )
            }

            if (!attachmentFile) {
                return NextResponse.json(
                    {
                        error: 'Missing required field',
                        message: 'attachment file is required',
                    },
                    { status: 400 },
                )
            }

            try {
                documentMetadata = JSON.parse(documentString)
            } catch (error) {
                return NextResponse.json(
                    {
                        error: 'Invalid document format',
                        message: 'document must be valid JSON',
                    },
                    { status: 400 },
                )
            }

            // Normalize metadata to reflect the actual attachment
            documentMetadata = {
                ...documentMetadata,
                name: documentMetadata.name || attachmentFile.name,
                contentType: documentMetadata.contentType || attachmentFile.type || 'application/pdf',
            }
        } else {
            return NextResponse.json(
                {
                    error: 'Invalid content type',
                    message: 'ETD upload requires multipart/form-data',
                },
                { status: 400 },
            )
        }

        // Get FedEx access token
        let accessToken: string
        try {
            accessToken = await getFedExAccessToken()
        } catch (error: any) {
            return NextResponse.json(
                {
                    error: 'Authentication failed',
                    message: error?.message || 'Failed to obtain FedEx access token',
                },
                { status: 401 },
            )
        }

        // Build multipart FormData for FedEx API with exact structure
        // FedEx expects: document (JSON string) and attachment (file blob)
        const fedexFormData = new FormData()

        // Convert file to Blob for proper multipart handling
        const fileBuffer = await attachmentFile.arrayBuffer()
        const fileBlob = new Blob([fileBuffer], { type: attachmentFile.type || 'application/pdf' })

        fedexFormData.append('document', JSON.stringify(documentMetadata))
        fedexFormData.append('attachment', fileBlob, attachmentFile.name)

        // Upload to FedEx Documents API
        console.log(`📤 Uploading ETD to: ${FEDEX_ETD_UPLOAD_URL}`)
        console.log('📋 Document Metadata:', JSON.stringify(documentMetadata, null, 2))
        console.log('📎 Attachment:', {
            name: attachmentFile.name,
            size: attachmentFile.size,
            type: attachmentFile.type,
            blobSize: fileBlob.size,
            blobType: fileBlob.type,
        })

        const resp = await fetch(FEDEX_ETD_UPLOAD_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'X-customer-transaction-id': `etd-${Date.now()}`,
            },
            body: fedexFormData,
        })

        let json: any = {}
        try {
            json = await resp.json()
        } catch {
            try {
                const text = await resp.text()
                json = { raw: text }
            } catch {
                json = {}
            }
        }

        if (!resp.ok) {
            console.error('FedEx ETD upload failed:', {
                status: resp.status,
                response: json,
            })
            return NextResponse.json(
                {
                    error: 'ETD upload failed',
                    message: json?.errors?.message || json?.message || 'FedEx Documents API returned an error',
                    details: {
                        errors: json?.errors || json,
                        status: resp.status,
                    },
                },
                { status: resp.status || 500 },
            )
        }

        return NextResponse.json({
            success: true,
            message: 'ETD uploaded successfully',
            result: json,
        })
    } catch (error: any) {
        console.error('ETD upload endpoint error:', error)
        return NextResponse.json(
            {
                error: 'Internal server error',
                message: error?.message || 'Failed to upload ETD',
                stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined,
            },
            { status: 500 },
        )
    }
}
