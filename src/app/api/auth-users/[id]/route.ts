import { NextResponse } from 'next/server'

const MESSAGE =
  'Supabase role assignment has been replaced by Microsoft Entra ID group-based access.'

export async function PUT() {
  return NextResponse.json({ error: MESSAGE }, { status: 410 })
}
