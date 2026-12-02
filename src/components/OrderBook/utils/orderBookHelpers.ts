import type { Bottleneck } from "../types"

export function getStatusColor(status: string): string {
  const colors = {
    confirmed: "bg-green-100 text-green-800 border-green-200",
    draft: "bg-gray-100 text-gray-800 border-gray-200",
    planning: "bg-blue-100 text-blue-800 border-blue-200",
    cancelled: "bg-red-100 text-red-800 border-red-200",
    completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  }
  return colors[status as keyof typeof colors] || colors.draft
}

export function getConditionColor(condition: string): string {
  const colors = {
    Bulk: "bg-orange-100 text-orange-800 border-orange-200",
    "Value Addition": "bg-purple-100 text-purple-800 border-purple-200",
    Premium: "bg-yellow-100 text-yellow-800 border-yellow-200",
  }
  return colors[condition as keyof typeof colors] || colors.Bulk
}

export function getProductionStateColor(state: number): string {
  const colors = {
    0: "bg-gray-100 text-gray-800 border-gray-200",
    1: "bg-blue-100 text-blue-800 border-blue-200",
    2: "bg-green-100 text-green-800 border-green-200",
  }
  return colors[state as keyof typeof colors] || colors[0]
}

export function getProductionStateText(state: number): string {
  const texts = {
    0: "Not Started",
    1: "In Progress",
    2: "Completed",
  }
  return texts[state as keyof typeof texts] || "Unknown"
}

export function getAvailabilityColor(percentage: number): string {
  if (percentage >= 80) return "text-green-600"
  if (percentage >= 50) return "text-yellow-600"
  return "text-red-600"
}

export function getPriorityColor(priority: string): string {
  const colors = {
    high: "bg-red-100 text-red-800 border-red-200",
    medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
    low: "bg-green-100 text-green-800 border-green-200",
  }
  return colors[priority as keyof typeof colors] || colors.medium
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  const dateObj = typeof date === "string" ? new Date(date) : date
  return dateObj.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...options,
  })
}

export function formatNumber(num: number | undefined | null, options?: Intl.NumberFormatOptions): string {
  if (num == null) return "-"
  return num.toLocaleString("en-US", options)
}

export function calculatePercentage(value: number, total: number, decimals = 1): number {
  if (total === 0) return 0
  return Math.round((value / total) * 100 * Math.pow(10, decimals)) / Math.pow(10, decimals)
}

export function hasBottlenecks(product: any): boolean {
  return (
    (product.teaMaterialAvailability && product.teaMaterialAvailability < 80) ||
    (product.rawMaterialAvailability && product.rawMaterialAvailability < 80) ||
    product.productionState === 0
  )
}

export function generateBottleneckMessage(bottleneck: Bottleneck, action: "added" | "resolved"): string {
  const actionText = action === "added" ? "added to" : "resolved for"
  return `Bottleneck ${actionText} ${bottleneck.department} department: ${bottleneck.description}`
}

export function debounce<T extends (...args: any[]) => any>(func: T, wait: number): T {
  let timeout: NodeJS.Timeout
  return ((...args: any[]) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }) as T
}

export function validateRequired(fields: Record<string, any>): string[] {
  const errors: string[] = []
  Object.entries(fields).forEach(([key, value]) => {
    if (!value || (typeof value === "string" && value.trim() === "")) {
      errors.push(`${key} is required`)
    }
  })
  return errors
}