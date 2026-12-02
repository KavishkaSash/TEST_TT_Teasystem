'use client'

import React, { useState, useEffect } from 'react'
import { useExpandedOrderData } from './hooks/useOrderBookQueries'
import { ProductsTable } from './ProductsTable'
import { LoadingSpinner } from './LoadingSpinner'
import { BottleneckDialog } from './BottleneckDialog'
import { ComplianceDialog } from './ComplianceDialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  AlertTriangle,
  FileText,
  X,
  ChevronDown,
  ChevronRight,
  Package,
  Clock,
} from 'lucide-react'
import type { Shipment, Bottleneck } from './types'
import { getPriorityColor } from './utils/orderBookHelpers'
import CountdownTimer from './CountdownTimer' // Import the separated component

// Labour Dialog Component
// Labour Dialog Component
interface LabourDialogProps {
  selectedShipmentNo: string
  labourCount?: number
}

function LabourDialog({ selectedShipmentNo, labourCount }: LabourDialogProps) {
  const [labourDialogOpen, setLabourDialogOpen] = useState(false)

  return (
    <Dialog open={labourDialogOpen} onOpenChange={setLabourDialogOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center space-x-2 border-[#875A7B] text-sm text-[#875A7B] hover:bg-[#875A7B] hover:text-white"
        >
          Labour Count
         
            <Badge
              variant="destructive"
              className="ml-2 flex h-6 w-6 items-center justify-center p-0 text-xs"
            >
              {labourCount}
            </Badge>
    
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Labour Summary - {selectedShipmentNo}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="flex items-center justify-between rounded-md border border-[#875A7B] bg-[#F3E8F1] p-4">
            <div>
              <p className="font-medium text-gray-800">{selectedShipmentNo}</p>
              <p className="text-sm text-gray-500">Current Shipment</p>
            </div>
            <div className="text-right">
              <span className="text-lg font-semibold text-[#875A7B]">
                {labourCount}
              </span>
              <p className="text-xs text-gray-500">Labours</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

interface OrderDetailsExpandedProps {
  shipment: Shipment
  onShowNotification: (
    message: string,
    type?: 'success' | 'error' | 'warning',
  ) => void
}

export function OrderDetailsExpanded({
  shipment,
  onShowNotification,
}: OrderDetailsExpandedProps) {
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null)
  const [showBottleneckDialog, setShowBottleneckDialog] = useState(false)
  const [showComplianceDialog, setShowComplianceDialog] = useState(false)
  const [showProducts, setShowProducts] = useState(true)
  const [labourDialogOpen, setLabourDialogOpen] = useState(false)

  const {
    data: finishGood,
    isLoading,
    error,
  } = useExpandedOrderData(shipment.id)

  const handleProductToggle = (productId: string) => {
    setExpandedProduct(expandedProduct === productId ? null : productId)
  }

  const handleAddBottleneck = (bottleneck: Omit<Bottleneck, 'id'>) => {
    onShowNotification(`Bottleneck added: ${bottleneck.description}`, 'success')
    setShowBottleneckDialog(false)
  }

  const handleSolveBottleneck = (bottleneckId: string) => {
    onShowNotification('Bottleneck marked as resolved', 'success')
  }

  if (isLoading) {
    return (
      <div className="bg-gray-50 px-6 py-4">
        <LoadingSpinner size="md" text="Loading order details..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 px-6 py-4">
        <div className="flex items-center space-x-2 text-red-700">
          <AlertTriangle className="h-4 w-4" />
          <span>Failed to load order details: {error.message}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full space-y-4 border-t bg-gray-50">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div>
              <span className="text-sm font-semibold">Shipment Number:</span>
              <div className="h-16 items-center justify-center border-2 border-[#875A7B] p-3">
                <h2 className="text-2xl font-bold text-gray-800">
                  {shipment.shipmentNo}
                </h2>
              </div>
            </div>

            <div className="border-1 flex-row items-center justify-center gap-2">
              <CountdownTimer orderDate={shipment.orderDate} shipmentStatus={shipment.status} createdDate={shipment.first_shipment_date}/>

            </div>

      <div className="flex items-center space-x-3">
  <div className="flex flex-col items-center space-y-1">
    <div className="relative h-12 w-12">
      <svg
        className="h-12 w-12 -rotate-90 transform"
        viewBox="0 0 36 36"
      >
        <circle
          cx="18"
          cy="18"
          r="16"
          stroke="#e5e7eb"
          strokeWidth="3"
          fill="none"
        />
        <circle
          cx="18"
          cy="18"
          r="16"
          stroke="#10b981"
          strokeWidth="3"
          fill="none"
          strokeDasharray={`${((shipment.teaMaterialAvailable || 0) / 100) * 100.53} 100.53`}
          strokeLinecap="round"
          className="transition-all duration-300"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-bold text-gray-800">
          {Math.round(shipment.teaMaterialAvailable || 0)}%
        </span>
      </div>
    </div>
    <p className="text-center text-xs font-medium text-green-700">
      Tea
    </p>
  </div>
  <div className="flex flex-col items-center space-y-1">
    <div className="relative h-12 w-12">
      <svg
        className="h-12 w-12 -rotate-90 transform"
        viewBox="0 0 36 36"
      >
        <circle
          cx="18"
          cy="18"
          r="16"
          stroke="#e5e7eb"
          strokeWidth="3"
          fill="none"
        />
        <circle
          cx="18"
          cy="18"
          r="16"
          stroke="#875A7B"
          strokeWidth="3"
          fill="none"
          strokeDasharray={`${((shipment.anotherMaterialAvailable || 0) / 100) * 100.53} 100.53`}
          strokeLinecap="round"
          className="transition-all duration-300"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-bold text-gray-800">
          {Math.round(shipment.anotherMaterialAvailable || 0)}%
        </span>
      </div>
    </div>
    <p className="text-center text-xs font-medium text-purple-700">
      Raw
    </p>
  </div>
</div>

            <div>
<LabourDialog 
                selectedShipmentNo={shipment.shipmentNo} labourCount={shipment.labor_count_sum}/>            </div>

            <div className="flex items-center justify-center space-x-2">
              <BottleneckDialog
                open={showBottleneckDialog}
                onOpenChange={setShowBottleneckDialog}
                referenceType="pre_shipment"
                referenceId={shipment.id}
                referenceName={shipment.shipmentNo}
                displayType="Pre-Shipment Level"
                additionalData={{
                  shipmentId: shipment.id,
                  shipmentName: shipment.shipmentNo,
                }}
              />
              <ComplianceDialog
                open={showComplianceDialog}
                onOpenChange={setShowComplianceDialog}
                shipmentId={shipment.id}
                shipmentName={shipment.shipmentNo}
              />
            </div>
          </div>
        </div>
      </div>

      <Separator />

      <div className="px-6 py-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5 text-[#875A7B]" />
                <span>Products in this Shipment</span>
                <Badge variant="secondary">
                  {finishGood?.products?.length || 0} items
                </Badge>
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowProducts(!showProducts)}
                className="text-[#875A7B] hover:bg-[#875A7B]/10"
              >
                {showProducts ? (
                  <>
                    <ChevronDown className="mr-1 h-4 w-4" />
                    Hide Products
                  </>
                ) : (
                  <>
                    <ChevronRight className="mr-1 h-4 w-4" />
                    Show Products
                  </>
                )}
              </Button>
            </div>
          </CardHeader>
          {showProducts && (
            <CardContent className="p-0">
              {finishGood?.products ? (
                <ProductsTable
                  products={finishGood.products}
                  expandedProduct={expandedProduct}
                  onProductToggle={handleProductToggle}
                  shipmentNo={shipment.shipmentNo}
                  onShowNotification={onShowNotification}
                  shipmentId={shipment.id} // Fixed to use shipment.id
                />
              ) : (
                <div className="py-8 text-center text-gray-500">
                  No products found for this shipment
                </div>
              )}
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  )
}