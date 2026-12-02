import { buildSessionPayload, type AppRole } from '@/lib/auth/session'

type AzureOpenIdConfiguration = {
  authorization_endpoint: string
  token_endpoint: string
  jwks_uri: string
  issuer: string
  end_session_endpoint: string
}

type AzureTokenResponse = {
  access_token?: string
  id_token?: string
  token_type?: string
  expires_in?: number
  scope?: string
  error?: string
  error_description?: string
}

type AzureIdTokenClaims = {
  aud: string
  email?: string
  exp: number
  groups?: string[]
  iss: string
  name?: string
  nbf?: number
  nonce?: string
  oid?: string
  preferred_username?: string
  roles?: string[]
  sub: string
  tid?: string
}

type AzureGroup = {
  id: string
  displayName?: string | null
}

type AzureJsonWebKey = JsonWebKey & {
  kid?: string
}

const ROLE_GROUP_SUFFIXES: Record<AppRole, string> = {
  admin: 'Admin',
  sample_request: 'Sample_Request',
  sample_dispatch: 'Sample_Dispatch',
  o2: 'O2',
  trader: 'Trader',
  ops_user: 'Ops_User',
  'o2-low': 'O2_Low',
  ops_t: 'Ops_T',
  costing: 'Costing',
  contract_tracking: 'Contract_Tracking',
}

// Standalone groups that do not follow the Odoo_App_TeaMode_* prefix.
const STANDALONE_ROLE_GROUPS: Partial<Record<AppRole, string[]>> = {
  contract_tracking: [
    'Odoo_App_Contract_Tracking',
    'Odoo_App_Contract_Tracking_Viewers',
  ],
}

const ROLE_DESCRIPTIONS: Record<AppRole, string> = {
  admin: 'Full application access, including admin-only configuration surfaces.',
  sample_request:
    'Blend creation, allocation, tea information, and sample request workflows.',
  sample_dispatch:
    'Store monitor, dispatch, gatepass, and label-printing workflows.',
  o2: 'Dispatch and label-printing focused operational access.',
  trader: 'Sample request plus orderbook and pre-shipment visibility.',
  ops_user: 'Operation portal and pre-shipment access.',
  'o2-low': 'Reduced dispatch-oriented access.',
  ops_t: 'Combined sample-request and operations access.',
  costing: 'Costing-only access.',
  contract_tracking: 'Contract Tracking only; no other pages are visible.',
}

const ROLE_PRECEDENCE: AppRole[] = [
  'admin',
  'ops_t',
  'sample_request',
  'sample_dispatch',
  'o2',
  'trader',
  'ops_user',
  'o2-low',
  'costing',
  'contract_tracking',
]

const encoder = new TextEncoder()
const decoder = new TextDecoder()

let cachedOpenIdConfiguration: Promise<AzureOpenIdConfiguration> | null = null
let cachedJwks: Promise<Record<string, AzureJsonWebKey>> | null = null

function getAzureTenantId() {
  const tenantId = process.env.NEXT_PUBLIC_AZURE_TENANT_ID?.trim()
  if (!tenantId) throw new Error('Missing NEXT_PUBLIC_AZURE_TENANT_ID.')
  return tenantId
}

function getAzureClientId() {
  const clientId = process.env.NEXT_PUBLIC_AZURE_CLIENT_ID?.trim()
  if (!clientId) throw new Error('Missing NEXT_PUBLIC_AZURE_CLIENT_ID.')
  return clientId
}

function getAzureClientSecret() {
  const clientSecret = process.env.AZURE_CLIENT_SECRET?.trim()
  if (!clientSecret) throw new Error('Missing AZURE_CLIENT_SECRET.')
  return clientSecret
}

export function getAzureRedirectUri() {
  const redirectUri = process.env.AZURE_REDIRECT_URI?.trim()
  if (!redirectUri) throw new Error('Missing AZURE_REDIRECT_URI.')
  return redirectUri
}

export function getAzureGroupPrefix() {
  return (
    process.env.AZURE_APP_GROUP_PREFIX?.trim() || 'Odoo_App_TeaMode'
  )
}

