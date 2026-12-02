// Lightweight FedEx auth helper for server-side routes
// Provides: validateFedExCredentials (non-throwing by default) and getFedExAccessToken with caching.

// FedEx Auth URL - use environment variable with fallback to sandbox
const FEDEX_AUTH_URL = process.env.FEDEX_AUTH_URL || 'https://apis-sandbox.fedex.com/oauth/token'

export function validateFedExCredentials(strict = false): void {
    const id = process.env.FEDEX_CLIENT_ID
    const secret = process.env.FEDEX_CLIENT_SECRET
    if (!id || !secret) {
        const msg = 'Missing FEDEX_CLIENT_ID or FEDEX_CLIENT_SECRET env vars'
        if (strict) throw new Error(msg)
        console.warn('[fedex-auth] ' + msg)
    }
}

let cachedToken: { accessToken: string; expiresAt: number } | null = null

export async function getFedExAccessToken(forceRefresh = false): Promise<string> {
    const clientId = process.env.FEDEX_CLIENT_ID
    const clientSecret = process.env.FEDEX_CLIENT_SECRET

    if (!clientId || !clientSecret) {
        throw new Error('FedEx credentials are not configured')
    }

    const now = Date.now()
    if (!forceRefresh && cachedToken && cachedToken.expiresAt - 60_000 > now) {
        return cachedToken.accessToken
    }

    const body = new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
    })

    console.log(`🔐 FedEx Auth URL: ${FEDEX_AUTH_URL}`)

    const resp = await fetch(FEDEX_AUTH_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json',
        },
        body,
    })

    if (!resp.ok) {
        let detail: any = null
        try { detail = await resp.json() } catch { /* ignore */ }
        throw new Error(`FedEx auth failed (${resp.status}): ${detail?.error_description || detail?.error || resp.statusText}`)
    }

    const json = (await resp.json()) as { access_token: string; token_type?: string; expires_in?: number }
    if (!json?.access_token) {
        throw new Error('FedEx auth response missing access_token')
    }

    const expiresIn = typeof json.expires_in === 'number' ? json.expires_in : 3500 // seconds
    cachedToken = {
        accessToken: json.access_token,
        expiresAt: Date.now() + expiresIn * 1000,
    }

    return cachedToken.accessToken
}
