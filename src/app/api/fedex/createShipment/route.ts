import { NextRequest, NextResponse } from 'next/server';

// FedEx API configuration
const FEDEX_API_BASE_URL = process.env.FEDEX_BASE_URL!; // Use sandbox for non-production
const FEDEX_AUTH_URL = `${FEDEX_API_BASE_URL}/oauth/token`;
const FEDEX_SHIPMENT_URL = `${FEDEX_API_BASE_URL}/ship/v1/shipments`;

// Your FedEx credentials - in production, use environment variables
const FEDEX_CLIENT_ID = process.env.FEDEX_CLIENT_ID!;
const FEDEX_CLIENT_SECRET = process.env.FEDEX_CLIENT_SECRET!;
const FEDEX_ACCOUNT_NUMBER = process.env.FEDEX_ACCOUNT_NUMBER!;

/**
 * Route handler for creating FedEx shipments
 */
export async function POST(request: NextRequest) {
    try {
        // Parse the incoming request body and send directly to FedEx
        const shipmentData = await request.json();

        // Inject the FedEx account number from environment variables if not present or empty
        if (!shipmentData.accountNumber?.value || shipmentData.accountNumber.value === '' || shipmentData.accountNumber.value === 'undefined') {
            shipmentData.accountNumber = {
                value: FEDEX_ACCOUNT_NUMBER
            };
        }

        // Also ensure duties payment account number is set
        if (shipmentData.requestedShipment?.customsClearanceDetail?.dutiesPayment?.payor?.responsibleParty?.accountNumber) {
            const dutyAccountNum = shipmentData.requestedShipment.customsClearanceDetail.dutiesPayment.payor.responsibleParty.accountNumber.value;
            if (!dutyAccountNum || dutyAccountNum === '' || dutyAccountNum === 'undefined') {
                shipmentData.requestedShipment.customsClearanceDetail.dutiesPayment.payor.responsibleParty.accountNumber.value = FEDEX_ACCOUNT_NUMBER;
            }
        }

        // Step 1: Get FedEx OAuth token
        const accessToken = await getFedExAccessToken();

        // Step 2: Send the JSON data directly to FedEx without transformation
        const { response: shipmentResponse, warnings } = await createFedExShipment(shipmentData, accessToken);

        // Log successful response with any warnings
        // Extract tracking number and other important data from FedEx response
        const trackingNumber = shipmentResponse.output?.transactionShipments?.[0]?.masterTrackingNumber;
        const labelUrl = shipmentResponse.output?.transactionShipments?.[0]?.pieceResponses?.[0]?.packageDocuments?.[0]?.url;

        // Convert label URL to base64 if available
        let labelPdfBase64 = null;
        if (labelUrl) {
            try {
                labelPdfBase64 = await fetchPdfAsBase64(labelUrl, accessToken);
            } catch (error) {
                console.error(`[${new Date().toISOString()}] Failed to fetch label PDF:`, error);
                // Keep the URL as fallback
                labelPdfBase64 = labelUrl;
            }
        }

        // Structure the response to match what the frontend expects
        const structuredResponse = {
            success: true,
            message: "FedEx shipment created successfully",
            trackingNumber: trackingNumber,
            shipmentId: trackingNumber, // Use tracking number as shipment ID for FedEx
            downloadUrl: labelUrl, // Keep original URL for reference
            labelPdf: labelPdfBase64,
            invoicePdf: null,
            data: shipmentResponse,
            warnings: warnings
        };

        return NextResponse.json(structuredResponse, { status: 200 });

    } catch (error: any) {
        // Parse and handle FedEx specific errors
        const errorMessage = parseFedExError(error);

        // Log the error with details
        console.error(`[${new Date().toISOString()}] FedEx API error:`, errorMessage);

        // Return an appropriate error response with more details
        return NextResponse.json(
            {
                error: "Error creating FedEx shipment. Please try again.",
                details: errorMessage,
                timestamp: new Date().toISOString()
            },
            { status: 500 }
        );
    }
}

/**
 * Fetches a PDF from FedEx URL and converts it to base64
 * @param url - The FedEx document URL
 * @param accessToken - The FedEx access token for authorization
 * @returns Promise<string> - Base64 encoded PDF data
 */
