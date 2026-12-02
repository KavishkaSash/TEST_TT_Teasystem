import { apiClient } from '@/lib/serverApiClient';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

interface CategoryOption {
  key: string;
  label: string;
}

const STATUSES = ['open', 'completed', 'invoiced', 'all'];

const toLabel = (key: string) => key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

function pickList(payload: unknown): unknown[] | null {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return null;
  const record = payload as Record<string, unknown>;
  if (Array.isArray(record.data)) return record.data;
  if (Array.isArray(record.categories)) return record.categories;
  return null;
}

// Accepts strings, or objects with key/id/value/code and label/name/title
function normalize(item: unknown): CategoryOption | null {
  if (typeof item === 'string' && item.trim()) {
    return { key: item.trim(), label: toLabel(item.trim()) };
  }
  if (!item || typeof item !== 'object') return null;
  const o = item as Record<string, unknown>;
  const rawKey = o.key ?? o.id ?? o.value ?? o.code ?? o.name;
  if (typeof rawKey !== 'string' && typeof rawKey !== 'number') return null;
  const key = String(rawKey);
  const rawLabel = o.label ?? o.name ?? o.title;
  return { key, label: typeof rawLabel === 'string' && rawLabel ? rawLabel : toLabel(key) };
}

// Get the contract tracking categories (divisions) used by the category filter
export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get('status') ?? 'open';
  if (!STATUSES.includes(status)) {
    return NextResponse.json({ error: 'Invalid filter.' }, { status: 400 });
  }

  try {
    const response = await apiClient({
      url: '/contract_tracking/categories',
      method: 'GET',
      params: { status },
    });

    const list = pickList(response.data);
    const options = list?.map(normalize);
    if (!options || options.some((o) => o === null)) {
      return NextResponse.json(
        { error: 'The category list returned an invalid response.' },
        { status: 502 },
      );
    }

    return NextResponse.json(options);
  } catch {
    return NextResponse.json(
      { error: 'An error occurred while fetching contract tracking categories.' },
      { status: 500 },
    );
  }
}
