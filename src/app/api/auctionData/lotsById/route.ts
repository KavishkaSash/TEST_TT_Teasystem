import { apiClient } from '@/lib/serverApiClient';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic'

// Get All Auction data
export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
        return NextResponse.json(
            { error: 'Lot id is required.' },
            { status: 400 },
        )
    }

    try {
        const response = await apiClient({
            url: `/tea/lot/packages/${id}`,
            method: 'GET',
        });

        return NextResponse.json(response.data);
    } catch (err) {
        return NextResponse.json({ error: 'An error occurred while fetching data.' }, { status: 500 });
    }
}
