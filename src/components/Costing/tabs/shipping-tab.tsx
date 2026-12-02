'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Plus, Trash2 } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface CostItem {
  id: string
  name: string
  uom: string
  currency: string
  perKgPrice: string
  totalPrice: string
}

interface NewCostItem {
  id: string
  name: string
  uom: string
  isNew: boolean
  currency: string
  perKgPrice: string
  totalPrice: string
}

interface ShippingTabProps {
  onCostChange?: (cost: number) => void
  onChange?: (data: any) => void
  initialData?: any
  headerData?: any
}

export default function ShippingTab({
  onCostChange,
  onChange,
  initialData,
  headerData,
}: ShippingTabProps) {
  // Individual useStates
  const [dutyAndCess, setDutyAndCess] = useState<CostItem>({
    id: 'shipping-1',
    name: 'Duty & Cess',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [teaPromotionLevy, setTeaPromotionLevy] = useState<CostItem>({
    id: 'shipping-2',
    name: 'Tea Promotion Levy',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [slpaCharges, setSlpaCharges] = useState<CostItem>({
    id: 'shipping-3',
    name: 'SLPA Charges',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [freightCost, setFreightCost] = useState<CostItem>({
    id: 'shipping-4',
    name: 'Fraight Cost',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [insurance, setInsurance] = useState<CostItem>({
    id: 'shipping-5',
    name: 'Insurance',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [containerHandling, setContainerHandling] = useState<CostItem>({
    id: 'shipping-6',
    name: 'Container Handling',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [fumigation, setFumigation] = useState<CostItem>({
    id: 'shipping-7',
    name: 'Fumigation',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [panelAlfaExamination, setPanelAlfaExamination] = useState<CostItem>({
    id: 'shipping-8',
    name: 'Panel - Alfa Examination',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [teaMedicalCharge, setTeaMedicalCharge] = useState<CostItem>({
    id: 'shipping-9',
    name: 'Tea Medical Charge',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [documentationCost, setDocumentationCost] = useState<CostItem>({
    id: 'shipping-10',
    name: 'Documentation Cost',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  // Combined items array state
  const [items, setItems] = useState<(CostItem | NewCostItem)[]>([
    dutyAndCess,
    teaPromotionLevy,
    slpaCharges,
    freightCost,
    insurance,
    containerHandling,
    fumigation,
    panelAlfaExamination,
    teaMedicalCharge,
    documentationCost,
  ])

  const [deleteItemId, setDeleteItemId] = useState<string | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const prevTotal = useRef<number>(0)
  const isInitialMount = useRef(true)
  const nextId = useRef(10)
  type ShippingItem = CostItem | NewCostItem | any

  useEffect(() => {
    console.log(items)
    // Skip the first render to prevent initial update issues
    if (isInitialMount.current) {
      isInitialMount.current = false

      // Calculate initial total and notify parent only once
      const totalCost = items.reduce(
        (sum, item) => sum + Number.parseFloat(item.perKgPrice),
        0,
      )
      prevTotal.current = totalCost
      if (onCostChange) {
        onCostChange(totalCost)
      }
      return
    }

    // Calculate total cost and notify parent only if changed
    const totalCost = items.reduce(
      (sum, item) => sum + Number.parseFloat(item.perKgPrice || '0'),
      0,
    )
    if (Math.abs(prevTotal.current - totalCost) > 0.001) {
      // Use small epsilon for floating point comparison
      prevTotal.current = totalCost
      if (onCostChange) {
        onCostChange(totalCost)
      }
    }
  }, [items, onCostChange])

  useEffect(() => {
    console.log(items)
    if (onChange) {
      onChange(items)
    }
  }, [items, onChange])

  useEffect(() => {
    console.log(initialData)
    if (initialData) {
      setItems(initialData)
    }
  }, [])

  const handleChange = (
    index: number,
    field: keyof CostItem,
    value: string,
  ) => {
    const newItems = [...items]
    const item = { ...newItems[index], [field]: value }

    if (item.currency === 'USD') {
      console.log(item)
      if (
        field === 'totalPrice' &&
        headerData?.totalQuantityPerFCL > 0 &&
        headerData.exchRateFreight > 0
      ) {
        const totalPrice = parseFloat(value) || 0
        const perKgPrice =
          (totalPrice * headerData.exchRateFreight) /
          headerData.totalQuantityPerFCL
        item.perKgPrice = perKgPrice.toFixed(3)
        console.log(perKgPrice)
      } else {
        if (headerData.exchRateFreight < 0) {
          alert('no exchange rate')
        }
      }
    }

    if (item.currency === 'LKR') {
      if (
        field === 'totalPrice' &&
        headerData?.totalQuantityPerFCL > 0
        // && name === 'Cost of Tea Std'
      ) {
        const totalPrice = parseFloat(value) || 0
        const perKgPrice = totalPrice / headerData.totalQuantityPerFCL
        item.perKgPrice = perKgPrice.toFixed(3)
      }
    }

    newItems[index] = item
    setItems(newItems)
  }

  const handleAddItem = () => {
    const newItem: NewCostItem = {
      id: `shipping-${nextId.current}`,
      isNew: true,
      name: '',
      uom: 'kg',
      currency: 'USD',
      perKgPrice: '0.00',
      totalPrice: '0.00',
    }
    nextId.current += 1
    setItems([...items, newItem])
    console.log(items)
  }

  const confirmDelete = (id: string) => {
    setDeleteItemId(id)
    setShowDeleteDialog(true)
  }

  const handleDelete = () => {
    if (deleteItemId) {
      setItems(items.filter((item) => item.id !== deleteItemId))
      setShowDeleteDialog(false)
      setDeleteItemId(null)
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#875A7B]/10">
                <th className="border p-2 text-left">Item</th>
                <th className="border p-2 text-left">UOM</th>
                <th className="border p-2 text-left">Currency</th>
                <th className="border p-2 text-left">Total_Price</th>
                <th className="border p-2 text-left">Per 1Kg price</th>
                <th className="w-20 border p-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item: ShippingItem, index) => (
                <tr key={item.id}>
                  <td className="border p-1  ">
                    <Input
                      className="border-none shadow-none"
                      value={item.name}
                      readOnly={!item?.isNew} // Only editable when isAddNew is true
                      onChange={
                        item?.isNew
                          ? (e) => handleChange(index, 'name', e.target.value)
                          : undefined
                      }
                      placeholder="Enter item name"
                    />
                  </td>
                  <td className="border p-2">
                    <Select
                      value={item.uom}
                      onValueChange={(value) =>
                        handleChange(index, 'uom', value)
                      }
                    >
                      <SelectTrigger className="w-full border-none shadow-none">
                        <SelectValue placeholder="Select UOM" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="kg">KG</SelectItem>
                        <SelectItem value="g">G</SelectItem>
                        <SelectItem value="unit">Unit</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="border p-2">
                    <Select
                      value={item.currency}
                      onValueChange={(value) =>
                        handleChange(index, 'currency', value)
                      }
                    >
                      <SelectTrigger className="w-full border-none shadow-none">
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LKR">LKR</SelectItem>
                        <SelectItem value="USD">USD</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="border p-2">
                    <Input
                      className="rounded-none"
                      type="number"
                      value={item.totalPrice}
                      onChange={(e) =>
                        handleChange(index, 'totalPrice', e.target.value)
                      }
                      placeholder="0.00"
                    />
                  </td>
                  <td className="border p-2">
                    <Input
                      className="rounded-none"
                      type="number"
                      value={item.perKgPrice}
                      onChange={(e) => {
                        handleChange(index, 'perKgPrice', e.target.value)
                      }}
                      placeholder="0.00"
                    />
                  </td>

                  <td className="border p-2 text-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => confirmDelete(item.id)}
                      className="h-8 w-8 text-red-500 hover:bg-red-100 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
              <tr className="bg-gray-100 font-bold">
                <td colSpan={3} className="border p-2 text-right">
                  Total:
                </td>
                <td className="border p-2">
                  {'RS. '}
                  {items
                    .reduce(
                      (sum, item) =>
                        sum + Number.parseFloat(item.totalPrice || '0'),
                      0,
                    )
                    .toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                </td>
                <td className="border p-2">
                  {'RS. '}
                  {items
                    .reduce(
                      (sum, item) =>
                        sum + Number.parseFloat(item.perKgPrice || '0'),
                      0,
                    )
                    .toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                </td>
                <td className="border p-2"></td>
              </tr>
            </tbody>
          </table>

          <div className="mt-4 flex justify-start">
            <Button
              onClick={handleAddItem}
              className="bg-[#875A7B] hover:bg-[#764d69]"
            >
              <Plus className="mr-2 h-4 w-4" /> Add New Item
            </Button>
          </div>
        </div>
      </CardContent>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this item from the cost sheet.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-500 hover:bg-red-600"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
