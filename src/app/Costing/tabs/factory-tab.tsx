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
  isNew?: boolean
  uom: string
  currency: string
  perKgPrice: string
  totalPrice: string
  percentage?: string
}

interface FactoryTabProps {
  onCostChange?: (cost: number) => void
  onChange?: (data: any) => void
  initialData?: any
  headerData?: any
  teaDepartmentTabData?: any
}

export default function FactoryTab({
  onCostChange,
  onChange,
  initialData,
  headerData,
  teaDepartmentTabData,
}: FactoryTabProps) {
  const [collection, setCollection] = useState<CostItem>({
    id: 'factory-1',
    name: 'Collection',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [blending, setBlending] = useState<CostItem>({
    id: 'factory-2',
    name: 'Blending/ palletising',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [highTechBlending, setHighTechBlending] = useState<CostItem>({
    id: 'factory-3',
    name: 'High Tech Blending',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [crossWire, setCrossWire] = useState<CostItem>({
    id: 'factory-4',
    name: 'Cross Wire',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [storesOH, setStoresOH] = useState<CostItem>({
    id: 'factory-5',
    name: 'Stores O/H',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [containerHiring, setContainerHiring] = useState<CostItem>({
    id: 'factory-6',
    name: 'Container Hiring',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [containerStuffing, setContainerStuffing] = useState<CostItem>({
    id: 'factory-7',
    name: 'Container Stuffing',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [natInfraCos, setNatInfraCos] = useState<CostItem>({
    id: 'factory-8',
    name: 'Nat.infra.Cos',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [wastage, setWastage] = useState<CostItem>({
    id: 'factory-9',
    name: 'Wastage',
    uom: 'kg',
    percentage: '',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [blendBlalanePacking, setBlendBlalanePacking] = useState<CostItem>({
    id: 'factory-10',
    name: 'Blend Blalane Packing',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [sampleBags, setSampleBags] = useState<CostItem>({
    id: 'factory-11',
    name: 'Sample Bags',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [stencilCutting, setStencilCutting] = useState<CostItem>({
    id: 'factory-12',
    name: 'Stencil Cutting',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [reBlending, setReBlending] = useState<CostItem>({
    id: 'factory-13',
    name: 'Re Blending - if any',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [gunnyBag, setGunnyBag] = useState<CostItem>({
    id: 'factory-14',
    name: 'Gunny Bag',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [fumigation, setFumigation] = useState<CostItem>({
    id: 'factory-15',
    name: 'Fumigation',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [panel, setPanel] = useState<CostItem>({
    id: 'factory-16',
    name: 'PANEL',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [gspCertificate, setGspCertificate] = useState<CostItem>({
    id: 'factory-17',
    name: 'GSP CERTIFICATE',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [others, setOthers] = useState<CostItem>({
    id: 'factory-18',
    name: 'OTHERS',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [sampleBagsLarge, setSampleBagsLarge] = useState<CostItem>({
    id: 'factory-19',
    name: 'Sample Bags Large',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  const [sampleBagsSmall, setSampleBagsSmall] = useState<CostItem>({
    id: 'factory-20',
    name: 'Sample Bags Small',
    uom: 'kg',
    currency: 'LKR',
    perKgPrice: '0',
    totalPrice: '0',
  })

  // Combined items array
  const [items, setItems] = useState<CostItem[]>([
    collection,
    blending,
    highTechBlending,
    crossWire,
    storesOH,
    containerHiring,
    containerStuffing,
    natInfraCos,
    wastage,
    blendBlalanePacking,
    sampleBags,
    stencilCutting,
    reBlending,
    gunnyBag,
    fumigation,
    panel,
    gspCertificate,
    others,
    sampleBagsLarge,
    sampleBagsSmall,
  ])

  const [deleteItemId, setDeleteItemId] = useState<string | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const prevTotal = useRef<number>(0)
  const isInitialMount = useRef(true)
  const nextId = useRef(14)

  useEffect(() => {
    // Skip the first render to prevent initial update issues
    if (isInitialMount.current) {
      isInitialMount.current = false

      // Calculate initial total and notify parent only once
      const totalCost = items.reduce(
        (sum, item) => sum + Number.parseFloat(item.perKgPrice || '0'),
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
    name?: string,
  ) => {
    const newItems = [...items]
    const item = { ...newItems[index], [field]: value }

    const costOfTeaItem = teaDepartmentTabData?.find(
      (item: CostItem) => item.name === 'Cost of Tea Std',
    )

    const costOfTeaPerKg = parseFloat(costOfTeaItem?.perKgPrice || '0') || 0

    if (field === 'percentage' && costOfTeaPerKg > 0) {
      const percentage = parseFloat(value) / 100 || 0
      const perKgPrice = costOfTeaPerKg * percentage
      item.perKgPrice = perKgPrice.toFixed(3)
    }

    if (item.currency === 'USD') {
      if (
        field === 'totalPrice' &&
        headerData?.totalQuantityPerFCL > 0 &&
        headerData.exchRateFreight > 0
      ) {
        const totalPrice = parseFloat(value) || 0
        console.log(totalPrice)
        console.log(headerData.exchRateFreight)
        console.log(headerData.totalQuantityPerFCL)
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
      if (field === 'totalPrice' && headerData?.totalQuantityPerFCL > 0) {
        const totalPrice = parseFloat(value) || 0
        const perKgPrice = totalPrice / headerData.totalQuantityPerFCL
        item.perKgPrice = perKgPrice.toFixed(3)
      }
    }

    newItems[index] = item
    setItems(newItems)
  }

  const handleAddItem = () => {
    const newItem: CostItem = {
      id: `factory-${nextId.current}`,
      name: '',
      isNew: true,
      uom: 'kg',
      currency: 'LKR',
      perKgPrice: '0.00',
      totalPrice: '0.00',
    }
    nextId.current += 1
    setItems([...items, newItem])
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
              {items.map((item, index) => (
                <tr key={item.id}>
                  <td className="border p-2">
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
                    {item.name === 'Wastage' ? (
                      <Input
                        className="w-20"
                        value={item?.percentage}
                        onChange={(e) =>
                          handleChange(
                            index,
                            'percentage',
                            e.target.value,
                            item.percentage,
                          )
                        }
                        placeholder="Enter %"
                      />
                    ) : (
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
                          <SelectItem value="lb">LB</SelectItem>
                          <SelectItem value="unit">Unit</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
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
                      type="number"
                      value={item.perKgPrice}
                      onChange={(e) =>
                        handleChange(index, 'perKgPrice', e.target.value)
                      }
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
