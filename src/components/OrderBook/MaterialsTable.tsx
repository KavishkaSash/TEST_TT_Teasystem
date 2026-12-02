'use client'

import { useState } from 'react'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { BottleneckDialog } from './BottleneckDialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Hash,
  Calendar,
  Package2,
  Archive,
  FileText,
  Calculator,
  Truck,
  Package,
  AlertTriangle,
  Martini,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Material } from './types'
import { formatNumber, formatDate } from './utils/orderBookHelpers'
import { ArtworkStatus } from './DetailedArtworkStatus'
import { SupplierDialog } from '@/components/OrderBook/supplierAnalysis/supplier-dialog'

interface MaterialsTableProps {
  materials:
    | Material[]
    | { product: Material[]; product_code?: string; product_name?: string }
  productCode?: string
  productName?: string
  onShowNotification: (
    message: string,
    type?: 'success' | 'error' | 'warning',
  ) => void
  shipmentId: number
  shipmentName: string
  productId: number
}

export function MaterialsTable({
  materials,
  productCode,
  productName,
  onShowNotification,
  shipmentId,
  shipmentName,
  productId,
}: MaterialsTableProps) {
  const [showBottleneckDialog, setShowBottleneckDialog] = useState(false)
  const [description, setDescription] = useState<any>()
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(
    null,
  )
  const [bottleneckContext, setBottleneckContext] = useState<{
    referenceType: 'stock_move'
    referenceId: number
    referenceName: string
    displayType: string
    additionalData: any
  } | null>(null)

  // Handle both array format (Page A) and object format (Page B)
  const materialsList = Array.isArray(materials)
    ? materials
    : materials?.product || []
  const displayProductCode =
    productCode ||
    (materials && !Array.isArray(materials) ? materials.product_code : '')
  const displayProductName =
    productName ||
    (materials && !Array.isArray(materials) ? materials.product_name : '')

  const handleMaterialHover = (material: Material) => {
    console.log('Material hovered:', material.code)
  }

  const handleAddBottleneck = (material: Material) => {
    setSelectedMaterial(material)

    // Simple approach: just use the material code as a string and convert to number
    // Extract numbers from material code, if no numbers use a simple hash

    setBottleneckContext({
      referenceType: 'stock_move',
      referenceId: material.stockMoveId || 0,
      referenceName: `${productName} - ${material.code}`,
      displayType: 'Component Level',
      additionalData: {
        shipmentId: shipmentId,
        shipmentName: shipmentName,
        productId: productId,
        productName: productName,
        componentId: material.code,
        componentName: material.code,
        materialDescription: material.description,
      },
    })

    setShowBottleneckDialog(true)
  }

  const getQuantityColor = (qty1: number, qty2: number) => {
    if (qty1 == qty2) return 'bg-green-100 text-green-800'
    // if (qty >= 100) return 'bg-yellow-100 text-yellow-800'
    else return 'bg-red-100 text-red-800'
  }

  const [selectedSupplier, setSelectedSupplier] = useState<any | null>(null)

  const handleRowClick = (supplier: any) => {
    setSelectedSupplier(supplier)
  }

  const handleCloseDialog = () => {
    setSelectedSupplier(null)
  }

  const getDeliveryStatusColor = (
    expDate: string | undefined,
    orderQty: number,
    recevedQty: number,
  ) => {
    if (!expDate) return 'bg-gray-100 text-gray-800'

    const today = new Date()
    const deliveryDate = new Date(expDate)
    const isLate = deliveryDate < today
    const isFullyReceived = orderQty === recevedQty

    if (isFullyReceived) return 'bg-green-100 text-green-800'
    if (isLate) return 'bg-red-100 text-red-800'
    return 'bg-yellow-100 text-yellow-800'
  }

  const isShortage = (material: Material) => {
    return (material.handOnQty || 0) < (material.orderQty || 0)
  }

  return (
    <div className="relative overflow-hidden rounded-lg border bg-white">
      {/* Header Section */}
      <div className="border-b bg-gray-50 px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h6 className="font-medium text-gray-900">{displayProductName}</h6>
            <p className="text-sm text-gray-500">
              Product Code: {displayProductCode}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline">
              {materialsList.length} material
              {materialsList.length !== 1 ? 's' : ''}
            </Badge>
            {materialsList.some(isShortage) && (
              <Badge variant="destructive" className="text-xs">
                {materialsList.filter(isShortage).length} shortage
                {materialsList.filter(isShortage).length !== 1 ? 's' : ''}
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b bg-gray-50">
              <TableHead className="font-semibold">
                <div className="flex items-center space-x-2">
                  <Hash className="h-4 w-4" />
                  <span>Code</span>
                </div>
              </TableHead>

              <TableHead className="font-semibold">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>Description</span>
                </div>
              </TableHead>
              <TableHead className="font-semibold">
                <div className="flex items-center space-x-2">
                  <Archive className="h-4 w-4" />
                  <span>UOM</span>
                </div>
              </TableHead>
              <TableHead className="font-semibold">
                <div className="flex items-center space-x-2">
                  <Archive className="h-4 w-4" />
                  <span>Required Qty</span>
                </div>
              </TableHead>
              <TableHead className="font-semibold">
                <div className="flex items-center space-x-2">
                  <Archive className="h-4 w-4" />
                  <span>Allocated Qty</span>
                </div>
              </TableHead>
              {/* <TableHead className="font-semibold">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>PO Date</span>
                </div>
              </TableHead> */}
              <TableHead className="font-semibold">
                <div className="flex items-center space-x-2">
                  <FileText className="h-4 w-4" />
                  <span>PO Number</span>
                </div>
              </TableHead>
              <TableHead className="font-semibold">
                <div className="flex items-center space-x-2">
                  <Truck className="h-4 w-4" />
                  <span>Exp Delivery</span>
                </div>
              </TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Artwork</TableHead>
              <TableHead className="font-semibold">Bottleneck</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-200">
            {materialsList.length > 0 ? (
              materialsList.map((material, index) => (
                <HoverCard key={`${material.code}-${index}`}>
                  <HoverCardTrigger asChild>
                    <TableRow
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${
                        isShortage(material)
                          ? 'border-l-4 border-l-red-500 bg-red-50'
                          : ''
                      }`}
                      onMouseEnter={() => handleMaterialHover(material)}
                    >
                      <TableCell
                        className="font-mono text-sm"
                        onClick={() => {
                          console.log('text')
                          setDescription(material.description)
                          handleRowClick(material.code)
                        }}
                      >
                        <div className="font-medium text-gray-900">
                          {material.code}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="text-sm text-gray-900">
                          {material.description}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-gray-900">
                          {material.uom}
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge
                          className={getQuantityColor(
                            Number(material.orderQty),
                            Number(material.allocatedQty),
                          )}
                        >
                          {formatNumber(material.orderQty || 0)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={getQuantityColor(
                            Number(material.orderQty),
                            Number(material.allocatedQty),
                          )}
                        >
                          {formatNumber(material.allocatedQty || 0)}
                        </Badge>
                      </TableCell>

                      {/* <TableCell>
                        <Badge className={getQuantityColor(material.handOnQty)}>
                          {formatNumber(material.orderQty || 0)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getQuantityColor(material.handOnQty)}>
                          {formatNumber(material.allocatedQty || 0)}
                        </Badge>
                      </TableCell> */}

                      {/* <TableCell>
                        {material.orderDate
                          ? new Date(material.orderDate).toLocaleDateString(
                              'en-GB',
                              {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              },
                            )
                          : 'N/A'}
                      </TableCell> */}

                      <TableCell className="font-mono text-sm">
                        {material.poNumber || '-'}
                      </TableCell>

                      {/* <TableCell className="text-center font-medium">
                        {formatNumber(material.recevedQty || 0)}
                      </TableCell> */}

                      <TableCell>
                        <Badge
                          className={getDeliveryStatusColor(
                            material.expDeliveryDate,
                            material.orderQty || 0,
                            material.recevedQty || 0,
                          )}
                        >
                          {material.expDeliveryDate
                            ? new Date(
                                material.expDeliveryDate,
                              ).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                            : 'No Date'}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <MaterialStatus material={material} />
                      </TableCell>

                      <TableCell>
                        <ArtworkStatus
                          onShowNotification={onShowNotification}
                          material={material}
                        />
                      </TableCell>

                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAddBottleneck(material)}
                          className="border-[#875A7B] px-2 text-xs text-[#875A7B] hover:bg-[#875A7B] hover:text-white"
                        >
                          <AlertTriangle className="mr-1 h-3 w-3" />
                          Add Issue
                        </Button>
                      </TableCell>
                    </TableRow>
                  </HoverCardTrigger>

                  <HoverCardContent className="w-80">
                    <MaterialHoverDetails material={material} />
                  </HoverCardContent>
                </HoverCard>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={11}
                  className="py-8 text-center text-gray-500"
                >
                  No materials found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {selectedSupplier && (
        <SupplierDialog
          description={description}
          supplier={selectedSupplier}
          onClose={handleCloseDialog}
        />
      )}

      {/* New Bottleneck Dialog */}
      {bottleneckContext && (
        <BottleneckDialog
          open={showBottleneckDialog}
          onOpenChange={setShowBottleneckDialog}
          referenceType={bottleneckContext.referenceType}
          referenceId={bottleneckContext.referenceId}
          referenceName={bottleneckContext.referenceName}
          displayType={bottleneckContext.displayType}
          additionalData={bottleneckContext.additionalData}
        />
      )}
    </div>
  )
}

function MaterialStatus({ material }: { material: Material }) {
  const availabilityStatus = material.availabilityStatus?.toLowerCase()

  // Use API availability status if available, otherwise fallback to calculated availability
  if (availabilityStatus === 'sufficient') {
    return (
      <Badge className="border-green-200 bg-green-100 text-green-800">
        Sufficient
      </Badge>
    )
  } else if (availabilityStatus === 'insufficient') {
    return (
      <Badge className="border-red-200 bg-red-100 text-red-800">
        Insufficient
      </Badge>
    )
  }

  // else {
  //   // Fallback to quantity-based calculation for cases where availabilityStatus is not provided
  //   const availability = material.orderQty
  //     ? (material.handOnQty / material.orderQty) * 100
  //     : 100

  //   if (availability >= 100) {
  //     return (
  //       <Badge className="border-green-200 bg-green-100 text-green-800">
  //         Available
  //       </Badge>
  //     )
  //   } else if (availability >= 50) {
  //     return (
  //       <Badge className="border-yellow-200 bg-yellow-100 text-yellow-800">
  //         Partial
  //       </Badge>
  //     )
  //   } else {
  //     return (
  //       <Badge className="border-red-200 bg-red-100 text-red-800">
  //         Low Stock
  //       </Badge>
  //     )
  //   }
  // }
}

function MaterialHoverDetails({ material }: { material: Material }) {
  const shortage = Math.max(
    0,
    (material.orderQty || 0) - (material.handOnQty || 0),
  )

  return (
    <div className="space-y-3">
      <div>
        <h4 className="font-semibold text-gray-900">{material.code}</h4>
        <p className="text-sm text-gray-600">{material.description}</p>
        {shortage > 0 && (
          <div className="mt-2 rounded-md bg-red-50 p-2">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <span className="text-sm font-medium text-red-800">
                Shortage: {formatNumber(shortage)} units
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Package className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Inventory</span>
          </div>
          <div className="space-y-1 pl-6">
            <div>
              On Hand:{' '}
              <strong className={shortage > 0 ? 'text-red-600' : ''}>
                {formatNumber(material.handOnQty)}
              </strong>
            </div>
            {material.orderQty && (
              <div>
                Required: <strong>{formatNumber(material.orderQty)}</strong>
              </div>
            )}
            {material.recevedQty && (
              <div>
                Received: <strong>{formatNumber(material.recevedQty)}</strong>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Timeline</span>
          </div>
          <div className="space-y-1 pl-6">
            <div>Ordered: {material.orderDate}</div>
            {material.expDeliveryDate && (
              <div>Expected: {formatDate(material.expDeliveryDate)}</div>
            )}
          </div>
        </div>
      </div>

      {material.poNumber && (
        <div className="border-t pt-2">
          <div className="flex items-center space-x-2 text-sm">
            <Truck className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">PO Number: </span>
            <strong>{material.poNumber}</strong>
          </div>
        </div>
      )}
    </div>
  )
}
