import { apiClient } from '@/lib/serverApiClient';
import { NextResponse } from 'next/server';

// Get tea standards
export async function GET() {
    try {
        const response = await apiClient({
            url: '/sample-tracker/products',
            method: 'GET',
        });
        return NextResponse.json(response.data);
    } catch (err) {
        return NextResponse.json({ error: 'An error occurred while fetching tea standards.' }, { status: 500 });
    }
}
