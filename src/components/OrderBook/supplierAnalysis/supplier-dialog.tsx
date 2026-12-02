'use client'

import { AnalyticsCharts } from '@/components/OrderBook/supplierAnalysis/analytics-charts'
import { PurchasingTable } from '@/components/OrderBook/supplierAnalysis/purchasing-table'
import { MaterialTable } from '@/components/OrderBook/supplierAnalysis/material-dialog'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useHook } from '@/components/OrderBook/supplierAnalysis/hook/useHook'

interface Supplier {
  id: string
  name: string
  description: string
  status: string
  location: string
  rating: number
  totalOrders: number
  lastOrder: string
  avgLeadTime?: number
  avgPrice?: number
  totalValue?: number
}

interface SupplierDialogProps {
  description: any
  supplier: any
  onClose: () => void
  productId?: string
}

export function SupplierDialog({
  supplier,
  description,
  onClose,
  productId = 'ERSACK0001',
}: SupplierDialogProps) {
  const [showPurchasing, setShowPurchasing] = useState(false)
  const { getQty } = useHook()
  const [data, setData] = useState()
  const [showMaterial, setShowMaterial] = useState(false)

  const dialogStyle = {
    position: 'fixed' as const,
    left: '50%',
    top: '50%',
    transform: 'translate(-50%, -50%)',
    zIndex: 1000,
  }

  useEffect(() => {
    const fetchData = async () => {
      const sem = await getQty(supplier)
      // Limit to 3 decimal points
      const formattedValue: any = parseFloat(sem).toFixed(3)
      setData(formattedValue)
    }
    fetchData()
  }, [supplier])

  // Separate effect to log when data changes
  useEffect(() => {
    console.log('Data updated:', data)
  }, [data])

  return (
    <>
      <div
        className="z-999 fixed inset-0 w-full bg-black/20"
        onClick={onClose}
      />

      <Card
        className="max-h-[90%] w-[1200px] rounded-none border-2 border-border bg-white shadow-2xl"
        style={dialogStyle}
      >
        <CardHeader className="border-b border-border px-4 pb-2 pt-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center justify-center gap-2">
              <CardTitle className="text-sm font-bold text-foreground">
                {supplier}
              </CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                {description}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center bg-slate-100">
                <p>O1ES : </p>
                {data && (
                  <Badge variant="destructive" className="ml-2">
                    {data} g
                  </Badge>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-6 w-6 rounded-none p-0 hover:bg-muted"
              >
                ×
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4">
          {/* Analytics Charts */}
          <AnalyticsCharts supplierId={supplier} />

          {/* Expand Previous Purchasing Button */}
          <div className=" border-t border-border ">
            <Button
              variant="outline"
              onClick={() => {
                setShowPurchasing(!showPurchasing)
                setShowMaterial(false)
              }}
              className="h-8 w-full rounded-none border-border text-sm hover:bg-muted"
            >
              <span className="">Expand Previous Purchasing</span>
              {showPurchasing ? '▲' : '▼'}
            </Button>
          </div>

          {/* Purchasing History Table */}
          {showPurchasing && (
            <div className="">
              <MaterialTable supplierId={supplier} />
            </div>
          )}

          {/* Expand Metirial Show Button */}
          <div className=" border-t border-border ">
            <Button
              variant="outline"
              onClick={() => {
                setShowMaterial(!showMaterial)
                setShowPurchasing(false)
              }}
              className="h-8 w-full rounded-none border-border text-sm hover:bg-muted"
            >
              <span className="">Expand Material Allocation Details</span>
              {showMaterial ? '▲' : '▼'}
            </Button>
          </div>

          {/* Purchasing History Table */}
          {showMaterial && (
            <div className="">
              <PurchasingTable supplierId={supplier} />
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}
