import { apiClient } from '@/lib/serverApiClient';
import { NextResponse } from 'next/server';

// Get store samples with location parameter
export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const location = searchParams.get('location') || 'o2'; // Default to 'o2' if not specified

        let url = '/api/sample-tracker/sample-request/lines';

        // Handle different location cases
        if (location === 'all') {
            // Don't add location parameter for 'all'
            url = '/api/sample-tracker/sample-request/lines';
        } else {
            // Add specific location parameter
            url = `/api/sample-tracker/sample-request/lines?location=${location}`;
        }

        const response = await apiClient({
            url: url,
            method: 'GET',
        });

        return NextResponse.json(response.data);
    } catch (err) {
        return NextResponse.json({ error: 'An error occurred while fetching samples.' }, { status: 500 });
    }
}

// Delete store samples
export async function DELETE(req: Request) {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    try {
        const response = await apiClient({
            url: `/store-samples/${id}`,
            method: 'DELETE'
        });

        return NextResponse.json(response.data);
    } catch (err) {
        return NextResponse.json({ error: 'An error occurred while updating the samples.' }, { status: 500 });
    }
}
