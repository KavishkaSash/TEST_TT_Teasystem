// app/contexts/UserContext.tsx
'use client'
import React, { createContext, useContext, ReactNode } from 'react'
import { RoleType } from '../types/userRoleTypes'

interface UserContextType {
  userEmail: string | null
  userRole: RoleType
  userName: string | null
}

const UserContext = createContext<UserContextType | undefined>(undefined)

interface UserProviderProps {
  children: ReactNode
  userEmail?: string | null
  userRole?: RoleType
  userName?: string | null
}

export const UserProvider: React.FC<UserProviderProps> = ({
  children,
  userEmail = null,
  userRole = null,
  userName = null
}) => {
  const value: UserContextType = {
    userEmail,
    userRole,
    userName,
  }

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  )
}

export const useUser = () => {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}