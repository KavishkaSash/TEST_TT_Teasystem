import { apiClient } from '@/lib/serverApiClient'
import { NextResponse } from 'next/server'
import { AxiosError } from 'axios'

export const dynamic = 'force-dynamic' // Ensures the route is not statically optimized

/**
 * Format the current UTC time as YYYY-MM-DD HH:MM:SS
 */
function getCurrentUTCDateTime(): string {
    // Get the current date and time in UTC
    const now = new Date();

    const year = now.getUTCFullYear();
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    const day = String(now.getUTCDate()).padStart(2, '0');

    const hours = String(now.getUTCHours()).padStart(2, '0');
    const minutes = String(now.getUTCMinutes()).padStart(2, '0');
    const seconds = String(now.getUTCSeconds()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * Log a message with timestamp and username
 */
function logWithContext(message: string, data?: any) {
    const timestamp = getCurrentUTCDateTime();
    const username = "KavishkaSashmitha";

    if (data) {
        console.log(`[${timestamp}] ${username}: ${message}`, data);
    } else {
        console.log(`[${timestamp}] ${username}: ${message}`);
    }
}

/**
 * Log an error with timestamp and username
 */
function logErrorWithContext(message: string, error: unknown) {
    const timestamp = getCurrentUTCDateTime();
    const username = "KavishkaSashmitha";

    console.error(`[${timestamp}] ${username}: ${message}`);

    // Type guard to check if error is an AxiosError
    if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as AxiosError;
        if (axiosError.response) {
            console.error(`[${timestamp}] ${username}: Response status:`, axiosError.response.status);
            console.error(`[${timestamp}] ${username}: Response data:`, axiosError.response.data);
        }
    }

    // Log the error message if available
    if (error instanceof Error) {
        console.error(`[${timestamp}] ${username}: Error details:`, error.message);
        console.error(`[${timestamp}] ${username}: Stack trace:`, error.stack);
    } else {
        console.error(`[${timestamp}] ${username}: Unknown error type:`, error);
    }
}

/**
 * Extract error message from unknown error
 */
function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
        return error.message;
    }
    return String(error);
}

/**
 * Get error status code
 */
function getErrorStatusCode(error: unknown): number {
    if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as AxiosError;
        return axiosError.response?.status || 500;
    }
    return 500;
}

/**
 * Make API request with retries
 */
async function makeApiRequestWithRetry(
    url: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
    maxRetries = 2,
    retryDelay = 1000
): Promise<any> {
    let lastError: unknown;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            if (attempt > 0) {
                logWithContext(`Retry attempt ${attempt}/${maxRetries} for ${url}`);
                // Wait before retry
                await new Promise(resolve => setTimeout(resolve, retryDelay));
            }

            const response = await apiClient({
                url,
                method,
            });

            return response;
        } catch (error) {
            lastError = error;
            const statusCode = getErrorStatusCode(error);

            // Only retry on 5xx errors or network errors
            if ((statusCode < 500 || statusCode >= 600) && statusCode !== 0) {
                logErrorWithContext(`Non-retriable error (${statusCode}) on attempt ${attempt + 1}/${maxRetries + 1}`, error);
                throw error;
            }

            if (attempt === maxRetries) {
                logErrorWithContext(`Final attempt ${attempt + 1}/${maxRetries + 1} failed`, error);
                throw error;
            }

            logErrorWithContext(`Attempt ${attempt + 1}/${maxRetries + 1} failed, will retry in ${retryDelay}ms`, error);
        }
    }

    // This should never be reached due to the throw in the loop
    throw lastError;
}

/**
 * GET /api/samples/tea-standards
 * Fetch tea standards with optional search parameter
 */
export async function GET(request: Request) {
    const timestamp = getCurrentUTCDateTime();
    const username = "KavishkaSashmitha";

    // Get search parameter from URL if provided
    const { searchParams } = new URL(request.url);
    const searchQuery = searchParams.get('search') || '';

    logWithContext(`Fetching tea standards with search: "${searchQuery}"`);

    try {
        // Build the backend API URL with the correct parameter name
        let apiUrl = '/api/sample-tracker/products';
        if (searchQuery) {
            apiUrl += `?name=${encodeURIComponent(searchQuery)}`;
        }

        logWithContext(`Making request to backend API: ${apiUrl}`);

        // Use the retry function
        const response = await makeApiRequestWithRetry(apiUrl, 'GET');

        // Check for empty response
        if (!response.data) {
            logWithContext('Received empty data from API', response);
            return NextResponse.json({
                success: true,
                data: [],
                meta: {
                    timestamp,
                    username,
                    query: searchQuery || null,
                    note: "Empty data received from backend API"
                }
            });
        }

        // Format the response to match expected structure
        const formattedResponse = {
            success: true,
            data: response.data?.data || response.data || [], // Handle different possible response structures
            meta: {
                timestamp,
                username,
                query: searchQuery || null
            }
        };

        logWithContext(`Successfully fetched ${formattedResponse.data.length} tea standards`);

        return NextResponse.json(formattedResponse);
    } catch (error: unknown) {
        logErrorWithContext('Error fetching tea standards', error);

        const statusCode = getErrorStatusCode(error);
        let errorMessage = 'An error occurred while fetching tea standards';

        // Customize error message based on status code
        if (statusCode === 503) {
            errorMessage = 'The tea standards service is temporarily unavailable. Please try again later.';
        } else if (statusCode === 404) {
            errorMessage = 'The tea standards endpoint could not be found.';
        } else if (statusCode === 0 || statusCode >= 500) {
            errorMessage = 'There was a server error while fetching tea standards. Please try again later.';
        }

        return NextResponse.json(
            {
                success: false,
                error: errorMessage,
                details: getErrorMessage(error),
                statusCode,
                meta: {
                    timestamp,
                    username,
                    query: searchQuery || null
                }
            },
            { status: statusCode === 0 ? 503 : statusCode } // Use 503 for network errors
        );
    }
}

/**
 * POST /api/samples/tea-standards
 * Create a new tea standard
 */
export async function POST(req: Request) {
    try {
        const data = await req.json()
        const response = await apiClient({
            url: '/api/sample-tracker/products/standard',
            method: 'POST',
            data,
        })
        return NextResponse.json(response.data)
    } catch (err) {
        console.error('Error creating tea standard:', err)
        return NextResponse.json(
            { error: 'An error occurred while creating Tea Standard.' },
            { status: 500 },
        )
    }
}
