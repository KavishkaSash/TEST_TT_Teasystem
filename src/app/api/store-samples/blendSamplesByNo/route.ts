import { apiClient, dhlapiClient } from '@/lib/serverApiClient';
import { NextResponse } from 'next/server';
export const dynamic = "force-dynamic";

// Get Blend data by blend number
export async function GET(req: Request, { params }: { params: { blendNo: string } }) {
    if (!params.blendNo) {
        return NextResponse.json({ error: 'Blend number is required' }, { status: 400 });
    }

    console.log('Blend Sample No:', params.blendNo);

    try {
        // Use the correct endpoint format that matches your Postman request
        const response = await apiClient({
            url: `/sample-requests/by-blend?blend_no=${params.blendNo}`,
            method: 'GET'
        });

        console.log('API Response:', response.data);

        // Return the response data directly
        return NextResponse.json(response.data);
    } catch (err) {
        console.error('Error fetching blend sample:', err);
        return NextResponse.json({
            error: 'An error occurred while getting blend sample data.',

        }, { status: 500 });
    }
}