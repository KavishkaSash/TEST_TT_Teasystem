import { apiClient } from "@/lib/serverApiClient";
import { NextResponse } from "next/server";


export async function GET(request: Request,
    { params }: { params: { id: number } },) {
    const { id } = params;

    try {
        const response = await apiClient({
            url: `/sample-tracker/sample-request/lines/by-blend/${id}`,
            method: 'GET',
        });

        return NextResponse.json(response.data);
    } catch (err) {
        console.error('Error fetching sample by ID:', err);
        return NextResponse.json({ error: 'Error fetching sample by ID' }, { status: 500 });
    }
}
