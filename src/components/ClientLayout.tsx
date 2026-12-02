// components/ClientLayout.tsx
'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { usePathname } from 'next/navigation'

import { NotificationSidebar } from './SampleTracking/NotificationSidebar'
import Sidebar from './SideBar'
import { AuditSidebar } from './SupplierAudit/AuditSidebar'
import type { RoleType } from '@/app/types/userRoleTypes'



interface ClientLayoutProps {
  children: React.ReactNode
  isAuthPage: boolean
  userEmail: string | null
  userRole: RoleType
  userName: string | null
}

export default function ClientLayout({
  children,
  isAuthPage,
  userEmail,
  userRole,
  userName
}: ClientLayoutProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const pathname = usePathname() ?? ''

  // Check if current path is supplier-audit
  const isSupplierAuditPath = pathname?.startsWith('/supplier-audit')

  // Toggle notification sidebar
  const toggleNotifications = () => {
    setShowNotifications(!showNotifications)
  }

  // Retrieve sidebar state from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedState = localStorage.getItem('sidebarExpanded')
      if (savedState !== null) {
        setSidebarExpanded(JSON.parse(savedState))
      }
    }
  }, [])

  // Handle sidebar state change
  const handleSidebarToggle = (expanded: boolean) => {
    setSidebarExpanded(expanded)
    if (typeof window !== 'undefined') {
      localStorage.setItem('sidebarExpanded', JSON.stringify(expanded))
    }
  }

  return (
    <div className="relative flex h-full">
      {!isAuthPage && !isSupplierAuditPath && (
        <div className="h-full flex-shrink-0">
          <Sidebar
            onToggle={handleSidebarToggle}
            defaultExpanded={sidebarExpanded}
            userEmail={userEmail}
            userRole={userRole as RoleType | undefined}
            onNotificationToggle={toggleNotifications}
          />
        </div>
      )}

      {!isAuthPage && isSupplierAuditPath && (
        <div className="h-full flex-shrink-0">
          <AuditSidebar
            userName={userName}
            userRole={userRole}
          />
        </div>
      )}

      <main
        className={cn(
          'flex-1 transition-all duration-300 ease-in-out',
          'h-full min-h-0 overflow-y-auto',
          // Adjust margin when notification sidebar is open
          showNotifications && !isAuthPage && !isSupplierAuditPath ? 'mr-80' : ''
        )}
      >
        <div className="mx-auto w-full">{children}</div>
      </main>

      {/* Notification Sidebar - only shown when not in supplier-audit */}
      {showNotifications && !isAuthPage && !isSupplierAuditPath && (
        <NotificationSidebar onClose={() => setShowNotifications(false)} />
      )}
    </div>
  )
}
