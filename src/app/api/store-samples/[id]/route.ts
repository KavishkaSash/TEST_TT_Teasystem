
import { apiClient } from '@/lib/serverApiClient'
import { NextResponse } from 'next/server'


// GET /api/sample/:id
export async function GET(request: Request,
  { params }: { params: { id: number } },) {
  const { id } = params;

  try {
    const response = await apiClient({
      url: `/sample-tracker/sample-request/line/${id}`,
      method: 'GET',
    });

    return NextResponse.json(response.data);
  } catch (err) {
    console.error('Error fetching sample by ID:', err);
    return NextResponse.json({ error: 'Error fetching sample by ID' }, { status: 500 });
  }
}

// Update store samples
export async function PUT(req: Request) {
  const { searchParams } = new URL(req.url);
  const id2 = searchParams.get('id');
  console.log(id2)
  const data = await req.json();
  const id = data.id;
  try {
    const response = await apiClient({
      url: `/api/sample-tracker/sample-request/line/${id}`,
      method: 'PUT',
      data: data
    });


    return NextResponse.json(response.data);
  } catch (err) {
    return NextResponse.json({ error: 'An error occurred while updating the samples.' }, { status: 500 });
  }
}
