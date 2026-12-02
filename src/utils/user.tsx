import React, { use, useEffect } from 'react'
// import { cookies } from 'next/headers'

interface UserProps {
  usern: string
}

// Global object to temporarily store user role
export const userw = {
  role: '',
}

export const User = ({ usern }: UserProps): JSX.Element => {
  return <div>Role set to: {usern}</div>
}

export const getUserRole = (): string | null => {
  if (typeof window === 'undefined') return null

  const cookieString = document.cookie
  const match = cookieString.match(/(?:^|; )user-role=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : null
}
