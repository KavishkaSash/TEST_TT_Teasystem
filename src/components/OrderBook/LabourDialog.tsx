'use client'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { Badge } from '../ui/badge'

// Inlined types
interface Product {
  id: string
  name: string
  quantity: number
  labourCount?: number
}

interface SalesOrder {
  shipmentNo: string
  trader: string
  products: Product[]
}

// Inlined mock data
const salesOrders: SalesOrder[] = [
  // Add your mock data here - replace this with your actual salesOrders data
  // Example structure:
  // {
  //   shipmentNo: "SH001",
  //   trader: "Trader A",
  //   products: [
  //     { id: "1", name: "Product 1", quantity: 10, labourCount: 5 },
  //     { id: "2", name: "Product 2", quantity: 20, labourCount: 3 }
  //   ]
  // }
]

interface LabourDialogProps {
  selectedShipmentNo: string
}

export default function LabourDialog({
  selectedShipmentNo,
}: LabourDialogProps) {
  const [open, setOpen] = useState(false)
  
  const getLabourCount = (order: SalesOrder) =>
    order.products.reduce(
      (total, product) => total + (product.labourCount || 0),
      0,
    )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center space-x-2 border-[#875A7B] text-sm text-[#875A7B] hover:bg-[#875A7B] hover:text-white"
        >
          Labour Count
          {(() => {
            const shipment = salesOrders.find(
              (s) => s.shipmentNo === selectedShipmentNo,
            )
            const count = shipment ? getLabourCount(shipment) : 0
            return (
              <>
                {count > 0 && (
                  <Badge
                    variant="destructive"
                    className="ml-2 flex h-6 w-6 items-center justify-center p-0 text-xs"
                  >
                    {count}
                  </Badge>
                )}
              </>
            )
          })()}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>All Shipment Labour Summary</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4">
          {salesOrders.map((order) => {
            const labourCount = getLabourCount(order)
            const isSelected = order.shipmentNo === selectedShipmentNo
            return (
              <div
                key={order.shipmentNo}
                className={`flex items-center justify-between rounded-md border p-4 ${
                  isSelected ? 'border-[#875A7B] bg-[#F3E8F1]' : 'bg-gray-50'
                }`}
              >
                <div>
                  <p className="font-medium text-gray-800">
                    {order.shipmentNo}
                  </p>
                  <p className="text-sm text-gray-500">{order.trader}</p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-semibold text-[#875A7B]">
                    {labourCount}
                  </span> 
                  <p className="text-xs text-gray-500">Labours</p>
                </div>
              </div>
            )
          })}
        </div>
      </DialogContent>
    </Dialog>
  )
}