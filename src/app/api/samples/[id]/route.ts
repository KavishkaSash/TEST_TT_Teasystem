
import { apiClient } from '@/lib/serverApiClient'
import { NextResponse } from 'next/server'


// GET /api/sample/:id
export async function GET(request: Request,
  { params }: { params: { id: number } },) {
  const { id } = params;

  try {
    const response = await apiClient({
      url: `/api/sample-tracker/sample-request/${id}`,
      method: 'GET',
    });

    return NextResponse.json(response.data);
  } catch (err) {
    console.error('Error fetching sample by ID:', err);
    return NextResponse.json({ error: 'Error fetching sample by ID' }, { status: 500 });
  }
}

//GET /api/blend-samples/:id
export async function GETBlendSample(request: Request,
  { params }: { params: { id: number } },) {
  const { id } = params;
  try {
    const response = await apiClient({
      url: `/api/sample-tracker/sample-request${id}`,
      method: 'GET',
    });
    return NextResponse.json(response.data);
  } catch (err) {
    console.error('Error fetching blend sample by ID:', err);
    return NextResponse.json({ error: 'Error fetching blend sample by ID' }, { status: 500 });
  }
}

// Update samples
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  console.log("Sample ID:", id);

  try {
    const data = await req.json();
    console.log("Request payload:", data);

    if (!data || typeof data !== 'object') {
      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 }
      );
    }

    if (!id || isNaN(Number(id))) {
      return NextResponse.json(
        { error: 'Invalid sample ID' },
        { status: 400 }
      );
    }

    console.log("Making API call to external service...");
    const response = await apiClient({
      url: `/api/sample-tracker/sample-request/${id}`,
      method: 'PUT',
      data: data
    });

    return NextResponse.json(response.data);

  } catch (error) {
    console.error("API Error:", error);

    // Type assertion approach
    const err = error as any;

    if (err.response) {
      // Axios error with response
      console.error("Response status:", err.response.status);
      console.error("Response data:", err.response.data);

      return NextResponse.json(
        {
          error: 'External API error',
          message: err.response.data?.message || err.message,
          status: err.response.status
        },
        { status: err.response.status }
      );
    } else if (err.request) {
      // Axios error without response
      console.error("No response received");
      return NextResponse.json(
        { error: 'No response from external API' },
        { status: 503 }
      );
    } else {
      console.error("Error message:", err.message);
      return NextResponse.json(
        { error: 'Server error', message: err.message || 'Unknown error' },
        { status: 500 }
      );
    }
  }
}
