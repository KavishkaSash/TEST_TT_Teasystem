import { ApiclientConfig, FedexapiClient } from '@/lib/serverApiClient'
import axios from 'axios'

/**
 * Get an authentication token for FedEx API
 * Works in both server-side and client-side contexts
 */
export async function getFedexToken() {
    try {
        // Check if we're in a browser environment
        const isBrowser = typeof window !== 'undefined'

        let url: string

        if (isBrowser) {
            // Client-side: Use relative URL
            url = '/api/fedex/auth'
        } else {
            // Server-side: Use absolute URL
            const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
            url = `${baseUrl}/api/fedex/auth`
        }

        // Always request a fresh token
        const response = await axios.post(url)
        return response.data.access_token
    } catch (error) {
        console.error(`[${new Date().toISOString()}] Failed to get FedEx token:`, error)
        throw new Error('Unable to authenticate with FedEx API')
    }
}

/**
 * A wrapper function for FedEx API calls that handles authentication
 * Used primarily in server-side contexts
 */
export async function callFedexApi(config: ApiclientConfig) {
    try {
        const token = await getFedexToken()

        return await FedexapiClient({
            ...config,
            headers: {
                ...config.headers,
                'Authorization': `Bearer ${token}`
            }
        })
    } catch (error) {
        console.error(`[${new Date().toISOString()}] Error calling FedEx API:`, error)
        throw error
    }
}

/**
 * Hook-compatible authentication helper
 * Can be used with the client-side hooks
 */
export const getFedexAuthHeader = async () => {
    try {
        const token = await getFedexToken()
        return {
            'Authorization': `Bearer ${token}`
        }
    } catch (error) {
        console.error(`[${new Date().toISOString()}] Error getting FedEx auth header:`, error)
        throw error
    }
}
