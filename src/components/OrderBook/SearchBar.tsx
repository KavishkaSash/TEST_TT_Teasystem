'use client'

import { useState, useEffect } from 'react'
import { Search, X, Filter } from 'lucide-react'

// Simple debounce utility
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

interface SearchBarProps {
  onSearch: (query: string) => void
  placeholder?: string
}

export function SearchBar({
  onSearch,
  placeholder = 'Search...',
}: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)

  // Debounced search function
  const debouncedSearch = debounce((searchQuery: string) => {
    onSearch(searchQuery)
    setIsSearching(false)
  }, 300)

  useEffect(() => {
    if (query !== '') {
      setIsSearching(true)
    }
    debouncedSearch(query)
  }, [query])

  const handleClear = () => {
    setQuery('')
    setIsSearching(false)
    onSearch('')
  }

  const searchHints = [
    "Try: Customer name (e.g., 'Global Tea')",
    "Try: Contract number (e.g., 'E/25/000361')",
    "Try: Shipment number (e.g., 'SH-2024')",
    "Try: Trader name (e.g., 'John Smith')",
    "Try: Country (e.g., 'United States')",
  ]

  return (
    <div className="space-y-3">
      <div className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-md border border-gray-300 py-2 pl-10 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {query && (
            <button
              onClick={handleClear}
              className="absolute right-1 top-1/2 flex h-6 w-6 -translate-y-1/2 transform items-center justify-center rounded p-0 hover:bg-gray-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {isSearching && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 transform">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
          </div>
        )}
      </div>

      {/* Search Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {query && (
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
              <Filter className="mr-1 h-3 w-3" />
              Searching: &quot;{query}&quot;
            </span>
          )}
        </div>
      </div>

      {/* Search Hints */}
      {/* {!query && (
        <div className="space-y-1 text-xs text-gray-500">
          <p className="font-medium">Search by:</p>
          <ul className="ml-2 list-inside list-disc space-y-0.5">
            {searchHints.map((hint, index) => (
              <li key={index}>{hint}</li>
            ))}
          </ul>
        </div>
      )} */}
    </div>
  )
}
