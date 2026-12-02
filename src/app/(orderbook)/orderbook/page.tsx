"use client"
import { OrderBookProvider } from "@/components/OrderBook/OrderBookProvider"
import { SalesOrdersTable } from "@/components/OrderBook/SalesOrdersTable"
import { SearchBar } from "@/components/OrderBook/SearchBar"
import { Header } from "@/components/OrderBook/Header"
import { ErrorBoundary } from "@/components/OrderBook/ErrorBoundary"
import { useState } from "react"
import { ConnectionStatus } from "@/components/OrderBook/ConnectionStatus"

export default function OrderBookPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [odooConfig, setOdooConfig] = useState<{ baseUrl: string; apiKey: string } | null>(null)
  
  const handleConfigChange = (config: { baseUrl: string; apiKey: string }) => {
    setOdooConfig(config)
  }
  
  return (
    <ErrorBoundary>
      <OrderBookProvider>
        <div className="min-h-screen bg-gray-50 p-4">
          {/* Option 1: Complete full width - remove max-width entirely */}
          <div className="w-full space-y-6">
            <Header
              title="Order Book"
              subtitle="Track shipments, products, and materials"
              actions={<ConnectionStatus />}
            />
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-1 border-b">
                <SearchBar onSearch={setSearchQuery} placeholder="Search shipments, customers, or order numbers..." />
              </div>
              <SalesOrdersTable searchQuery={searchQuery} />
            </div>
          </div>
          

        </div>
      </OrderBookProvider>
    </ErrorBoundary>
  )
}
