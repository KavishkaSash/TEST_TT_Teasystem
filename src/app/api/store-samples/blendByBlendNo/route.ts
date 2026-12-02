import { apiClient } from '@/lib/serverApiClient'
import { url } from 'inspector'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Get Blend data by id
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const blendNo = searchParams.get('blendNo') // âœ… fix here
  console.log('Blend No:', blendNo)

  try {
    const response = await apiClient({
      url: `/tea_blends/new?blend_number=${blendNo}`,
      method: 'GET',
    })
    console.log('Response Data:', response.data)
    console.log(
      url,
      'URL used for API call:',
      `/tea_blends/new?blend_number=${blendNo}`,
    )
    return NextResponse.json(response.data)
  } catch (err) {
    return NextResponse.json(
      { error: 'An error occurred while getting blend data.' },
      { status: 500 },
    )
  }
}
