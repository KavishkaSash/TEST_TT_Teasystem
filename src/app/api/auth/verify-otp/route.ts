import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json(
    {
      error:
        'OTP authentication has been replaced by Microsoft Entra ID sign-in.',
    },
    { status: 410 },
  )
}
