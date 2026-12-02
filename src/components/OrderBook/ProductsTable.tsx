'use client'

import { useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  Package,
  FileText,
  Calculator,
  TrendingUp,
  Calendar,
  Package2,
  Check,
  X,
} from 'lucide-react'
import { MaterialsTable } from './MaterialsTable'
import { BottleneckDialog } from './BottleneckDialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'
import {
  useMaterials,
  useUpdateTraderInstruction,
} from './hooks/useOrderBookQueries'
import { LoadingSpinner } from './LoadingSpinner'
import type { Product, Bottleneck } from './types'
import {
  getProductionStateColor,
  getProductionStateText,
  getAvailabilityColor,
  formatNumber,
  formatDate,
  hasBottlenecks,
} from './utils/orderBookHelpers'

interface ProductsTableProps {
  products: Product[]
  expandedProduct: string | null
  onProductToggle: (productId: string) => void
  shipmentNo: string
  shipmentId: number // Add shipment ID
  onShowNotification: (
    message: string,
    type?: 'success' | 'error' | 'warning',
  ) => void
}

export function ProductsTable({
  products,
  expandedProduct,
  onProductToggle,
  shipmentNo,
  shipmentId, // Add this prop
  onShowNotification,
}: ProductsTableProps) {
  const [showBottleneckDialog, setShowBottleneckDialog] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [bottleneckContext, setBottleneckContext] = useState<{
    referenceType:
      | 'pre_shipment'
      | 'pre_shipment_line'
      | 'mrp_production'
      | 'mrp_workorder'
      | 'stock_move'
    referenceId: number
    referenceName: string
    displayType: string
    additionalData?: any
  } | null>(null)
  const [showOnlyBottlenecks, setShowOnlyBottlenecks] = useState(false)
  const [showProductionDetails, setShowProductionDetails] = useState(true)
  const [localInstructionState, setLocalInstructionState] = useState<
    Record<string, boolean>
  >({})
  const [confirmationOpen, setConfirmationOpen] = useState(false)
  const [pendingChange, setPendingChange] = useState<{
    id: string
    checked: boolean
  } | null>(null)

  // Add the mutation hook
  const updateTraderInstructionMutation = useUpdateTraderInstruction()

  const filteredProducts = products.filter(
    (product) => !showOnlyBottlenecks || hasBottlenecks(product),
  )

  const handleAddBottleneck = (
    product: Product,
    level: 'product' | 'manufacturing',
  ) => {
    setSelectedProduct(product)

    if (level === 'product') {
      // For Pre-Shipment Line level bottleneck
      setBottleneckContext({
        referenceType: 'pre_shipment_line',
        referenceId: parseInt(product.id),
        referenceName: `${shipmentNo} - ${product.finishgood_no}`,
        displayType: 'Product Level',
        additionalData: {
          shipmentId: shipmentId,
          shipmentName: shipmentNo,
          productId: parseInt(product.id),
          productName: product.finishgood_no,
        },
      })
    } else {
      // For Manufacturing Order level bottleneck
      setBottleneckContext({
        referenceType: 'mrp_production',
        referenceId: parseInt(product.id), // Use the same product ID
        referenceName: `MO: ${product.finishgood_no}`,
        displayType: 'Manufacturing Order Level',
        additionalData: {
          shipmentId: shipmentId,
          shipmentName: shipmentNo,
          productId: parseInt(product.id),
          productName: product.finishgood_no,
        },
      })
    }

    setShowBottleneckDialog(true)
  }

  const handleInstructionToggle = (productId: string, checked: boolean) => {
    setLocalInstructionState((prev) => ({
      ...prev,
      [productId]: checked,
    }))
  }

  const getInstructionReceived = (productId: string) => {
    return localInstructionState[productId] ?? false
  }

  const handleSwitchClick = (id: string, checked: boolean) => {
    setPendingChange({ id, checked })
    setConfirmationOpen(true)
  }

  const handleCancel = () => {
    setConfirmationOpen(false)
    setPendingChange(null)
  }

  const handleConfirm = async () => {
    if (pendingChange) {
      try {
        // Make the API call with the product/line ID
        await updateTraderInstructionMutation.mutateAsync(pendingChange.id)

        // Update local state
        handleInstructionToggle(pendingChange.id, pendingChange.checked)

        // Show success notification
        onShowNotification(
          `Trader instruction marked as ${pendingChange.checked ? 'Received' : 'Pending'}`,
          'success',
        )
      } catch (error) {
        // Show error notification
        onShowNotification(
          'Failed to update trader instruction. Please try again.',
          'error',
        )
        console.error('Error updating trader instruction:', error)
      }
    }
    setConfirmationOpen(false)
    setPendingChange(null)
  }

  interface ProductionStateIndicatorProps {
    status: string
    bomError?: boolean
  }

  const ProductionStateIndicator = ({
    status,
    bomError,
  }: ProductionStateIndicatorProps) => {
    const { color, bgColor, textColor, label } =
      getProductionStateIndicatorColor(status)

    return (
      <div className="flex items-center space-x-2">
        {/* BOM Error Badge - Show first if there's an error */}
        {bomError && (
          <Badge className="border-red-200 bg-red-100 px-2 py-1 text-xs font-medium text-red-800">
            BOM Error
          </Badge>
        )}

        {/* Production Status Badge */}
        <Badge
          className={`${bgColor} ${textColor} px-2 py-1 text-xs ${bomError ? 'opacity-75' : ''}`}
        >
          {label}
        </Badge>
      </div>
    )
  }
  const getProductionStateIndicatorColor = (status: string) => {
    switch (status) {
      case 'draft':
        return {
          color: '#6b7280',
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-800',
          label: 'Draft',
        }
      case 'confirmed':
        return {
          color: '#3b82f6',
          bgColor: 'bg-blue-100',
          textColor: 'text-blue-800',
          label: 'Confirmed',
        }
      case 'progress':
        return {
          color: '#f59e0b',
          bgColor: 'bg-yellow-100',
          textColor: 'text-yellow-800',
          label: 'In Progress',
        }
      case 'to_close':
        return {
          color: '#f97316',
          bgColor: 'bg-orange-100',
          textColor: 'text-orange-800',
          label: 'To Close',
        }
      case 'done':
        return {
          color: '#10b981',
          bgColor: 'bg-green-100',
          textColor: 'text-green-800',
          label: 'Done',
        }
      case 'cancel':
        return {
          color: '#ef4444',
          bgColor: 'bg-red-100',
          textColor: 'text-red-800',
          label: 'Cancelled',
        }
      default:
        return {
          color: '#6b7280',
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-800',
          label: 'Job To Be Created',
        }
    }
  }

  const CircularAvailability = ({
    percentage,
    title,
    color = '#10b981', // Default green color
    titleColor = 'text-green-700', // Default title color class
  }: {
    percentage: number
    title: string
    color?: string
    titleColor?: string
  }) => {
    const roundedPercentage = Math.round(percentage)

    return (
      <div className="flex flex-col items-center space-y-1">
        <div className="relative h-12 w-12">
          <svg className="h-12 w-12 -rotate-90 transform" viewBox="0 0 36 36">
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
              stroke={color}
              strokeWidth="3"
              fill="none"
              strokeDasharray={`${((roundedPercentage || 0) / 100) * 100.53} 100.53`}
              strokeLinecap="round"
              className="transition-all duration-300"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-bold text-gray-800">
              {roundedPercentage}%
            </span>
          </div>
        </div>
        <p className={`text-center text-xs font-medium ${titleColor}`}>
          {title}
        </p>
      </div>
    )
  }

  const LabourAvailability = ({ count }: { count: number }) => {
    return (
      <div className="flex flex-col items-center space-y-1">
        <div className="flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-blue-500 bg-slate-100 text-xs font-semibold text-slate-700">
          {count}
        </div>
        <p className="max-w-20 text-center text-xs text-gray-600">Labours</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-6"></div>

        <div className="ml-auto mr-5 text-right text-sm text-gray-500">
          {filteredProducts.length} of {products.length} products
        </div>
      </div>

      {/* Products Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                {/* <TableHead className="py-5 pe-0 font-semibold"></TableHead> */}
                <TableHead></TableHead>
                <TableHead className="py-5 font-semibold">
                  <div className="flex items-center space-x-2">
                    <Package className="h-4 w-4" />
                    <span>Finish Good No</span>
                  </div>
                </TableHead>
                <TableHead className="font-semibold">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-4 w-4" />
                    <span>Order No</span>
                  </div>
                </TableHead>
                <TableHead className="font-semibold">
                  <div className="flex items-center space-x-2">
                    <Calculator className="h-4 w-4" />
                    <span>Qty</span>
                  </div>
                </TableHead>
                {showProductionDetails && (
                  <>
                    <TableHead className="font-semibold">
                      <div className="flex items-center space-x-2">
                        <TrendingUp className="h-4 w-4" />
                        <span>Production State</span>
                      </div>
                    </TableHead>

                    <TableHead className="font-semibold">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4" />
                        <span>Production Start</span>
                      </div>
                    </TableHead>
                    <TableHead className="font-semibold">
                      <div className="flex items-center space-x-2">
                        <Package2 className="h-4 w-4" />
                        <span>Material Availability</span>
                      </div>
                    </TableHead>
                    <TableHead className="font-semibold">
                      Requested Labours
                    </TableHead>
                  </>
                )}
                <TableHead className="font-semibold">
                  Trader Instruction
                </TableHead>
                <TableHead className="font-semibold">QC</TableHead>
                <TableHead className="font-semibold">Bottleneck</TableHead>
                <TableHead className="font-semibold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product, index) => (
                <ProductRow
                  key={product.id}
                  index={index + 1}
                  product={product}
                  isExpanded={expandedProduct === product.id}
                  onToggle={() => onProductToggle(product.id)}
                  onAddBottleneck={handleAddBottleneck}
                  showProductionDetails={showProductionDetails}
                  onShowNotification={onShowNotification}
                  getInstructionReceived={getInstructionReceived}
                  handleSwitchClick={handleSwitchClick}
                  ProductionStateIndicator={ProductionStateIndicator}
                  CircularAvailability={CircularAvailability}
                  LabourAvailability={LabourAvailability}
                  shipmentNo={shipmentNo}
                  shipmentId={shipmentId}
                />
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog open={confirmationOpen} onOpenChange={setConfirmationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Change</DialogTitle>
          </DialogHeader>
          <p className="py-4">
            Are you sure you want to change the status to{' '}
            {pendingChange?.checked ? 'Received' : 'Pending'}?
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={updateTraderInstructionMutation.isPending}
              className="bg-[#875A7B] text-white hover:bg-[#6d4862] disabled:opacity-50"
            >
              {updateTraderInstructionMutation.isPending
                ? 'Updating...'
                : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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

interface ProductRowProps {
  index: any
  product: Product
  isExpanded: boolean
  onToggle: () => void
  onAddBottleneck: (
    product: Product,
    level: 'product' | 'manufacturing',
  ) => void
  showProductionDetails: boolean
  onShowNotification: (
    message: string,
    type?: 'success' | 'error' | 'warning',
  ) => void
  getInstructionReceived: (productId: string) => boolean
  handleSwitchClick: (id: string, checked: boolean) => void
  ProductionStateIndicator: React.ComponentType<{
    status: string
    bomError?: boolean
  }>
  CircularAvailability: React.ComponentType<{
    percentage: number
    title: string
    color?: string
    titleColor?: string
  }>
  LabourAvailability: React.ComponentType<{ count: number }>
  shipmentNo: string
  shipmentId: number
}

function ProductRow({
  index,
  product,
  isExpanded,
  onToggle,
  onAddBottleneck,
  showProductionDetails,
  onShowNotification,
  getInstructionReceived,
  handleSwitchClick,
  ProductionStateIndicator,
  CircularAvailability,
  LabourAvailability,
  shipmentNo,
  shipmentId,
}: ProductRowProps) {
  const { data: materialsData, isLoading: materialsLoading } = useMaterials(
    isExpanded ? product.id : null,
  )

  // Mock QC status - replace with actual data
  const mockQCStatus = true

  const getAvailabilityPercentage = (status: number) => {
    return status // default fallback
  }

  return (
    <>
      <TableRow
        className="cursor-pointer transition-colors hover:bg-gray-50"
        onClick={onToggle}
      >
        <TableCell className="font-bold">{index}.</TableCell>
        <TableCell className="font-medium">
          <div>
            <div className="font-mono text-sm">{product.finishgood_no}</div>
            <div className="text-xs text-gray-500">{product.description}</div>
          </div>
        </TableCell>

        <TableCell className="font-medium">{product.orderNo}</TableCell>

        <TableCell className="text-center font-medium">
          {formatNumber(product.qty)}
        </TableCell>

        {showProductionDetails && (
          <>
            <TableCell>
              <ProductionStateIndicator
                status={product.mfg_status || 'NaN'}
                bomError={product.bom_error || false}
              />
            </TableCell>

            <TableCell>
              {product.productionStartDate
                ? formatDate(product.productionStartDate)
                : new Date().toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
            </TableCell>

            <TableCell>
              <div className="flex items-center justify-center space-x-6">
                <CircularAvailability
                  percentage={Math.round(
                    getAvailabilityPercentage(
                      product.teaMaterialAvailability || 0,
                    ),
                  )}
                  title="Tea"
                />
                <CircularAvailability
                  percentage={Math.round(product.rawMaterialAvailability || 0)}
                  title="Raw"
                  color="#875A7B" // Blue for raw materials
                />
              </div>
            </TableCell>

            <TableCell>
              <div className="flex items-center space-x-3">
                <LabourAvailability count={product.labourCount || 0} />
              </div>
            </TableCell>
          </>
        )}

        <TableCell
          className="text-center font-medium"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-center space-x-2">
            <Switch
              id={product.id}
              checked={product.trader_instructions_rcd || false}
              onCheckedChange={(checked) =>
                handleSwitchClick(product.id, checked)
              }
              className="data-[state=checked]:bg-[#875A7B]"
            />
            <Label
              htmlFor={`instruction-${product.id}`}
              className="cursor-pointer text-xs text-gray-600"
            >
              {/* {getInstructionReceived(product.id) ? 'Received' : 'Pending'} */}
            </Label>
          </div>
        </TableCell>

        <TableCell onClick={(e) => e.stopPropagation()}>
          <HoverCard>
            <HoverCardTrigger asChild>
              <div className="flex items-center justify-center">
                {mockQCStatus ? (
                  <Check className="h-4 w-4 font-bold text-green-500" />
                ) : (
                  <X className="h-4 w-4 font-bold text-red-500" />
                )}
              </div>
            </HoverCardTrigger>
            <HoverCardContent className="w-[550px] p-0" align="center">
              <div className="p-4">
                <h4 className="mb-2 text-sm font-semibold">QC Details</h4>
                <div className="rounded-md border">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                          Parameter
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                          Description
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                          Test/Limit
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white text-[10px]">
                      <tr>
                        <td className="whitespace-nowrap px-4 py-2 text-[10px] text-gray-900">
                          Moisture Content
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 text-[10px] text-gray-900">
                          Tea moisture level
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 text-[10px] text-gray-900">
                          &lt; 7%
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 text-[10px]">
                          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-[8px] font-medium text-green-800">
                            done
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="whitespace-nowrap px-4 py-2 text-[10px] text-gray-900">
                          Color Grade
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 text-[10px] text-gray-900">
                          Visual inspection
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 text-[10px] text-gray-900">
                          Grade A
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 text-[10px]">
                          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-[8px] font-medium text-green-800">
                            done
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </HoverCardContent>
          </HoverCard>
        </TableCell>

        <TableCell onClick={(e) => e.stopPropagation()}>
          <div className="flex space-x-1">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onAddBottleneck(product, 'product')}
              className="border-[#875A7B] px-2 text-xs text-[#875A7B] hover:bg-[#875A7B] hover:text-white"
            >
              <AlertTriangle className="mr-1 h-3 w-3" />
              Product
            </Button>
          </div>
        </TableCell>

        <TableCell>
          <Button
            variant="ghost"
            size="sm"
            className="text-[#875A7B] hover:bg-[#875A7B]/10"
          >
            {isExpanded ? (
              <>
                <ChevronDown className="mr-1 h-4 w-4" />
                Hide
              </>
            ) : (
              <>
                <ChevronRight className="mr-1 h-4 w-4" />
                View
              </>
            )}
          </Button>
        </TableCell>
      </TableRow>

      {/* Expanded Materials */}
      {isExpanded && (
        <TableRow>
          <TableCell colSpan={showProductionDetails ? 11 : 6} className="p-0">
            <Card className="m-4 border-l-4 border-l-[#875A7B]">
              <CardContent>
                <div className="space-y-4">
                  {materialsLoading ? (
                    <LoadingSpinner size="sm" text="Loading materials..." />
                  ) : materialsData?.product ? (
                    <MaterialsTable
                      materials={materialsData.product}
                      productCode={materialsData.product_code}
                      productName={
                        materialsData.product_name || product.finishgood_no
                      }
                      onShowNotification={onShowNotification}
                      shipmentId={shipmentId}
                      shipmentName={shipmentNo}
                      productId={parseInt(product.id)}
                    />
                  ) : (
                    <div className="py-4 text-center text-gray-500">
                      No materials found for this product
                    </div>
                  )}
                </div>
                <div className="mt-4 flex justify-end border-t pt-4">
                  <Button
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggle()
                    }}
                    className="bg-[#875A7B] text-white hover:bg-[#6d4862]"
                  >
                    Done
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TableCell>
        </TableRow>
      )}
    </>
  )
}
