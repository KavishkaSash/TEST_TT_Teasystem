import { apiClient } from '@/lib/serverApiClient';
import { NextResponse } from 'next/server';

// Update specific blend sample by ID
export async function PUT(req: Request, { params }: { params: { id: string } }) {
    const data = await req.json();
    const blendId = params.id;

    try {
        const response = await apiClient({
            url: `/sample-requests/${blendId}`,
            method: 'PUT',
            data: data
        });
        return NextResponse.json(response.data);
    } catch (err) {
        console.log('Error updating blend sample:', err);
        return NextResponse.json(
            { error: 'An error occurred while updating the blend sample.' },
            { status: 500 }
        );
    }
}