function parseCsv(value: string | undefined) {
  return (value || '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
}

export function getAzureAdminGroupNames() {
  const configured = parseCsv(
    process.env.NEXT_PUBLIC_AZURE_APP_ADMIN_GROUP_NAMES,
  )

  if (configured.length > 0) return configured

  return [`${getAzureGroupPrefix()}_Admin`]
}

function toBase64Url(input: Uint8Array) {
  let binary = ''
  for (let index = 0; index < input.length; index += 1) {
    binary += String.fromCharCode(input[index])
  }

  if (typeof btoa === 'function') {
    return btoa(binary)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '')
  }

  if (typeof Buffer !== 'undefined') {
    return Buffer.from(input)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '')
  }

  throw new Error('No base64url encoder available in this runtime.')
}

function fromBase64Url(value: string) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')

  if (typeof atob === 'function') {
    const binary = atob(padded)
    const bytes = new Uint8Array(binary.length)
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index)
    }
    return bytes
  }

  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(padded, 'base64'))
  }

  throw new Error('No base64url decoder available in this runtime.')
}

function canonicalizeName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '')
}

function getRoleAliasMap(): Record<string, AppRole> {
  return {
    admin: 'admin',
    samplerequest: 'sample_request',
    sampledispatch: 'sample_dispatch',
    o2: 'o2',
    trader: 'trader',
    opsuser: 'ops_user',
    o2low: 'o2-low',
    opst: 'ops_t',
    costing: 'costing',
    contracttracking: 'contract_tracking',
  }
}

export function getExpectedGroupNameForRole(role: AppRole) {
  const standalone = STANDALONE_ROLE_GROUPS[role]
  if (standalone) return standalone[0]

  return `${getAzureGroupPrefix()}_${ROLE_GROUP_SUFFIXES[role]}`
}

export function getAzureRoleMappings() {
  return ROLE_PRECEDENCE.map((role) => ({
    role,
    groupName:
      role === 'admin'
        ? getAzureAdminGroupNames()[0]
        : getExpectedGroupNameForRole(role),
    description: ROLE_DESCRIPTIONS[role],
  }))
}

export function resolveRoleFromGroupNames(groupNames: string[]) {
  const normalizedAdminGroups = new Set(
    getAzureAdminGroupNames().map(canonicalizeName),
  )
  const prefix = canonicalizeName(getAzureGroupPrefix())
  const aliases = getRoleAliasMap()

  const matchedGroups = new Map<AppRole, string>()

  for (const groupName of groupNames) {
    const normalized = canonicalizeName(groupName)
    if (!normalized) continue

    if (normalizedAdminGroups.has(normalized)) {
      matchedGroups.set('admin', groupName)
      continue
    }

    const standaloneRole = (
      Object.entries(STANDALONE_ROLE_GROUPS) as [AppRole, string[]][]
    ).find(([, names]) =>
      names.some((name) => canonicalizeName(name) === normalized),
    )?.[0]
    if (standaloneRole) {
      if (!matchedGroups.has(standaloneRole)) {
        matchedGroups.set(standaloneRole, groupName)
      }
      continue
    }

    if (!normalized.startsWith(prefix)) continue

    const suffix = normalized.slice(prefix.length)
    const role = aliases[suffix]
    if (role && !matchedGroups.has(role)) {
      matchedGroups.set(role, groupName)
    }
  }

  for (const role of ROLE_PRECEDENCE) {
    const matchedGroup = matchedGroups.get(role)
    if (matchedGroup) {
      return {
        role,
        matchedGroup,
        matchedGroups: Array.from(matchedGroups.values()),
        isOwner: role === 'admin',
      }
    }
  }

  return {
    role: null,
    matchedGroup: null,
    matchedGroups: [] as string[],
    isOwner: false,
  }
}

function getMetadataUrl() {
  return `https://login.microsoftonline.com/${getAzureTenantId()}/v2.0/.well-known/openid-configuration`
}

async function getOpenIdConfiguration() {
  if (!cachedOpenIdConfiguration) {
    cachedOpenIdConfiguration = fetch(getMetadataUrl(), {
      cache: 'no-store',
    }).then(async (response) => {
      if (!response.ok) {
        throw new Error('Failed to load Azure OpenID configuration.')
      }

      return (await response.json()) as AzureOpenIdConfiguration
    })
  }

  return cachedOpenIdConfiguration
}

