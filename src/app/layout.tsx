// app/layout.tsx (Server Component)
import { GeistSans } from 'geist/font/sans'
import ThemeProvider from '@/providers/ThemeProvider'
import NextTopLoader from 'nextjs-toploader'
import { Analytics } from '@vercel/analytics/react'
import './globals.css'
import ReactQueryProvider from '@/providers/ReactQueryProvider'
import { Toaster } from '@/components/ui/toaster'
import { UserProvider } from './contexts/UserContext'
import { NotificationProvider } from './contexts/NotificationContext' // Add this import
import ClientLayout from '@/components/ClientLayout'
import { headers } from 'next/headers'
import type { Metadata } from 'next'
import type { RoleType } from './types/userRoleTypes'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
}

const STAGING_ODOO_HOST = 'skmjcdev-teatang-erp-tt-dev2-33589738.dev.odoo.com'

// Helper function to check if path is auth page
function isAuthPage(pathname: string): boolean {
  return [
    '/login',
    '/noaccess',
    '/',
    '/forgot-password',
    '/reset-password',
    '/verify-otp',
    '/permision-error'
  ].includes(pathname)
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Get user info from middleware headers
  const headersList = headers()
  const userEmail = headersList.get('X-External-User-Email')
  const userRole = headersList.get('x-user-role') as RoleType
  const pathname = headersList.get('x-pathname') || '/'

  // Extract user name from email (same logic as your context)
  const userName = userEmail ? userEmail.split('@')[0]
    .replace(/[._]/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ') : null

  const isAuth = isAuthPage(pathname)
  const dataSourceUrl = process.env.SERVER_API_BASE_URL || ''
  let isStagingDataSource = false

  try {
    isStagingDataSource = new URL(dataSourceUrl).host === STAGING_ODOO_HOST
  } catch {
    isStagingDataSource = dataSourceUrl.includes(STAGING_ODOO_HOST)
  }

  return (
    <html lang="en" className={GeistSans.className}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body
        className="overflow-hidden text-foreground"
        style={
          {
            '--environment-banner-height': isStagingDataSource ? '40px' : '0px',
          } as React.CSSProperties
        }
      >
        <div className="flex h-screen flex-col">
          {isStagingDataSource && (
            <div className="shrink-0 bg-red-700 px-4 py-2 text-center text-sm font-semibold tracking-wide text-white">
              TEST ENVIRONMENT: Connected to staging Odoo. This application is not using the live system.
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-hidden">
            <NextTopLoader showSpinner={false} height={2} color="#2acf80" />
            <ThemeProvider
              attribute="class"
              defaultTheme="light"
              enableSystem
              disableTransitionOnChange
            >
              <ReactQueryProvider>
                <UserProvider
                  userEmail={userEmail}
                  userRole={userRole}
                  userName={userName}
                >
                  <NotificationProvider>
                    <ClientLayout
                      isAuthPage={isAuth}
                      userEmail={userEmail}
                      userRole={userRole}
                      userName={userName}
                    >
                      {children}
                    </ClientLayout>
                  </NotificationProvider>
                </UserProvider>
              </ReactQueryProvider>
            </ThemeProvider>
            <Toaster />
            <Analytics />
          </div>
        </div>
      </body>
    </html>
  )
}
