import { NextResponse, type NextRequest } from 'next/server'
import {
  clearSessionCookie,
  readSessionFromRequest,
} from '@/lib/auth/session'
import {
  hasPathAccess,
  extractNameFromEmail,
  getRoleBasedRedirectPath,
} from '@/utils/roleUtils'

const PUBLIC_PATHS = [
  '/login',
  '/noaccess',
  '/_next',
  '/_vercel',
  '/favicon.ico',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/auth/callback',
  '/api/auth/callback/azure-ad',
  '/api/auth/verify-otp',
  '/api/auth/resend-otp',
  '/opengraph-image.png',
  '/twitter-image.png',
  '/public',
  '/mockServiceWorker.js',
  '/forgot-password',
  '/reset-password',
  '/verify-otp',
  '/permision-error',
]

function isPublicPath(path: string) {
  return PUBLIC_PATHS.some(
    (publicPath) =>
      path === publicPath || path.startsWith(`${publicPath}/`),
  )
}

function redirectToLogin(request: NextRequest) {
  const response = NextResponse.redirect(new URL('/login', request.url))
  clearSessionCookie(request, response)
  return response
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  if (isPublicPath(path)) {
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-pathname', path)

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  }

  const session = await readSessionFromRequest(request)
  if (!session) {
    return redirectToLogin(request)
  }

  if (path === '/') {
    return NextResponse.redirect(
      new URL(getRoleBasedRedirectPath(session.role), request.url),
    )
  }

  if (!hasPathAccess(path, session.role)) {
    return NextResponse.redirect(new URL('/permision-error', request.url))
  }

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('X-External-User-Email', session.email || '')
  requestHeaders.set('x-external-user', session.email || '')
  requestHeaders.set('x-user-role', session.role)
  requestHeaders.set('x-user-name', session.name || extractNameFromEmail(session.email || 'user'))
  requestHeaders.set('x-user-id', session.userId)
  requestHeaders.set('x-user-owner', session.isOwner ? '1' : '0')
  requestHeaders.set('x-pathname', path)

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
}

export const config = {
  matcher: ['/((?!_next/static|favicon.ico|public).*)'],
}
