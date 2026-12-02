import { apiClient } from '@/lib/serverApiClient'
import { NextResponse } from 'next/server'


// GET /api/cost-sheets/:id
export async function GET(request: Request,
    { params }: { params: { id: number } },) {
    const { id } = params;

    try {
        const response = await apiClient({
            url: `/cost-sheets/${id}`,
            method: 'GET',
        });

        return NextResponse.json(response.data);
    } catch (err) {
        console.error('Error fetching sample by ID:', err);
        return NextResponse.json({ error: 'Error fetching sample by ID' }, { status: 500 });
    }
}

export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    const { id } = params;
    const data = await request.json();

    try {
        const response = await apiClient({
            url: `/cost-sheets/${id}`,
            method: 'PUT',
            data: data
        });

        console.log('Cost sheet updated successfully:', response.data);
        return NextResponse.json(response.data);
    } catch (err) {
        console.error('Error updating cost sheet:', err);
        return NextResponse.json({ error: 'An error occurred while updating the cost sheet.' }, { status: 500 });
    }
}
