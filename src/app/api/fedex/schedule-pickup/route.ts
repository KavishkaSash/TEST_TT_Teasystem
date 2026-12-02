import { NextRequest, NextResponse } from 'next/server';

// FedEx API configuration
const FEDEX_API_BASE_URL = process.env.FEDEX_API_BASE_URL // Use sandbox for non-production
const FEDEX_AUTH_URL = `${FEDEX_API_BASE_URL}/oauth/token`;
const FEDEX_PICKUP_URL = `${FEDEX_API_BASE_URL}/pickup/v1/pickups`;

// Your FedEx credentials - in production, use environment variables
const FEDEX_CLIENT_ID = process.env.FEDEX_CLIENT_ID!;
const FEDEX_CLIENT_SECRET = process.env.FEDEX_CLIENT_SECRET!;
const FEDEX_ACCOUNT_NUMBER = process.env.FEDEX_ACCOUNT_NUMBER!;

/**
 * Route handler for scheduling FedEx pickups
 */
export async function POST(request: NextRequest) {
    try {
        // Parse the incoming request body and send directly to FedEx
        const pickupData = await request.json();

        // Step 1: Get FedEx OAuth token
        const accessToken = await getFedExAccessToken();

        // Step 2: Send the JSON data directly to FedEx without transformation
        const { response: pickupResponse, warnings } = await createFedExPickup(pickupData, accessToken);

        // Log successful response with any warnings
        // Extract confirmation number and other important data from FedEx response
        const confirmationNumber = pickupResponse.output?.confirmationNumber;
        const pickupId = pickupResponse.output?.pickupId || confirmationNumber;

        // Structure the response to match what the frontend expects
        const structuredResponse = {
            success: true,
            message: "FedEx pickup scheduled successfully",
            confirmationNumber: confirmationNumber,
            pickupId: pickupId,
            data: pickupResponse, // Keep original response for reference
            warnings: warnings
        };

        return NextResponse.json(structuredResponse, { status: 200 });

    } catch (error: any) {
        // Parse and handle FedEx specific errors
        const errorMessage = parseFedExError(error);

        // Log the error with details
        console.error(`[${new Date().toISOString()}] FedEx pickup API error:`, errorMessage);

        // Return an appropriate error response with more details
        return NextResponse.json(
            {
                error: "Error scheduling FedEx pickup. Please try again.",
                details: errorMessage,
                timestamp: new Date().toISOString()
            },
            { status: 500 }
        );
    }
}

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
 * Schedules a pickup with FedEx using the provided access token
 * Returns both the response and any warnings
 */
async function createFedExPickup(pickupData: any, accessToken: string): Promise<{ response: any, warnings: any[] }> {
    try {
        // Make the API call to schedule the pickup
        const response = await fetch(FEDEX_PICKUP_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`
            },
            body: JSON.stringify(pickupData)
        });

        // Get the response data
        const responseData = await response.json();

        // Array to collect warnings
        const warnings: any[] = [];

        // Check for critical errors that should stop the process
        if (!response.ok || (responseData.errors && responseData.errors.length > 0)) {
            throw new Error(`FedEx pickup scheduling failed: ${JSON.stringify(responseData)}`);
        }

        // Check for warnings in the pickup response
        if (responseData.output?.alerts && responseData.output.alerts.length > 0) {
            for (const alert of responseData.output.alerts) {
                if (alert.alertType === "WARNING") {
                    // Pass through the complete alert object without any formatting
                    warnings.push(alert);
                }
            }
        }

        return { response: responseData, warnings };

    } catch (error: any) {
        console.error(`[${new Date().toISOString()}] FedEx pickup scheduling error:`, error.message);
        throw error; // Re-throw to be handled by the main error handler
    }
}

/**
 * Parses FedEx warning codes to provide more meaningful messages
 */
function parseWarningCode(code: string, defaultMessage: string): string {
    const warningMessages: Record<string, string> = {
        'PICKUP.ADDRESS.INVALID': 'The pickup address is invalid or incomplete. Please verify the pickup address.',
        'PICKUP.TIME.INVALID': 'The pickup time is invalid. Please select a valid pickup time.',
        'PICKUP.DATE.INVALID': 'The pickup date is invalid. Please select a valid future date.',
        'PICKUP.LOCATION.UNAVAILABLE': 'Pickup service is not available at this location.',
        'PICKUP.CUTOFF.EXCEEDED': 'The pickup request exceeds the cutoff time for same-day scheduling.',
        'PICKUP.ACCOUNT.INVALID': 'There is an issue with the account information for pickup scheduling.',
        'PICKUP.GENERAL.WARNING': 'FedEx has issued a general warning about this pickup request.'
    };

    return warningMessages[code] || `${code}: ${defaultMessage || 'Warning message not available'}`;
}

/**
 * Parses FedEx specific errors to provide more meaningful messages
 */
function parseFedExError(error: any): string {
    try {
        // Check if the error message contains a JSON string with FedEx error details
        if (error.message && error.message.includes('FedEx pickup scheduling failed:')) {
            const errorJson = error.message.split('FedEx pickup scheduling failed:')[1].trim();
            const fedexError = JSON.parse(errorJson);

            // Extract the specific error codes and messages
            if (fedexError.errors && fedexError.errors.length > 0) {
                const errorDetails = fedexError.errors.map((err: any) => {
                    // Handle known error codes with custom messages
                    if (err.code === 'PICKUP.ACCOUNTNUMBER.UNAUTHORIZED') {
                        return 'The FedEx account number is unauthorized or invalid for pickup scheduling.';
                    } else if (err.code === 'INVALID.INPUT.EXCEPTION') {
                        return 'Invalid pickup data. Please check the pickup information and ensure all required fields are provided correctly.';
                    } else if (err.code === 'PICKUP.ADDRESS.REQUIRED') {
                        return 'Pickup address is required. Please provide a valid pickup address.';
                    } else if (err.code === 'PICKUP.DATE.REQUIRED') {
                        return 'Pickup date is required. Please provide a valid pickup date.';
                    } else if (err.code === 'PICKUP.TIME.REQUIRED') {
                        return 'Pickup time is required. Please provide a valid pickup time.';
                    } else if (err.code === 'PICKUP.CONTACT.REQUIRED') {
                        return 'Pickup contact information is required. Please provide contact details.';
                    } else if (err.code === 'PICKUP.SERVICE.UNAVAILABLE') {
                        return 'Pickup service is not available in this area or for this account.';
                    } else if (err.code === 'PICKUP.AUTHORIZATION.FAILED') {
                        return 'Pickup authorization failed. Please check your account permissions.';
                    }
                    return `${err.code}: ${err.message || 'Unknown pickup error'}`;
                }).join('; ');

                return `FedEx Pickup API Error: ${errorDetails} (Transaction ID: ${fedexError.transactionId || 'unknown'})`;
            }
        }

        // Default error message if we can't parse a more specific one
        return error.message || 'Unknown FedEx pickup API error';
    } catch (parseError) {
        // If there's an error parsing the error, return the original error message
        return error.message || 'Unknown FedEx pickup API error';
    }
}
