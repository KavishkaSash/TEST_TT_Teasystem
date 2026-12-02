# Deploying to Cloudflare Workers

The app runs on Cloudflare Workers through the [OpenNext Cloudflare adapter](https://opennext.js.org/cloudflare)
(`@opennextjs/cloudflare`). The Next.js app is unchanged; the adapter turns the `next build` output into a Worker.

| File | Purpose |
| --- | --- |
| `wrangler.jsonc` | Worker name, `nodejs_compat` flag, static assets, `test` environment |
| `open-next.config.ts` | OpenNext adapter config (no incremental cache — all pages are dynamic) |
| `package.json` → `cf:*` scripts | Build, preview, deploy |

## Requirements

- **Workers Paid plan.** The compressed Worker is ~3.2 MiB, over the free plan's 3 MiB limit (Paid allows 10 MiB),
  and server rendering needs more than the free plan's 10 ms CPU per request.
- **Build on Linux or macOS.** On Windows, `next build`'s standalone output fails with `EPERM ... symlink`
  unless Windows Developer Mode is on, and OpenNext itself recommends WSL. Use WSL, or let CI build.
- **Adapter version is pinned to `1.15.1`.** It is the last release that supports Next 14 (`^14.2.35`).
  Newer releases require Next ≥ 15.5. Upgrade the adapter together with Next, not on its own.

## Scripts

```bash
pnpm cf:build        # next build + bundle the Worker into .open-next/
pnpm cf:preview      # build, then run locally on the Workers runtime (workerd) at http://localhost:8787
pnpm cf:deploy       # build + deploy the production Worker (tt-tea-system)
pnpm cf:deploy:test  # build + deploy the test Worker (tt-tea-system-test)
```

`pnpm dev` is unchanged and remains the normal way to develop. Use `cf:preview` to check behaviour on the
Workers runtime before deploying.

## Environment variables and secrets

> **Do not deploy from a machine that has a full `.env`.** OpenNext bundles `.env` / `.env.production`
> values into the Worker code (`.open-next/cloudflare/next-env.mjs`). Deploy from CI, where no `.env`
> exists, so secrets live only in Cloudflare's encrypted secret store.

**Build-time (public) values** — `NEXT_PUBLIC_*` are inlined into the browser bundle by `next build`, so they must
be set as build environment variables in CI:

`NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_AZURE_CLIENT_ID`, `NEXT_PUBLIC_AZURE_TENANT_ID`,
`NEXT_PUBLIC_AZURE_APP_ADMIN_GROUP_NAMES`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`

**Runtime secrets** — set once per Worker; they apply to every later deploy:

```bash
pnpm wrangler secret put SERVER_API_KEY              # production
pnpm wrangler secret put SERVER_API_KEY --env test   # test Worker
```

Secrets to set: `SERVER_API_BASE_URL`, `SERVER_API_KEY`, `ODOO_DB`, `ODOO_USERNAME`, `ODOO_PASSWORD`,
`SESSION_SECRET`, `AZURE_CLIENT_SECRET`, `AZURE_REDIRECT_URI`, `AZURE_APP_GROUP_PREFIX`,
`FEDEX_BASE_URL`, `FEDEX_API_BASE_URL`, `FEDEX_AUTH_URL`, `FEDEX_CLIENT_ID`, `FEDEX_CLIENT_SECRET`,
`FEDEX_ACCOUNT_NUMBER`, `FEDEX_API_KEY`, `DHL_USERNAME`, `DHL_PASSWORD`, `DHL_ACCOUNT`,
`DHL_API_BASE_URL`, `DHL_CREATE_SHIPMENT_URL`, `SUPABASE_SERVICE_ROLE_KEY`.

Do **not** set `APP_LOGIN_USERNAME` / `APP_LOGIN_PASSWORD` in production. Developer login is already limited to
localhost, and leaving them unset disables it completely.

For local `cf:preview`, values come from `.env`. Put overrides in `.dev.vars` (git-ignored); they take
precedence over `.env`.

### `APP_ENV=test` does not apply on Workers

`next.config.js` swaps in `TEST_SERVER_API_BASE_URL` / `TEST_SERVER_API_KEY` when `APP_ENV=test`. That code runs
only during the build, not inside the Worker. For the test deployment, set `SERVER_API_BASE_URL` and
`SERVER_API_KEY` directly as secrets on the `test` Worker (`--env test`).

## First deployment checklist

1. Cloudflare account on Workers Paid; `pnpm wrangler login` (or a `CLOUDFLARE_API_TOKEN` in CI).
2. Set the runtime secrets above for each Worker.
3. Deploy from CI (Cloudflare Workers Builds connected to this repo, or a GitHub Actions job running
   `pnpm cf:deploy`) with the `NEXT_PUBLIC_*` build variables set.
4. Add a custom domain to the Worker (Workers → Settings → Domains & Routes).
5. In Microsoft Entra ID, add `https://<domain>/api/auth/callback/azure-ad` as a redirect URI, and set
   `AZURE_REDIRECT_URI` and `NEXT_PUBLIC_APP_URL` to the new domain.

## What was verified locally (`cf:preview` on workerd)

- Middleware auth redirects, `/login` rendering, static assets, session cookies (Web Crypto) — work.
- Outbound API calls through the axios `apiClient` (headers, bearer token) — work.
- Not yet verified against Odoo: the UAT host in `.env` currently resolves to `0.0.0.0` on public DNS
  (the Odoo.sh build appears to be gone), so nothing can reach it, with or without Cloudflare.
- Not yet verified: Azure SSO round trip, FedEx/DHL flows, PDF/report routes under real load.