async function getJwks() {
  if (!cachedJwks) {
    cachedJwks = getOpenIdConfiguration().then(async (config) => {
      const response = await fetch(config.jwks_uri, { cache: 'no-store' })
      if (!response.ok) {
        throw new Error('Failed to load Azure signing keys.')
      }

      const jwks = (await response.json()) as { keys: AzureJsonWebKey[] }
      return Object.fromEntries(
        jwks.keys
          .filter((key) => typeof key.kid === 'string')
          .map((key) => [key.kid as string, key]),
      )
    })
  }

  return cachedJwks
}

function parseJwt<T>(token: string) {
  const segments = token.split('.')
  if (segments.length !== 3) {
    throw new Error('Invalid JWT format.')
  }

  return {
    header: JSON.parse(
      decoder.decode(fromBase64Url(segments[0])),
    ) as { alg: string; kid?: string; typ?: string },
    payload: JSON.parse(
      decoder.decode(fromBase64Url(segments[1])),
    ) as T,
    signedContent: `${segments[0]}.${segments[1]}`,
    signature: fromBase64Url(segments[2]),
  }
}

async function verifyJwtSignature(
  signedContent: string,
  signature: Uint8Array,
  jwk: AzureJsonWebKey,
) {
  const key = await crypto.subtle.importKey(
    'jwk',
    jwk,
    {
      name: 'RSASSA-PKCS1-v1_5',
      hash: 'SHA-256',
    },
    false,
    ['verify'],
  )
  const signatureBytes = new Uint8Array(signature.length)
  signatureBytes.set(signature)
  const signedContentBytes = encoder.encode(signedContent)

  return crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    signatureBytes,
    signedContentBytes,
  )
}

async function validateIdToken(idToken: string, expectedNonce: string) {
  const { header, payload, signedContent, signature } =
    parseJwt<AzureIdTokenClaims>(idToken)
  const config = await getOpenIdConfiguration()
  const jwks = await getJwks()

  if (!header.kid || !jwks[header.kid]) {
    throw new Error('Azure signing key not found for ID token.')
  }

  const signatureValid = await verifyJwtSignature(
    signedContent,
    signature,
    jwks[header.kid],
  )

  if (!signatureValid) {
    throw new Error('Invalid Azure ID token signature.')
  }

  const now = Math.floor(Date.now() / 1000)

  if (payload.aud !== getAzureClientId()) {
    throw new Error('Azure ID token audience mismatch.')
  }

  if (payload.iss !== config.issuer) {
    throw new Error('Azure ID token issuer mismatch.')
  }

  if (payload.tid && payload.tid !== getAzureTenantId()) {
    throw new Error('Azure ID token tenant mismatch.')
  }

  if (payload.nonce !== expectedNonce) {
    throw new Error('Azure ID token nonce mismatch.')
  }

  if (payload.nbf && payload.nbf > now + 60) {
    throw new Error('Azure ID token is not yet valid.')
  }

  if (payload.exp <= now - 60) {
    throw new Error('Azure ID token has expired.')
  }

  return payload
}

async function exchangeCodeForTokens(code: string) {
  const config = await getOpenIdConfiguration()
  const body = new URLSearchParams({
    client_id: getAzureClientId(),
    client_secret: getAzureClientSecret(),
    code,
    redirect_uri: getAzureRedirectUri(),
    grant_type: 'authorization_code',
    scope: 'openid profile email User.Read',
  })

  const response = await fetch(config.token_endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
    cache: 'no-store',
  })

  const payload = (await response.json()) as AzureTokenResponse

  if (!response.ok || payload.error) {
    throw new Error(
      payload.error_description ||
        payload.error ||
        'Azure token exchange failed.',
    )
  }

  if (!payload.id_token) {
    throw new Error('Azure token response did not include an ID token.')
  }

  return payload
}

async function fetchAzureGroups(accessToken: string) {
  const groups: string[] = []
  let nextUrl:
    | string
    | null = 'https://graph.microsoft.com/v1.0/me/transitiveMemberOf/microsoft.graph.group?$select=id,displayName&$top=999'

  while (nextUrl) {
    const response = await fetch(nextUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: 'no-store',
    })

    if (!response.ok) {
      throw new Error('Failed to read Microsoft group memberships.')
    }

    const payload = (await response.json()) as {
      value?: AzureGroup[]
      '@odata.nextLink'?: string
    }

    for (const group of payload.value || []) {
      if (group.displayName) {
        groups.push(group.displayName)
      }
    }

    nextUrl = payload['@odata.nextLink'] || null
  }

  return groups
}

