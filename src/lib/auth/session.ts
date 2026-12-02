import type { NextRequest, NextResponse } from 'next/server'
import type { RoleType } from '@/app/types/userRoleTypes'

export type AppRole = Exclude<RoleType, null>

export type AppSession = {
  provider: 'azure' | 'developer'
  userId: string
  email: string | null
  name: string | null
  role: AppRole
  isOwner: boolean
  groups: string[]
  iat: number
  exp: number
}

export type OidcState = {
  state: string
  nonce: string
  iat: number
}

type CookieReader = {
  get(name: string): { value: string } | undefined
}

const encoder = new TextEncoder()
const decoder = new TextDecoder()

const SESSION_COOKIE_NAME = 'tmod_session'
const OIDC_STATE_COOKIE_NAME = 'tmod_oidc_state'
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8
const OIDC_STATE_MAX_AGE_SECONDS = 60 * 10

let cachedSigningKey: Promise<CryptoKey> | null = null

function getSessionSecret() {
  const secret =
    process.env.SESSION_SECRET ||
    process.env.AZURE_CLIENT_SECRET ||
    process.env.APP_LOGIN_PASSWORD ||
    ''

  if (!secret) {
    throw new Error(
      'Missing session signing secret. Set AZURE_CLIENT_SECRET or APP_LOGIN_PASSWORD.',
    )
  }

  return secret
}

function isLocalhostHost(host: string | null) {
  if (!host) return false
  return host.startsWith('localhost') || host.startsWith('127.0.0.1')
}

export function isSecureRequest(request: NextRequest) {
  const forwardedProto = request.headers.get('x-forwarded-proto')
  if (forwardedProto) {
    return forwardedProto === 'https'
  }

  return request.nextUrl.protocol === 'https:'
}

function getBase64Encoder() {
  if (typeof btoa === 'function') {
    return (value: string) => btoa(value)
  }

  if (typeof Buffer !== 'undefined') {
    return (value: string) => Buffer.from(value, 'binary').toString('base64')
  }

  throw new Error('No base64 encoder available in this runtime.')
}

function getBase64Decoder() {
  if (typeof atob === 'function') {
    return (value: string) => atob(value)
  }

  if (typeof Buffer !== 'undefined') {
    return (value: string) => Buffer.from(value, 'base64').toString('binary')
  }

  throw new Error('No base64 decoder available in this runtime.')
}

function toBase64Url(input: Uint8Array) {
  let binary = ''
  for (let index = 0; index < input.length; index += 1) {
    binary += String.fromCharCode(input[index])
  }

  return getBase64Encoder()(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

function fromBase64Url(value: string) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
  const binary = getBase64Decoder()(padded)
  const bytes = new Uint8Array(binary.length)

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }

  return bytes
}

async function getSigningKey() {
  if (!cachedSigningKey) {
    cachedSigningKey = crypto.subtle.importKey(
      'raw',
      encoder.encode(getSessionSecret()),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign', 'verify'],
    )
  }

  return cachedSigningKey
}

function safeEquals(left: string, right: string) {
  if (left.length !== right.length) return false

  let mismatch = 0
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index)
  }

  return mismatch === 0
}

async function signPayload(payload: string) {
  const signature = await crypto.subtle.sign(
    'HMAC',
    await getSigningKey(),
    encoder.encode(payload),
  )

  return toBase64Url(new Uint8Array(signature))
}

async function seal<T>(value: T) {
  const encodedPayload = toBase64Url(encoder.encode(JSON.stringify(value)))
  const signature = await signPayload(encodedPayload)
  return `${encodedPayload}.${signature}`
}

async function unseal<T>(value: string | undefined | null) {
  if (!value) return null

  const [encodedPayload, signature] = value.split('.')
  if (!encodedPayload || !signature) return null

  const expectedSignature = await signPayload(encodedPayload)
  if (!safeEquals(signature, expectedSignature)) return null

  try {
    return JSON.parse(decoder.decode(fromBase64Url(encodedPayload))) as T
  } catch {
    return null
  }
}

function buildCookieOptions(request: NextRequest, maxAge: number) {
  const secure =
    isSecureRequest(request) && !isLocalhostHost(request.headers.get('host'))

  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure,
    path: '/',
    maxAge,
  }
}

export function getSessionCookieName() {
  return SESSION_COOKIE_NAME
}

export function getOidcStateCookieName() {
  return OIDC_STATE_COOKIE_NAME
}

export function getSessionMaxAgeSeconds() {
  return SESSION_MAX_AGE_SECONDS
}

export async function createSessionCookieValue(session: AppSession) {
  return seal(session)
}

export async function createOidcStateCookieValue(state: OidcState) {
  return seal(state)
}

export async function readSessionFromCookieReader(
  cookieReader: CookieReader,
) {
  const session = await unseal<AppSession>(
    cookieReader.get(SESSION_COOKIE_NAME)?.value,
  )

  if (!session) return null

  if (session.exp <= Math.floor(Date.now() / 1000)) {
    return null
  }

  return session
}

export async function readOidcStateFromCookieReader(
  cookieReader: CookieReader,
) {
  const oidcState = await unseal<OidcState>(
    cookieReader.get(OIDC_STATE_COOKIE_NAME)?.value,
  )

  if (!oidcState) return null

  const ageSeconds = Math.floor(Date.now() / 1000) - oidcState.iat
  if (ageSeconds > OIDC_STATE_MAX_AGE_SECONDS) {
    return null
  }

  return oidcState
}

export async function readSessionFromRequest(request: NextRequest) {
  return readSessionFromCookieReader(request.cookies)
}

export async function readOidcStateFromRequest(request: NextRequest) {
  return readOidcStateFromCookieReader(request.cookies)
}

export async function setSessionCookie(
  request: NextRequest,
  response: NextResponse,
  session: AppSession,
) {
  response.cookies.set(
    SESSION_COOKIE_NAME,
    await createSessionCookieValue(session),
    buildCookieOptions(request, SESSION_MAX_AGE_SECONDS),
  )
}

export function clearSessionCookie(
  request: NextRequest,
  response: NextResponse,
) {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    ...buildCookieOptions(request, 0),
    maxAge: 0,
  })
}

export async function setOidcStateCookie(
  request: NextRequest,
  response: NextResponse,
  oidcState: OidcState,
) {
  response.cookies.set(
    OIDC_STATE_COOKIE_NAME,
    await createOidcStateCookieValue(oidcState),
    buildCookieOptions(request, OIDC_STATE_MAX_AGE_SECONDS),
  )
}

export function clearOidcStateCookie(
  request: NextRequest,
  response: NextResponse,
) {
  response.cookies.set(OIDC_STATE_COOKIE_NAME, '', {
    ...buildCookieOptions(request, 0),
    maxAge: 0,
  })
}

export function createNonce() {
  return crypto.randomUUID().replace(/-/g, '')
}

export function buildSessionPayload(
  session: Omit<AppSession, 'iat' | 'exp'>,
) {
  const now = Math.floor(Date.now() / 1000)

  return {
    ...session,
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS,
  } satisfies AppSession
}
