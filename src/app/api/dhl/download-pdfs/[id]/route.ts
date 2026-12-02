import { NextRequest, NextResponse } from 'next/server';
import { createPdfResponse } from '../../../../../lib/dhlService';

type StoredPdfData = {
  base64Data: string
  filename: string
  expiresAt: number
}

const PDF_TTL_MS = 30 * 60 * 1000
const pdfStorage = new Map<string, StoredPdfData>()

function cleanupExpiredPdfData() {
  const now = Date.now()

  for (const [key, value] of pdfStorage.entries()) {
    if (value.expiresAt <= now) {
      pdfStorage.delete(key)
    }
  }
}

export function storePdfData(id: string, base64Data: string, filename: string) {
  if (!id || !base64Data || !filename) {
    return
  }

  cleanupExpiredPdfData()
  pdfStorage.set(id, {
    base64Data,
    filename,
    expiresAt: Date.now() + PDF_TTL_MS,
  })
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const shipmentId = params.id;
    cleanupExpiredPdfData()

    if (!shipmentId) {
      return NextResponse.json(
        { success: false, message: 'Shipment ID is required' },
        { status: 400 }
      );
    }

    // Look for stored PDF data
    const pdfData = pdfStorage.get(shipmentId);

    if (!pdfData) {
      return NextResponse.json(
        { success: false, message: 'PDF not found for this shipment' },
        { status: 404 }
      );
    }

    if (pdfData.expiresAt <= Date.now()) {
      pdfStorage.delete(shipmentId)
      return NextResponse.json(
        { success: false, message: 'PDF has expired for this shipment' },
        { status: 404 }
      )
    }

    const { base64Data, filename } = pdfData;

    if (!base64Data) {
      return NextResponse.json(
        { success: false, message: 'PDF data is empty' },
        { status: 404 }
      );
    }

    try {
      const pdfResponse = createPdfResponse(base64Data, filename);

      return new NextResponse(new Uint8Array(pdfResponse.buffer), {
        status: 200,
        headers: {
          ...pdfResponse.headers,
          'Cache-Control': 'no-store',
        }
      });
    } catch (error) {
      console.error('Error creating PDF response:', error);
      return NextResponse.json(
        { success: false, message: 'Failed to process PDF data', error: error instanceof Error ? error.message : 'Unknown error' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Download PDFs error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