function getGroupNamesFromTokenClaims(claims: AzureIdTokenClaims) {
  const groupCandidates = new Set<string>()

  for (const value of claims.groups || []) {
    if (typeof value === 'string' && value.trim()) {
      groupCandidates.add(value.trim())
    }
  }

  for (const value of claims.roles || []) {
    if (typeof value === 'string' && value.trim()) {
      groupCandidates.add(value.trim())
    }
  }

  return Array.from(groupCandidates)
}

export async function buildAzureAuthorizationUrl(options: {
  state: string
  nonce: string
}) {
  const config = await getOpenIdConfiguration()
  const url = new URL(config.authorization_endpoint)

  url.searchParams.set('client_id', getAzureClientId())
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('redirect_uri', getAzureRedirectUri())
  url.searchParams.set('response_mode', 'query')
  url.searchParams.set('scope', 'openid profile email User.Read')
  url.searchParams.set('state', options.state)
  url.searchParams.set('nonce', options.nonce)

  return url.toString()
}

export async function buildAzureLogoutUrl(postLogoutRedirectUri: string) {
  const config = await getOpenIdConfiguration()
  const url = new URL(config.end_session_endpoint)

  url.searchParams.set('post_logout_redirect_uri', postLogoutRedirectUri)

  return url.toString()
}

export async function createSessionFromAzureCode(options: {
  code: string
  nonce: string
}) {
  const tokenResponse = await exchangeCodeForTokens(options.code)
  const claims = await validateIdToken(tokenResponse.id_token!, options.nonce)

  let groupNames = getGroupNamesFromTokenClaims(claims)

  if (tokenResponse.access_token) {
    try {
      const graphGroups = await fetchAzureGroups(tokenResponse.access_token)
      if (graphGroups.length > 0) {
        groupNames = Array.from(new Set([...groupNames, ...graphGroups]))
      }
    } catch (error) {
      if (groupNames.length === 0) {
        throw error
      }
    }
  }

  const resolved = resolveRoleFromGroupNames(groupNames)
  if (!resolved.role) {
    throw new Error(
      'No Microsoft group matched this application. Add the user to an Odoo_App_TeaMode_* or Odoo_App_Contract_Tracking group.',
    )
  }

  return buildSessionPayload({
    provider: 'azure',
    userId: claims.oid || claims.sub,
    email: claims.preferred_username || claims.email || null,
    name: claims.name || claims.preferred_username || claims.email || null,
    role: resolved.role,
    isOwner: resolved.isOwner,
    groups: resolved.matchedGroups,
  })
}

export function createDeveloperSession(username: string) {
  return buildSessionPayload({
    provider: 'developer',
    userId: `developer:${username}`,
    email: username.includes('@') ? username : `${username}@local`,
    name: username,
    role: 'admin',
    isOwner: true,
    groups: ['Developer'],
  })
}

export function developerLoginEnabled() {
  return process.env.DEVELOPER === '1'
}

export function isLoopbackHostname(hostname: string | null | undefined) {
  if (!hostname) return false
  return hostname === 'localhost' || hostname === '127.0.0.1'
}

export function developerLoginEnabledForHostname(
  hostname: string | null | undefined,
) {
  if (!developerLoginEnabled()) return false

  if (process.env.NODE_ENV !== 'production') {
    return true
  }

  // Test deployments (APP_ENV=test) allow developer login on any host.
  // NODE_ENV can't be used for this: `next build` inlines it as 'production'.
  if (process.env.APP_ENV === 'test') {
    return true
  }

  return isLoopbackHostname(hostname)
}

export function developerCredentialsMatch(
  username: string,
  password: string,
  hostname?: string | null,
) {
  return (
    developerLoginEnabledForHostname(hostname) &&
    username === (process.env.APP_LOGIN_USERNAME || '') &&
    password === (process.env.APP_LOGIN_PASSWORD || '')
  )
}

export function randomOidcValue() {
  return toBase64Url(crypto.getRandomValues(new Uint8Array(24)))
}
