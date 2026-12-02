import { apiClient } from '@/lib/serverApiClient';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const CATEGORY_KEY = /^[a-z0-9_-]{1,64}$/i;
const RISKS = ['', 'at_risk'];
const SHOWS = ['issues', 'all'];
const STATUSES = ['open', 'completed', 'invoiced', 'all'];
const PAYMENTS = ['full', 'partially', 'not paid', 'none'];
const SORTS = ['delivery_date', 'contract_no', 'customer', 'overdue_days'];
const DIRS = ['asc', 'desc'];
const ISSUE_CODES = ['overdue', 'material_shortage', 'blend_not_released'];

// Get contract tracking data (optionally filtered by category / risk)
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const category = sp.get('category') ?? 'all';
  const risk = sp.get('risk') ?? '';
  const customerId = sp.get('customer_id');
  const show = sp.get('show');
  const issue = sp.get('issue');
  const status = sp.get('status');
  const payment = sp.get('payment');
  const limit = sp.get('limit');
  const offset = sp.get('offset');
  const sort = sp.get('sort');
  const dir = sp.get('dir');

  if (
    !CATEGORY_KEY.test(category) ||
    !RISKS.includes(risk) ||
    (show !== null && !SHOWS.includes(show)) ||
    (status !== null && !STATUSES.includes(status)) ||
    (payment !== null && !PAYMENTS.includes(payment)) ||
    (sort !== null && !SORTS.includes(sort)) ||
    (dir !== null && !DIRS.includes(dir)) ||
    (limit !== null && !(/^\d+$/.test(limit) && Number(limit) >= 1 && Number(limit) <= 500)) ||
    (offset !== null && !/^\d+$/.test(offset)) ||
    (issue !== null && !issue.split(',').every((i) => ISSUE_CODES.includes(i)))
  ) {
    return NextResponse.json({ error: 'Invalid filter.' }, { status: 400 });
  }

  if (customerId !== null && (!/^\d+$/.test(customerId) || Number(customerId) <= 0)) {
    return NextResponse.json({ error: 'Invalid customer ID.' }, { status: 400 });
  }

  try {
    const params: Record<string, string> = {};
    if (category !== 'all') params.category = category;
    if (risk) params.risk = risk;
    if (customerId !== null) params.customer_id = customerId;
    if (show) params.show = show;
    if (issue) params.issue = issue;
    if (status) params.status = status;
    if (payment) params.payment = payment;
    if (limit) params.limit = limit;
    if (offset) params.offset = offset;
    if (sort) params.sort = sort;
    if (dir) params.dir = dir;

    const response = await apiClient({
      url: '/contract_tracking',
      method: 'GET',
      params,
    });

    return NextResponse.json(response.data);
  } catch {
    return NextResponse.json(
      { error: 'An error occurred while fetching contract tracking.' },
      { status: 500 },
    );
  }
}
