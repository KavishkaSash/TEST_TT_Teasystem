import Link from 'next/link'
import { headers } from 'next/headers'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { developerLoginEnabledForHostname } from '@/lib/auth/azure'
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  LockKeyhole,
  ShieldCheck,
  UserRound,
} from 'lucide-react'

type LoginPageProps = {
  searchParams?: {
    message?: string
  }
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  const headersList = headers()
  const requestHost =
    headersList.get('x-forwarded-host') || headersList.get('host') || ''
  const requestHostname = requestHost.split(':')[0]
  const developerLoginEnabled =
    developerLoginEnabledForHostname(requestHostname) &&
    Boolean(process.env.APP_LOGIN_USERNAME) &&
    Boolean(process.env.APP_LOGIN_PASSWORD)

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(183,148,166,0.18),_transparent_28%),linear-gradient(180deg,#f7f2ee_0%,#eef2f6_100%)]">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:32px_32px] opacity-40" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="hidden lg:flex flex-col justify-between rounded-[28px] border border-white/70 bg-white/70 p-10 shadow-[0_30px_90px_-40px_rgba(15,23,42,0.35)] backdrop-blur">
            <div className="space-y-8">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#875A7B]/20 bg-[#875A7B]/10 px-4 py-2 text-sm font-medium text-[#6f465b]">
                <Building2 className="h-4 w-4" />
                Tea Tang Management Access
              </div>

              <div className="space-y-4">
                <h1 className="max-w-xl text-4xl font-semibold leading-tight text-slate-950">
                  Secure sign-in for Tea Management operations.
                </h1>
                <p className="max-w-xl text-lg leading-8 text-slate-600">
                  Use your Microsoft Entra account to access the application
                  with role-based permissions and centrally managed access.
                </p>
              </div>

              <div className="grid gap-4">
                <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-5">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 text-[#875A7B]" />
                    <div className="space-y-1">
                      <p className="font-medium text-slate-900">
                        Microsoft-managed authentication
                      </p>
                      <p className="text-sm leading-6 text-slate-600">
                        Passwords are not handled by this application during
                        normal sign-in.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-5">
                  <div className="flex items-start gap-3">
                    <BadgeCheck className="mt-0.5 h-5 w-5 text-[#875A7B]" />
                    <div className="space-y-1">
                      <p className="font-medium text-slate-900">
                        Role-based access control
                      </p>
                      <p className="text-sm leading-6 text-slate-600">
                        Permissions are assigned through Microsoft Entra groups,
                        including the TeaMode admin group for full access.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-950 px-6 py-5 text-slate-100">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-400">
                Access Policy
              </p>
              <p className="mt-2 text-sm leading-7 text-slate-200/90">
                Users are provisioned through Microsoft Entra groups following
                the <span className="font-semibold">Odoo_App_TeaMode_*</span>{' '}
                naming pattern.
              </p>
            </div>
          </section>

          <Card className="border-white/80 bg-white/95 shadow-[0_30px_90px_-40px_rgba(15,23,42,0.4)] backdrop-blur">
            <CardHeader className="space-y-4 pb-6">
              <div className="inline-flex w-fit items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">
                <LockKeyhole className="h-3.5 w-3.5" />
                Sign In
              </div>

              <div className="space-y-2">
                <CardTitle className="text-3xl font-semibold tracking-tight text-slate-950">
                  Welcome to Tea Management
                </CardTitle>
                <CardDescription className="text-base leading-7 text-slate-600">
                  Continue with Microsoft Entra ID to access your workspace
                  securely.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {searchParams?.message ? (
                <Alert className="border-amber-200 bg-amber-50 text-amber-900">
                  <AlertDescription>{searchParams.message}</AlertDescription>
                </Alert>
              ) : null}

              <Button
                asChild
                size="lg"
                className="h-14 w-full bg-[#875A7B] text-base font-semibold text-white hover:bg-[#734c66]"
              >
                <Link
                  href="/api/auth/login"
                  className="inline-flex items-center justify-between gap-3"
                >
                  <span className="inline-flex items-center gap-3">
                    <Building2 className="h-5 w-5" />
                    Continue with Microsoft
                  </span>
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
                <p className="text-sm font-medium text-slate-900">
                  Access is granted through Microsoft Entra groups.
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Standard access follows the TeaMode group naming convention.
                  Administrative access is assigned through the TeaMode admin
                  group.
                </p>
              </div>

              {developerLoginEnabled ? (
                <div className="space-y-4 rounded-2xl border border-dashed border-amber-300 bg-amber-50/70 p-5">
                  <div className="flex items-start gap-3">
                    <UserRound className="mt-0.5 h-5 w-5 text-amber-700" />
                    <div className="space-y-1">
                      <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-amber-900">
                        Developer Access
                      </h2>
                      <p className="text-sm leading-6 text-amber-800/90">
                        Local development sign-in is enabled on this host for
                        testing and support scenarios.
                      </p>
                    </div>
                  </div>

                  <form
                    action="/api/auth/login"
                    method="post"
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <label htmlFor="username" className="text-sm font-medium text-slate-800">
                        Username
                      </label>
                      <Input
                        id="username"
                        name="username"
                        type="text"
                        required
                        className="h-11 bg-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="password" className="text-sm font-medium text-slate-800">
                        Password
                      </label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        required
                        className="h-11 bg-white"
                      />
                    </div>

                    <Button
                      type="submit"
                      variant="outline"
                      className="h-11 w-full border-amber-300 bg-white text-slate-900 hover:bg-amber-100"
                    >
                      Sign in with developer credentials
                    </Button>
                  </form>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
