# Tea Management Portal

Next.js application for Tea Tang operational workflows, including:

- Microsoft Entra ID sign-in and role-based access
- Blend creation and allocation
- Order book and shipment tracking
- Sample request and sample dispatch flows
- Supplier audit screens
- Carrier integrations for FedEx and DHL

## Stack

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- shadcn/ui
- TanStack Query
- Jest

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local env file from the sanitized template:

```bash
copy .env.example .env.local
```

3. Fill in the required secrets and integration values in `.env.local`.

4. Start the dev server:

```bash
npm run dev
```

5. Open `http://localhost:3000`.

## Environment Files

- `.env.local`
  Local machine configuration with real secrets. This file is ignored by Git.
- `.env.example`
  Safe template with placeholder values only. This file is intended to be committed.

## Required Environment Variables

### App

- `NEXT_PUBLIC_APP_URL`
  Public URL of this Next.js app, such as `http://localhost:3000`.
- `ANALYZE`
  Set to `true` only when you want bundle analysis during build.

### Developer Login

- `DEVELOPER`
  Set to `1` only for controlled local development.
- `APP_LOGIN_USERNAME`
- `APP_LOGIN_PASSWORD`

Developer login is intended for local/testing use. Normal sign-in should go through Microsoft Entra ID.

### Microsoft Entra ID

- `AZURE_CLIENT_SECRET`
- `NEXT_PUBLIC_AZURE_CLIENT_ID`
- `NEXT_PUBLIC_AZURE_TENANT_ID`
- `AZURE_REDIRECT_URI`
- `AZURE_APP_GROUP_PREFIX`
- `NEXT_PUBLIC_AZURE_APP_ADMIN_GROUP_NAMES`

### Odoo / Backend API

- `SERVER_API_BASE_URL`
  Main backend base URL used by the app.
- `SERVER_API_KEY`
  Bearer key used by server-side proxy routes.
- `ODOO_DB`
- `ODOO_USERNAME`
- `ODOO_PASSWORD`

`SERVER_API_BASE_URL` is the single canonical backend URL variable used by the app.

### FedEx

- `FEDEX_BASE_URL`
- `FEDEX_API_BASE_URL`
- `FEDEX_AUTH_URL`
- `FEDEX_CLIENT_ID`
- `FEDEX_CLIENT_SECRET`
- `FEDEX_ACCOUNT_NUMBER`
- `FEDEX_API_KEY`

### DHL

- `DHL_USERNAME`
- `DHL_PASSWORD`
- `DHL_ACCOUNT`
- `DHL_CREATE_SHIPMENT_URL`

## Staging Banner

If `SERVER_API_BASE_URL` points to `tt-dev-staging.odoo.com`, the UI shows a red banner so users know the app is connected to staging rather than the live Odoo system.

## Useful Commands

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run type-check
npm run test
```

## Auth Notes

- Access is controlled through Microsoft Entra groups.
- The app uses role-based navigation and route protection.
- Some legacy auth-related pages remain for compatibility flows, but primary sign-in is Microsoft Entra ID.

## Commit Hygiene

Before committing:

- keep secrets only in `.env.local`
- do not commit logs or local helper files
- run `npm run type-check`
- run `npm run lint` when touching UI or route code