async function fetchPdfAsBase64(url: string, accessToken: string): Promise<string> {
    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Accept': 'application/pdf'
            }
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch PDF: ${response.status} ${response.statusText}`);
        }

        // Get the PDF as array buffer
        const arrayBuffer = await response.arrayBuffer();

        // Convert to base64
        const base64 = Buffer.from(arrayBuffer).toString('base64');
        return base64;

    } catch (error: any) {
        console.error(`[${new Date().toISOString()}] Error fetching PDF as base64:`, error.message);
        throw error;
    }
}

// Removed validation and transformation functions - sending JSON data directly to FedEx

/**
 * Obtains an OAuth access token from the FedEx API
 */
async function getFedExAccessToken(): Promise<string> {
    try {
        // Prepare the request for OAuth token
        const params = new URLSearchParams();
        params.append('grant_type', 'client_credentials');
        params.append('client_id', FEDEX_CLIENT_ID);
        params.append('client_secret', FEDEX_CLIENT_SECRET);
        // Make the request to get the token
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

/**
 * Creates a shipment with FedEx using the provided access token
 * Returns both the response and any warnings
 */
async function createFedExShipment(shipmentData: any, accessToken: string): Promise<{ response: any, warnings: any[] }> {
    try {
        // Make the API call to create the shipment
        const response = await fetch(FEDEX_SHIPMENT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`
            },
            body: JSON.stringify(shipmentData)
        });

        // Get the response data
        const responseData = await response.json();

        // Array to collect warnings
        const warnings: any[] = [];

        // Check for critical errors that should stop the process
        if (!response.ok || (responseData.errors && responseData.errors.length > 0)) {
            throw new Error(`FedEx shipment creation failed: ${JSON.stringify(responseData)}`);
        }

        // Check for warnings in the transaction shipments
        if (responseData.output?.transactionShipments) {
            for (const shipment of responseData.output.transactionShipments) {
                if (shipment.alerts && shipment.alerts.length > 0) {
                    for (const alert of shipment.alerts) {
                        if (alert.alertType === "WARNING") {
                            // Pass through the complete alert object without any formatting
                            warnings.push(alert);
                        }
                    }
                }
            }
        }

        return { response: responseData, warnings };

    } catch (error: any) {
        console.error(`[${new Date().toISOString()}] FedEx shipment creation error:`, error.message);
        throw error; // Re-throw to be handled by the main error handler
    }
}

/**
 * Parses FedEx warning codes to provide more meaningful messages
 */
function parseWarningCode(code: string, defaultMessage: string): string {
    const warningMessages: Record<string, string> = {
        'RECIPIENT.ADDRESSPOSTALCODEANDCITY.MISMATCH': 'The postal code and city in the recipient address do not match. Please verify the address.',
        'SHIP.DESTINATION.POSTALCITY.MISMATCH': 'The destination postal code and city do not match. Please verify the destination address.',
        'CITY.REQUIRED': 'City is required but was not provided or is invalid.',
        'STATE.REQUIRED': 'State/Province is required but was not provided or is invalid.',
        'CITY.STATE.MISMATCH': 'The city and state/province do not match. Please verify the address.',
        'SHIP.INTERNATIONAL.DOCUMENTATION.INCOMPLETE': 'The international shipment documentation is incomplete. Additional information may be required.',
        'SHIP.CUSTOMS.INVALID': 'There is an issue with the customs information. Please verify customs details.',
        'SHIP.ACCOUNT.INVALID': 'There is an issue with the account information. Please verify account details.',
        'SHIP.FEDEX.GENERAL.WARNING': 'FedEx has issued a general warning about this shipment.'
    };

    return warningMessages[code] || `${code}: ${defaultMessage || 'Warning message not available'}`;
}

/**
 * Parses FedEx specific errors to provide more meaningful messages
 */
function parseFedExError(error: any): string {
    try {
        // Check if the error message contains a JSON string with FedEx error details
        if (error.message && error.message.includes('FedEx shipment creation failed:')) {
            const errorJson = error.message.split('FedEx shipment creation failed:')[1].trim();
            const fedexError = JSON.parse(errorJson);

            // Extract the specific error codes and messages
            if (fedexError.errors && fedexError.errors.length > 0) {
                const errorDetails = fedexError.errors.map((err: any) => {
                    // Handle known error codes with custom messages
                    if (err.code === 'SHIPMENT.ACCOUNTNUMBER.UNAUTHORIZED') {
                        return 'The FedEx account number is unauthorized or invalid. Please verify your account credentials.';
                    } else if (err.code === 'INVALID.INPUT.EXCEPTION') {
                        return 'Invalid input data. Please check the shipment information and ensure all required fields are provided correctly.';
                    } else if (err.code === 'STREETLINE1.EMPTY') {
                        return 'Street address is required. Please provide a valid street address.';
                    } else if (err.code === 'CITY.EMPTY') {
                        return 'City is required. Please provide a valid city name.';
                    } else if (err.code === 'POSTALCODE.MISSING') {
                        return 'Postal code is required. Please provide a valid postal code.';
                    } else if (err.code === 'COUNTRY.MISSINGORINCORRECT') {
                        return 'Country code is missing or incorrect. Please provide a valid country code.';
                    } else if (err.code === 'SERVICE.NOTALLOWED') {
                        return 'The selected service type is not allowed for this shipment. Please select a different service type.';
                    } else if (err.code === 'SHIPMENT.INTERNATIONAL.MISSINGREQUIREDDATA') {
                        return 'Missing required data for international shipment. Please provide customs information.';
                    } else if (err.code === 'PERSON.NAME.INVALID') {
                        return 'The person name provided is invalid. Please use a valid name.';
                    }
                    return `${err.code}: ${err.message || 'Unknown error'}`;
                }).join('; ');

                return `FedEx API Error: ${errorDetails} (Transaction ID: ${fedexError.transactionId || 'unknown'})`;
            }
        }

        // Default error message if we can't parse a more specific one
        return error.message || 'Unknown FedEx API error';
    } catch (parseError) {
        // If there's an error parsing the error, return the original error message
        return error.message || 'Unknown FedEx API error';
    }
}
