import { NextRequest, NextResponse } from 'next/server';

// FedEx API configuration
const FEDEX_API_BASE_URL = 'https://apis.fedex.com';

const FEDEX_AUTH_URL = `${FEDEX_API_BASE_URL}/oauth/token`;
// Use FedEx Upload Document API for ETD uploads (multipart/form-data)
const FEDEX_DOCUMENT_URL = `${FEDEX_API_BASE_URL}/documents/v1/etds/upload`;

// FedEx credentials
const FEDEX_CLIENT_ID = process.env.FEDEX_CLIENT_ID!;
const FEDEX_CLIENT_SECRET = process.env.FEDEX_CLIENT_SECRET!;
const FEDEX_ACCOUNT_NUMBER = process.env.FEDEX_ACCOUNT_NUMBER!;

/**
 * Route handler for uploading Electronic Trade Documents (ETD) to FedEx
 * This allows users to upload commercial invoices and other customs documents
 * after a shipment has been created using multipart/form-data
 */
export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();

        // Extract form fields
        const trackingNumber = formData.get('trackingNumber') as string;
        const documentType = formData.get('documentType') as string || 'COMMERCIAL_INVOICE';
        const documentFile = formData.get('document') as File;
        const shipDate = formData.get('shipDate') as string;
        const originCountryCode = formData.get('originCountryCode') as string || 'LK';
        const destinationCountryCode = formData.get('destinationCountryCode') as string;

        // Validate required fields
        if (!trackingNumber) {
            return NextResponse.json(
                { error: 'Tracking number is required' },
                { status: 400 }
            );
        }

        if (!documentFile) {
            return NextResponse.json(
                { error: 'Document file is required' },
                { status: 400 }
            );
        }

        if (!destinationCountryCode) {
            return NextResponse.json(
                { error: 'Destination country code is required' },
                { status: 400 }
            );
        }

        console.log(`[${new Date().toISOString()}] Processing FedEx ETD upload for tracking: ${trackingNumber}`);
        console.log(`[${new Date().toISOString()}] File: ${documentFile.name}, Size: ${documentFile.size}, Type: ${documentFile.type}`);

        // Step 1: Get FedEx OAuth token
        const accessToken = await getFedExAccessToken();

        // Step 2: Build the ETD metadata JSON
        const etdMetadata = {
            shipDocumentType: mapDocumentType(documentType),
            originCountryCode: originCountryCode,
            destinationCountryCode: destinationCountryCode,
            shipmentDate: shipDate || new Date().toISOString().split('T')[0],
            carrierCode: "FDXE",
            trackingNumber: trackingNumber,
            accountNumber: {
                value: FEDEX_ACCOUNT_NUMBER
            }
        };

        // Step 3: Create multipart form data for FedEx API
        const fedexFormData = new FormData();

        // Add the document metadata as JSON
        fedexFormData.append('document', JSON.stringify(etdMetadata));

        // Add the actual file - convert File to Blob with proper type
        const fileBuffer = await documentFile.arrayBuffer();
        const blob = new Blob([fileBuffer], { type: documentFile.type || 'application/pdf' });
        fedexFormData.append('attachment', blob, documentFile.name);

        console.log(`[${new Date().toISOString()}] Sending multipart request to FedEx ETD API`);

        // Step 4: Upload document to FedEx using multipart/form-data
        const response = await fetch(FEDEX_DOCUMENT_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'X-locale': 'en_US'
                // Don't set Content-Type - let fetch set it with boundary for multipart
            },
            body: fedexFormData
        });

        const responseText = await response.text();
        let responseData;

        try {
            responseData = JSON.parse(responseText);
        } catch {
            responseData = { rawResponse: responseText };
        }

        console.log(`[${new Date().toISOString()}] FedEx ETD upload response status: ${response.status}`);
        console.log(`[${new Date().toISOString()}] FedEx ETD upload response:`, JSON.stringify(responseData, null, 2));

        if (!response.ok) {
            const errorMessage = responseData?.errors?.[0]?.message ||
                responseData?.message ||
                'Failed to upload document to FedEx';
            throw new Error(errorMessage);
        }

        return NextResponse.json({
            success: true,
            message: 'Document uploaded successfully',
            trackingNumber: trackingNumber,
            documentType: documentType,
            data: responseData
        }, { status: 200 });

    } catch (error: any) {
        console.error(`[${new Date().toISOString()}] FedEx ETD upload error:`, error.message);

        return NextResponse.json(
            {
                error: 'Error uploading document to FedEx',
                details: error.message,
                timestamp: new Date().toISOString()
            },
            { status: 500 }
        );
    }
}

/**
 * Get content type based on file extension
 */
function getContentType(filename: string): string {
    const extension = filename.toLowerCase().split('.').pop();
    const contentTypes: Record<string, string> = {
        'pdf': 'application/pdf',
        'png': 'image/png',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'gif': 'image/gif',
        'tif': 'image/tiff',
        'tiff': 'image/tiff'
    };
    return contentTypes[extension || ''] || 'application/pdf';
}

/**
 * Map document type to FedEx document type codes
 */
function mapDocumentType(documentType: string): string {
    const documentTypeMap: Record<string, string> = {
        'COMMERCIAL_INVOICE': 'COMMERCIAL_INVOICE',
        'CERTIFICATE_OF_ORIGIN': 'CERTIFICATE_OF_ORIGIN',
        'PROFORMA_INVOICE': 'PRO_FORMA_INVOICE',
        'PACKING_LIST': 'PACKING_LIST',
        'OTHER': 'OTHER'
    };
    return documentTypeMap[documentType] || 'COMMERCIAL_INVOICE';
}

/**
 * Obtains an OAuth access token from the FedEx API
 */
async function getFedExAccessToken(): Promise<string> {
    try {
        const params = new URLSearchParams();
        params.append('grant_type', 'client_credentials');
        params.append('client_id', FEDEX_CLIENT_ID);
        params.append('client_secret', FEDEX_CLIENT_SECRET);

        const response = await fetch(FEDEX_AUTH_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: params.toString()
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`FedEx authentication failed: ${JSON.stringify(errorData)}`);
        }

        const tokenData = await response.json();
        return tokenData.access_token;

    } catch (error: any) {
        console.error(`[${new Date().toISOString()}] FedEx OAuth error:`, error.message);
        throw new Error('Failed to authenticate with FedEx API');
    }
}
