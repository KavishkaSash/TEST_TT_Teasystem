import { apiClient } from '@/lib/serverApiClient';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Get the per-SKU (order line) stage breakdown for one contract by order_id, or for
// contracts matching a partial contract_no. order_id wins when both are sent.
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const orderId = sp.get('order_id');
  const contractNo = sp.get('contract_no')?.trim();

  const params: Record<string, string> = {};
  if (orderId !== null) {
    if (!/^\d+$/.test(orderId) || Number(orderId) <= 0) {
      return NextResponse.json({ error: 'Invalid order ID.' }, { status: 400 });
    }
    params.order_id = orderId;
  } else if (contractNo) {
    params.contract_no = contractNo;
  } else {
    return NextResponse.json({ error: 'order_id or contract_no is required.' }, { status: 400 });
  }

  try {
    const response = await apiClient({
      url: '/contract_tracking/sku_stages',
      method: 'GET',
      params,
    });

    return NextResponse.json(response.data);
  } catch {
    return NextResponse.json(
      { error: 'An error occurred while fetching contract SKU stages.' },
      { status: 500 },
    );
  }
}
