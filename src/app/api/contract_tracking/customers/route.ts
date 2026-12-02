import { apiClient } from '@/lib/serverApiClient';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const CATEGORY_KEY = /^[a-z0-9_-]{1,64}$/i;
const STATUSES = ['open', 'completed', 'invoiced', 'all'];

function customerOptions(payload: unknown) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return null;

  const record = payload as Record<string, unknown>;
  if (Array.isArray(record.data)) return record.data;
  if (Array.isArray(record.customers)) return record.customers;

  if (record.data && typeof record.data === 'object') {
    const nested = record.data as Record<string, unknown>;
    if (Array.isArray(nested.customers)) return nested.customers;
    if (Array.isArray(nested.data)) return nested.data;
  }

  return null;
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const category = sp.get('category') ?? 'all';
  const status = sp.get('status')?.trim() || 'open';

  if (!CATEGORY_KEY.test(category) || !STATUSES.includes(status)) {
    return NextResponse.json({ error: 'Invalid filter.' }, { status: 400 });
  }

  try {
    const params: Record<string, string> = { status };
    if (category !== 'all') params.category = category;

    const response = await apiClient({
      url: '/contract_tracking/customers',
      method: 'GET',
      params,
    });

    const options = customerOptions(response.data);
    if (!options || !options.every(
      (customer) =>
        customer &&
        typeof customer === 'object' &&
        Number.isSafeInteger((customer as Record<string, unknown>).id) &&
        typeof (customer as Record<string, unknown>).name === 'string',
    )) {
      return NextResponse.json(
        { error: 'The customer list returned an invalid response.' },
        { status: 502 },
      );
    }

    return NextResponse.json(options);
  } catch {
    return NextResponse.json(
      { error: 'An error occurred while fetching contract tracking customers.' },
      { status: 500 },
    );
  }
}
