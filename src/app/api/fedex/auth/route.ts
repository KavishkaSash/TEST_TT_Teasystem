import { ApiclientConfig, FedexapiClient } from '@/lib/serverApiClient'
import axios from 'axios'

/**
 * Format the current date and time in UTC as YYYY-MM-DD HH:MM:SS
 */
function getCurrentUTCDateTime(): string {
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
 * Get an authentication token for FedEx API
 * Works in both server-side and client-side contexts
 */
export async function getFedexToken() {
    const timestamp = getCurrentUTCDateTime();
    const username = "KavishkaSashmitha";

    console.log(`[${timestamp}] ${username}: Requesting FedEx authentication token`);

    try {
        // Check if we're in a browser environment
        const isBrowser = typeof window !== 'undefined';

        let url: string;

        if (isBrowser) {
            // Client-side: Use relative URL
            url = '/api/fedex/auth';
        } else {
            // Server-side: Use absolute URL
            const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
            url = `${baseUrl}/api/fedex/auth`;
        }

        // Always request a fresh token with detailed error handling
        const response = await axios.post(url, {
            // Add any necessary parameters for auth endpoint
            timestamp: timestamp,
            username: username
        });

        // Validate the token response
        if (!response.data.access_token) {
            console.error(`[${timestamp}] ${username}: FedEx auth response missing access_token`);
            throw new Error('Invalid authentication response from FedEx auth endpoint');
        }

        console.log(`[${timestamp}] ${username}: Successfully obtained FedEx authentication token`);
        return response.data.access_token;
    } catch (error: any) {
        console.error(`[${timestamp}] ${username}: Failed to get FedEx token:`, error.message);

        // Log additional error details if available
        if (error.response) {
            console.error(`[${timestamp}] ${username}: Auth response status:`, error.response.status);
            console.error(`[${timestamp}] ${username}: Auth response data:`, error.response.data);
        }

        throw new Error('Unable to authenticate with FedEx API');
    }
}

/**
 * A wrapper function for FedEx API calls that handles authentication
 * Used primarily in server-side contexts
 */
export async function callFedexApi(config: ApiclientConfig) {
    const timestamp = getCurrentUTCDateTime();
    const username = "KavishkaSashmitha";

    try {
        const token = await getFedexToken();

        // Log the request being made
        console.log(`[${timestamp}] ${username}: Calling FedEx API endpoint: ${config.url || 'unknown endpoint'}`);

        const result = await FedexapiClient({
            ...config,
            headers: {
                ...config.headers,
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log(`[${timestamp}] ${username}: FedEx API call successful`);
        return result;
    } catch (error: any) {
        console.error(`[${timestamp}] ${username}: Error calling FedEx API:`, error.message);

        // Log additional error details if available
        if (error.response) {
            console.error(`[${timestamp}] ${username}: Response status:`, error.response.status);
            console.error(`[${timestamp}] ${username}: Response data:`, error.response.data);
        }

        throw error;
    }
}

/**
 * Hook-compatible authentication helper
 * Can be used with the client-side hooks
 */
export const getFedexAuthHeader = async () => {
    const timestamp = getCurrentUTCDateTime();
    const username = "KavishkaSashmitha";

    try {
        const token = await getFedexToken();

        console.log(`[${timestamp}] ${username}: Created FedEx auth header for client request`);

        return {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };
    } catch (error: any) {
        console.error(`[${timestamp}] ${username}: Error getting FedEx auth header:`, error.message);
        throw error;
    }
}
