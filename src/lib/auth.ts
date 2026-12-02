import { cookies } from 'next/headers'
import { readSessionFromCookieReader } from '@/lib/auth/session'

export async function getCurrentSession() {
  return readSessionFromCookieReader(cookies())
}

export async function getUserRole() {
  const session = await getCurrentSession()
  return session?.role || null
}
