import { dhlapiClient } from '@/lib/serverApiClient';
import { NextResponse } from 'next/server';

// Create Blend
export async function POST(req: Request) {
    const data = await req.json();

    try {
        const response = await dhlapiClient({
            url: '/shipment',
            method: 'POST',
            data: data
        });

        return NextResponse.json(response.data);
    } catch (err) {
        console.log(err);

        return NextResponse.json({ error: 'An error occurred while Creating Shipment.' }, { status: 500 });
    }
}