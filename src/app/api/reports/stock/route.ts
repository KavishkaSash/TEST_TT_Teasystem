// Fixed API Route - src/app/api/reports/cost/route.ts
import { apiClient } from '@/lib/serverApiClient'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
    try {
        // Get the request body
        const requestBody = await request.json()
        const response = await apiClient({
            url: `/report/downloadmono`,
            method: 'POST',
            data: requestBody,
            responseType: 'arraybuffer',
        })

        return new NextResponse(response.data, {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename=cost-report.pdf`,
            },
        })
    } catch (error) {
        console.error('PDF Generation Error:', error)
        return NextResponse.json(
            { error: 'An error occurred while generating the report.' },
            { status: 500 },
        )
    }
}