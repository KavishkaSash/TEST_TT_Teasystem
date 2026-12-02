'use client'

import React from 'react'
import Sidebar from '@/components/SideBar'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen">
      <main className="flex-1 bg-background transition-[margin] duration-300 ease-in-out">
        <div className="mx-0 ">{children}</div>
      </main>
    </div>

  )
}
