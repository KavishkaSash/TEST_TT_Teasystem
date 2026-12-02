import { NextResponse } from 'next/server'

const MESSAGE =
  'Supabase user provisioning has been replaced by Microsoft Entra ID group-based access.'

export async function GET() {
  return NextResponse.json({ error: MESSAGE }, { status: 410 })
}

export async function POST() {
  return NextResponse.json({ error: MESSAGE }, { status: 410 })
}
