// app/api/download/artworks/[id]/route.ts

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

  return response;
}

function resolveArtworkUrl(fileUrl: string) {
  const resolvedUrl = new URL(fileUrl, ODOO_BASE_URL)

  if (
    resolvedUrl.protocol !== 'http:' &&
    resolvedUrl.protocol !== 'https:'
  ) {
    throw new Error('Unsupported artwork file URL protocol')
  }

  return resolvedUrl.toString()
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const artworkId = params.id;

    // Validate artwork ID
    if (!artworkId || isNaN(Number(artworkId))) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid artwork ID provided',
        },
        { status: 400 }
      );
    }

    // Step 1: Get artwork data to extract fileUrl
    const artworkResponse = await odooRequest(`/artworks/${artworkId}`, {
      method: 'GET',
    });

    const artworkData = await artworkResponse.json();
    
    // Check if artwork data exists and has fileUrl
    if (!artworkData.data || !artworkData.data.fileUrl) {
      return NextResponse.json(
        {
          success: false,
          error: 'Artwork file not found',
        },
        { status: 404 }
      );
    }

    // Step 2: Download the file from the fileUrl
    const fileResponse = await fetch(
      resolveArtworkUrl(artworkData.data.fileUrl),
    );
    
    if (!fileResponse.ok) {
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to download file from server',
        },
        { status: 500 }
      );
    }

    // Get the file data as a buffer
    const fileBuffer = await fileResponse.arrayBuffer();
    
    // Create response with the file data
    const downloadResponse = new NextResponse(fileBuffer);
    
    // Set headers based on artwork data
    if (artworkData.data.mimetype) {
      downloadResponse.headers.set('Content-Type', artworkData.data.mimetype);
    }
    
    if (artworkData.data.fileName) {
      downloadResponse.headers.set(
        'Content-Disposition', 
        `attachment; filename="${artworkData.data.fileName}"`
      );
    }
    
    return downloadResponse;

  } catch (error) {
    console.error('Error downloading artwork:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to download artwork',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
