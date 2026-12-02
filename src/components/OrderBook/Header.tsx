"use client"
import type React from "react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

interface HeaderProps {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  const router = useRouter()

  const handleRefresh = () => {
    router.refresh()
  }

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Tea Tang Logo */}
            <div className="flex items-center">
              <img
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRW6ioaEiX1dd7w5Js79VazfBuY_IJx3EcSdw&s"
                alt="Tea Tang Logo"
                width={50}
                height={50}
                className="rounded-md shadow-sm"
              />
            </div>
           
            {/* Title and Subtitle */}
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                <span className="mr-2">Tea Tang</span>
                {title}
              </h1>
              {subtitle && (
                <p className="text-gray-600 mt-1 text-sm">{subtitle}</p>
              )}
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex items-center space-x-2">
            <Button 
              onClick={handleRefresh}
              variant="outline"
              size="sm"
            >
              Refresh
            </Button>
            {actions}
          </div>
        </div>
      </div>
    </header>
  )
}
