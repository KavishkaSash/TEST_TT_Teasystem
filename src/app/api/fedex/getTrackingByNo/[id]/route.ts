// lib/fedexTracking.ts
import axios from 'axios';

// Function to get a FedEx token
async function getFedexToken() {
    try {
        const response = await axios.post('/api/fedex/auth');
        return response.data.access_token;
    } catch (error) {
        console.error('Failed to get FedEx authentication token:', error);
        throw new Error('Authentication failed');
    }
}

// Function to track a package
export async function trackFedexPackage(trackingNumber: string) {
    try {
        // First get the token
        const token = await getFedexToken();

        // Then make the tracking request
        const response = await axios.post(
            'https://apis-sandbox.fedex.com/track/v1/trackingnumbers',
            {
                includeDetailedScans: true,
                trackingInfo: [
                    {
                        trackingNumberInfo: {
                            trackingNumber: trackingNumber
                        }
                    }
                ]
            },
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error tracking FedEx package:', error);
        throw error;
    }
}