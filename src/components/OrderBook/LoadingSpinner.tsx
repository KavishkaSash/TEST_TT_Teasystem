"use client"

import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg"
  text?: string
  className?: string
  variant?: "default" | "primary" | "muted"
}

export function LoadingSpinner({ size = "md", text, className, variant = "default" }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  }

  const variantClasses = {
    default: "text-gray-600",
    primary: "text-blue-600",
    muted: "text-gray-400",
  }

  return (
    <div className={cn("flex items-center justify-center space-x-2", className)}>
      <Loader2 className={cn("animate-spin", sizeClasses[size], variantClasses[variant])} />
      {text && <span className={cn("text-sm", variantClasses[variant])}>{text}</span>}
    </div>
  )
}
