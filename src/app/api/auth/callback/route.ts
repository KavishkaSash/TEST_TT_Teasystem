import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const target = new URL('/api/auth/callback/azure-ad', request.url)

  request.nextUrl.searchParams.forEach((value, key) => {
    target.searchParams.set(key, value)
  })

  return NextResponse.redirect(target)
}
