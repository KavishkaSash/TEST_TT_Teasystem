import { dhlapiClient } from '@/lib/serverApiClient';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const data = await req.json();
        
        const response = await dhlapiClient({
            url: '/rate',
            method: 'POST',
            data: data,
            
        });

        return NextResponse.json(response.data);
    } catch (err: any) {
        console.error('DHL API Error:', {
            error: err.response?.data || err.message,
            status: err.response?.status
        });
        
        return NextResponse.json(
            { 
                error: 'Failed to get rates',
                details: err.response?.data || err.message 
            },
            { status: err.response?.status || 500 }
        );
    }
}