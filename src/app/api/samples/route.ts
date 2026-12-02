import { apiClient } from '@/lib/serverApiClient';
import { NextResponse } from 'next/server';

// Get samples
export async function GET() {
    try {
        const response = await apiClient({
            url: '/api/sample-tracker/sample-request',
            method: 'GET',
        });

        return NextResponse.json(response.data);
    } catch (err) {
        return NextResponse.json({ error: 'An error occurred while fetching samples.' }, { status: 500 });
    }
}


// Create samples
export async function POST(req: Request) {
    const data = await req.json();
    console.log(data);
    try {
        const response = await apiClient({
            url: '/api/sample-tracker/sample-request',
            method: 'POST',
            data: data
        });

        return NextResponse.json(response.data);
    } catch (err) {
        return NextResponse.json({ error: 'An error occurred while Creating samples.' }, { status: 500 });
    }
}


// Update samples
export async function PUT(req: Request) {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const data = await req.json();

    try {
        const response = await apiClient({
            url: `/api/sample-tracker/sample-request/${id}`,
            method: 'PUT',
            data: data
        });

        return NextResponse.json(response.data);
    } catch (err) {
        return NextResponse.json({ error: 'An error occurred while updating the samples.' }, { status: 500 });
    }
}


// Delete samples
export async function DELETE(req: Request) {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    try {
        const response = await apiClient({
            url: `/samples/${id}`,
            method: 'DELETE'
        });

        return NextResponse.json(response.data);
    } catch (err) {
        return NextResponse.json({ error: 'An error occurred while updating the samples.' }, { status: 500 });
    }
}
