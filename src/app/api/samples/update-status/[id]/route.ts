
//update status

import { apiClient } from '@/lib/serverApiClient'
import { NextApiRequest } from 'next'


import { NextResponse } from 'next/server'


export const dynamic = 'force-dynamic'

//update status
export async function PUT(req: Request, { params }: { params: { id: string } }) {
    const data = await req.json();
    const id = params.id;
    console.log(data);
    console.log(id);
    const status = data.status;
    try {
        const response = await apiClient({
            url: `/api/sample-tracker/sample-request/${id}/lines/bulk`,
            method: 'PUT',
            data: data
        })
        console.log(response.data)
        return NextResponse.json(response.data)
    } catch (err) {
        return NextResponse.json(
            { error: 'An error occurred while updating status.' },
            { status: 500 },
        )
    }
}
