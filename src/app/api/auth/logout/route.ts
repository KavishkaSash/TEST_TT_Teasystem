import { NextRequest, NextResponse } from 'next/server'
import { buildAzureLogoutUrl } from '@/lib/auth/azure'
import {
  clearOidcStateCookie,
  clearSessionCookie,
  readSessionFromRequest,
} from '@/lib/auth/session'

export async function GET(request: NextRequest) {
  const session = await readSessionFromRequest(request)
  const loginUrl = new URL('/login', request.url)

  const response = NextResponse.redirect(loginUrl)
  clearOidcStateCookie(request, response)
  clearSessionCookie(request, response)

  if (session?.provider !== 'azure') {
    return response
  }

  try {
    const postLogoutRedirectUri = loginUrl.toString()
    const azureLogoutUrl = await buildAzureLogoutUrl(postLogoutRedirectUri)
    response.headers.set('Location', azureLogoutUrl)
  } catch (error) {
    console.error('Azure logout redirect failed:', error)
  }

  return response
}
