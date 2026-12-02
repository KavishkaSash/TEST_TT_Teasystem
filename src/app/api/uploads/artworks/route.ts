import { NextRequest, NextResponse } from 'next/server';

// Odoo request utility
const ODOO_BASE_URL = process.env.SERVER_API_BASE_URL || 'http://localhost:8069';
const SERVER_API_KEY = process.env.SERVER_API_KEY || '';

async function odooRequest(endpoint: string, options: RequestInit = {}) {
  const url = `${ODOO_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${SERVER_API_KEY}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.details || `HTTP ${response.status}: ${response.statusText}`,
    );
  }

  return response.json();
}

export async function POST(request: NextRequest) {
  try {
    // Parse FormData from the request
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const data = formData.get('data') as string | null;

    if (!file || !data) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: file and data are required',
        },
        { status: 400 },
      );
    }

    // Parse the JSON data field
    let metadata;
    try {
      metadata = JSON.parse(data);
    } catch (err) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid data format: data must be valid JSON',
        },
        { status: 400 },
      );
    }

    // Prepare the body for the Odoo request
    const odooBody = new FormData();
    odooBody.append('file', file);
    odooBody.append('data', JSON.stringify(metadata));

    // Forward the request to your Odoo controller using odooRequest
    const response = await odooRequest('/artworks', {
      method: 'POST',
      body: odooBody,
      // Note: We don't set 'Content-Type' header for FormData, as the browser sets it automatically with the correct boundary
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error creating artwork:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create artwork',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}