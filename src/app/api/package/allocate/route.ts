import { apiClient } from '@/lib/serverApiClient';
import { NextResponse } from 'next/server';

// Allocate Package
export async function POST(req: Request) {
    const data = await req.json();
    
    try {
        // Get external user email from middleware-added header
        const externalUserEmail = req.headers.get('X-External-User-Email') || 'unknown';
        
        console.log('Allocating packages for hello user:', externalUserEmail);
        
        const response = await apiClient({
            url: '/tea/package/allocate',
            method: 'POST',
            data: data,
            headers: {
                            'Content-Type': 'application/json',
                            'X-External-User-Email': externalUserEmail,
                        },
        });


        
        return NextResponse.json(response.data);
    } catch (err: any) {
        console.error('Allocation error:', err);
        return NextResponse.json({ 
            error: err.response?.data?.results?.[0]?.error || 
                   err.message || 
                   'An error occurred while Adding Allocations.' 
        }, { 
            status: err.response?.status || 500 
        });
    }
}