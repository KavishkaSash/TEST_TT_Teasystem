"use client"

import { useState, useEffect } from "react"
import { Wifi, WifiOff, AlertCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export function ConnectionStatus() {
  const [isOnline, setIsOnline] = useState(true)
  const [usingFallback, setUsingFallback] = useState(false)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    // Check if we're using fallback data by looking at console warnings
    const originalWarn = console.warn
    console.warn = (...args) => {
      if (args[0]?.includes?.("API request failed, using fallback data")) {
        setUsingFallback(true)
      }
      originalWarn.apply(console, args)
    }

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
      console.warn = originalWarn
    }
  }, [])

  if (!isOnline) {
    return (
      <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
        <WifiOff className="h-3 w-3 mr-1" />
        Offline
      </Badge>
    )
  }

  if (usingFallback) {
    return (
      <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
        <AlertCircle className="h-3 w-3 mr-1" />
        Demo Mode
      </Badge>
    )
  }

  return (
    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
      <Wifi className="h-3 w-3 mr-1" />
      Connected
    </Badge>
  )
}
