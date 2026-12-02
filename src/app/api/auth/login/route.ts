import { NextRequest, NextResponse } from 'next/server'
import {
  buildAzureAuthorizationUrl,
  createDeveloperSession,
  developerCredentialsMatch,
  developerLoginEnabledForHostname,
  getAzureRedirectUri,
  isLoopbackHostname,
  randomOidcValue,
} from '@/lib/auth/azure'
import {
  clearOidcStateCookie,
  createNonce,
  setOidcStateCookie,
  setSessionCookie,
} from '@/lib/auth/session'
import { getRoleBasedRedirectPath } from '@/utils/roleUtils'

function redirectToLogin(request: NextRequest, message: string) {
  const url = new URL('/login', request.url)
  url.searchParams.set('message', message)
  return NextResponse.redirect(url)
}

function getCanonicalAuthOriginRedirect(request: NextRequest) {
  const configuredRedirectUri = new URL(getAzureRedirectUri())
  const requestHost =
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    request.nextUrl.host
  const requestHostname = requestHost.split(':')[0]

  if (requestHost === configuredRedirectUri.host) {
    return null
  }

  if (
    !isLoopbackHostname(requestHostname) ||
    !isLoopbackHostname(configuredRedirectUri.hostname)
  ) {
    return null
  }

  const target = new URL(request.nextUrl.pathname, configuredRedirectUri.origin)
  request.nextUrl.searchParams.forEach((value, key) => {
    target.searchParams.set(key, value)
  })

  return NextResponse.redirect(target)
}

export async function GET(request: NextRequest) {
  try {
    const canonicalRedirect = getCanonicalAuthOriginRedirect(request)
    if (canonicalRedirect) {
      return canonicalRedirect
    }

    const state = randomOidcValue()
    const nonce = createNonce()
    const response = NextResponse.redirect(
      await buildAzureAuthorizationUrl({ state, nonce }),
    )

    await setOidcStateCookie(request, response, {
      state,
      nonce,
      iat: Math.floor(Date.now() / 1000),
    })

    return response
  } catch (error) {
    console.error('Azure login redirect failed:', error)
    return redirectToLogin(
      request,
      'Microsoft sign-in is not configured correctly.',
    )
  }
}

export async function POST(request: NextRequest) {
  const formData = await request.formData()
  const username = String(formData.get('username') || '')
  const password = String(formData.get('password') || '')
  const hostname = request.nextUrl.hostname

  if (!developerLoginEnabledForHostname(hostname)) {
    return redirectToLogin(
      request,
      'Developer login is disabled for this host. Use Microsoft sign-in.',
    )
  }

  if (!developerCredentialsMatch(username, password, hostname)) {
    return redirectToLogin(request, 'Invalid developer credentials.')
  }

  const session = createDeveloperSession(username)
  const response = NextResponse.redirect(
    new URL(getRoleBasedRedirectPath(session.role), request.url),
  )

  clearOidcStateCookie(request, response)
  await setSessionCookie(request, response, session)

  return response
}
