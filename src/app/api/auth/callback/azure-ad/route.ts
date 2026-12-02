import { NextRequest, NextResponse } from 'next/server'
import { createSessionFromAzureCode } from '@/lib/auth/azure'
import {
  clearOidcStateCookie,
  readOidcStateFromRequest,
  setSessionCookie,
} from '@/lib/auth/session'
import { getRoleBasedRedirectPath } from '@/utils/roleUtils'

function redirectToLogin(request: NextRequest, message: string) {
  const url = new URL('/login', request.url)
  url.searchParams.set('message', message)
  return NextResponse.redirect(url)
}

export async function GET(request: NextRequest) {
  const error = request.nextUrl.searchParams.get('error')
  const errorDescription = request.nextUrl.searchParams.get('error_description')

  if (error) {
    return redirectToLogin(
      request,
      errorDescription || `Microsoft sign-in failed: ${error}`,
    )
  }

  const code = request.nextUrl.searchParams.get('code')
  const state = request.nextUrl.searchParams.get('state')
  const oidcState = await readOidcStateFromRequest(request)

  if (!code || !state || !oidcState || oidcState.state !== state) {
    const response = redirectToLogin(
      request,
      'The Microsoft sign-in response could not be validated.',
    )
    clearOidcStateCookie(request, response)
    return response
  }

  try {
    const session = await createSessionFromAzureCode({
      code,
      nonce: oidcState.nonce,
    })

    const response = NextResponse.redirect(
      new URL(getRoleBasedRedirectPath(session.role), request.url),
    )

    clearOidcStateCookie(request, response)
    await setSessionCookie(request, response, session)

    return response
  } catch (error) {
    console.error('Azure callback processing failed:', error)
    const response = redirectToLogin(
      request,
      error instanceof Error
        ? error.message
        : 'Microsoft sign-in failed during callback processing.',
    )
    clearOidcStateCookie(request, response)
    return response
  }
}
