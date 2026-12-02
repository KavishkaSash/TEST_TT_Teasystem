import Link from 'next/link'
import { getCurrentSession } from '@/lib/auth'

export default async function AuthButton() {
  const session = await getCurrentSession()

  if (!session) {
    return (
      <Link
        href="/login"
        className="bg-btn-background hover:bg-btn-background-hover flex rounded-md px-3 py-2 no-underline"
      >
        Login
      </Link>
    )
  }

  return (
    <div className="flex items-center gap-4">
      Hey, {session.email || session.name || 'User'}!
      <Link
        href="/api/auth/logout"
        className="bg-btn-background hover:bg-btn-background-hover rounded-md px-4 py-2 no-underline"
      >
        Logout
      </Link>
    </div>
  )
}
