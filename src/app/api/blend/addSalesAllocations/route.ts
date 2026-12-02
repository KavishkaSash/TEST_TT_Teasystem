import { apiClient } from '@/lib/serverApiClient';
import { NextResponse } from 'next/server';

// Get Blend data by id
export async function POST(req: Request) {
    const data = await req.json();

    try {
        const response = await apiClient({
            url: '/tea_blend/add_demand_line',
            method: 'POST',
            data: data
        });

        return NextResponse.json(response.data);
    } catch (err) {
        console.log(err);
        return NextResponse.json({ error: 'An error occurred while Adding Allocations.' }, { status: 500 });
    }
}
