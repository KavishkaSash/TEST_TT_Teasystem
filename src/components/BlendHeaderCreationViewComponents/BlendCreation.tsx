import React, { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Loader2, ArrowRight } from 'lucide-react'
import { TabulatorFull as Tabulator } from 'tabulator-tables'
import { useApiMethods } from '@/hooks/useApiMethods'
import { useToast } from '../ui/use-toast'
import {
  SelectedBlend,
  ConfirmedSaleOrder,
  CustomerOrdersTableData,
} from '@/components/types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import NewBlendDialog, { CustomerFullBlends } from './NewBlendDialog'
import BlendDialog from './BlendDialog'

interface AllocationsData {
  contract_number: string
  contract_line_no: string
  product_internal_ref: string
  product_uom_qty: number
  product_uom: string
  product_name: string
  product_blend_internal_ref: string
  blend_details: string
  tea_weight: number
  allocated_blend_quantity: number
  release_number: number
  blending_qty: number
  standard: string
}

type BlendCreationProps = {
  blendItems: CustomerOrdersTableData[]
  selectedBlends: SelectedBlend[]
  isConfirming: boolean
  handleConfirm: (data: {
    partner_id: number
    quantities: number[]
    demand_line_ids: any[]
  }) => void
  isEdit: boolean

  customerId: number
  blendId: number
  allocationsChanged: (orders: CustomerOrdersTableData[]) => void
  editiingInfo: BlendShowType
  onDelete: (selectedIds: number[]) => Promise<void>
}

export interface BlendShowType {
  name: string
  customerName: string
  quantity: number
  productName: string
}

const BlendCreation: React.FC<BlendCreationProps> = ({
  blendItems,
  selectedBlends,
  isConfirming,
  handleConfirm,
  isEdit,

  customerId,
  blendId,
  allocationsChanged,
  editiingInfo,
  onDelete,
}) => {
  const [allocationItems, setAllocationItems] = useState<AllocationsData[]>([])
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
  const [isZeroWarningOpen, setIsZeroWarningOpen] = useState(false)
  const [selectedRowCount, setSelectedRowCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [isAddDialog, setIsAddDialog] = useState(false)
  const [tableItems, setTableItems] = useState<CustomerOrdersTableData[]>([])
  const { deleteSalesAllocs, createNewBlend } = useApiMethods()
  const { toast } = useToast()

  const allocationDataRef = useRef<HTMLDivElement>(null)
  const tabulatorRef = useRef<Tabulator | null>(null)

  const getQuantityColor = (allocated: number, total: number) => {
    if (allocated === total) return 'bg-green-200'
    if (allocated < total) return 'bg-yellow-200'
    return 'bg-blue-200'
  }

  useEffect(() => {
    if (allocationDataRef.current) {
      tabulatorRef.current = new Tabulator(allocationDataRef.current, {
        data: blendItems,
        columns: [
          {
            title: 'Select',
            formatter: 'rowSelection',
            titleFormatter: 'rowSelection',
            hozAlign: 'center',
            headerSort: false,
            width: 60,
          },
          { title: '#', formatter: 'rownum', width: 60, hozAlign: 'center' },
          { title: 'Contract', field: 'contract_number', hozAlign: 'left' },
          { title: 'Line', field: 'contract_line_no', hozAlign: 'left' },
          {
            title: 'Line Reference',
            field: 'line_reference',
            hozAlign: 'left',
            formatter: (cell: any) =>
              String(cell.getValue() ?? '').replace(/^0+/, '00'),
          },
          { title: 'Item', field: 'product_internal_ref', hozAlign: 'left' },
          { title: 'Qty Orderd', field: 'product_uom_qty', hozAlign: 'left' },
          { title: 'UOM', field: 'product_uom', hozAlign: 'center' },
          { title: 'Item Desc.', field: 'product_name', hozAlign: 'center' },
          {
            title: 'Blend Standard',
            field: 'component_name',
            hozAlign: 'center',
          },
          {
            title: 'Tea weight (Kg)',
            field: 'quantity_remaining',
            frozen: true,
            hozAlign: 'right',
          },

          // { title: "Release No", field: "release_number", hozAlign: "left" },
          {
            title: 'Quantity (Kg)',
            field: 'quantity',
            hozAlign: 'right',
            frozen: true,
            editor: (cell: any, onRendered: any, success: any, cancel: any) => {
              const data = cell.getRow().getData()
              const remaining = data.quantity_remaining ?? 0
              const current = data.quantity ?? 0
              const max = data.allocation_id ? remaining + current : remaining

              const input = document.createElement('input')
              input.type = 'text'
              input.inputMode = 'decimal'
              input.value = cell.getValue() ?? 0
              Object.assign(input.style, { width: '100%', boxSizing: 'border-box', padding: '2px' })

              input.addEventListener('input', () => {
                let v = input.value.replace(/[^0-9.]/g, '')
                const dot = v.indexOf('.')
                if (dot !== -1) v = v.slice(0, dot + 1) + v.slice(dot + 1).replace(/\./g, '')
                if (input.value !== v) input.value = v
              })

              let committed = false
              const commit = () => {
                if (committed) return
                committed = true
                const val = Number(input.value) || 0
                if (val < 0 || val > max) { cancel(''); return }
                success(val)
              }

              input.addEventListener('keydown', (e: KeyboardEvent) => {
                if (e.key === 'Enter') commit()
                if (e.key === 'Escape') cancel('')
              })
              input.addEventListener('blur', commit)
              onRendered(() => { input.focus(); input.select() })
              return input
            },
            formatter: (cell) => {
              const value = cell.getValue()
              const element = cell.getElement()
              element.style.backgroundColor = '#f2de79'
              return value
            },
            bottomCalc: 'sum',
            bottomCalcParams: { precision: 3 },
          },
        ],
        height: '400px',
        selectableRows: true,
        selectableRowsRollingSelection: false,
      })

      tabulatorRef.current.on(
        'rowSelectionChanged',
        function (data: any, rows: any) {
          setSelectedRowCount(data.length)
        },
      )

      let qtyBeforeEdit = 0

      tabulatorRef.current.on('cellEditing', function (cell: any) {
        if (cell.getField() === 'quantity') {
          qtyBeforeEdit = Number(cell.getValue()) || 0
        }
      })

      tabulatorRef.current.on('cellEdited', function (cell: any) {
        if (cell.getField() === 'quantity') {
          const newQty = Number(cell.getValue()) || 0
          const row = cell.getRow()
          const currentRemaining = Number(row.getData().quantity_remaining) || 0
          row.update({ quantity_remaining: +(currentRemaining + qtyBeforeEdit - newQty).toFixed(3) })
        }
      })

      return () => {
        if (tabulatorRef.current) {
          tabulatorRef.current.destroy()
        }
      }
    }
  }, [blendItems])

  useEffect(() => {
    // setTableItems(blendItems);
  }, [blendItems])

  const confirmRemove = async () => {
    if (tabulatorRef.current && !loading) {
      setLoading(true)
      const selectedData = tabulatorRef.current.getSelectedData()
      const selectedIds = selectedData.map((row: any) => row.allocation_id)

      try {
        if (isEdit) {
          await onDelete(selectedIds)
        } else {
          const deletedRowIds = selectedData.map((row: any) => row.id)
          allocationsChanged(
            blendItems.filter((item) => !deletedRowIds.includes(item.id)),
          )
        }

        toast({
          title: 'Success',
          description: 'Selected allocations have been removed',
          variant: 'default',
        })
        tabulatorRef.current.deselectRow()
        setSelectedRowCount(0)
        setIsDeleteConfirmOpen(false)
      } catch (err: any) {
        console.error('Failed to delete allocation:', err)
        toast({
          title: 'Error',
          description: err.message,
          variant: 'destructive',
        })
      } finally {
        setLoading(false)
      }
    }
  }

  const handleNewAllocations = (data: CustomerFullBlends) => {
    allocationsChanged([...blendItems, ...data.products])
  }

  const getBlendData = () => {
    if (!tabulatorRef.current) return null

    const tableData = tabulatorRef.current.getData()

    return {
      partner_id: customerId,
      quantities: tableData.map((row) => row.quantity),
      demand_line_ids: tableData.map((row) => row.id),
    }
  }

  const handleConfirmClick = () => {
    const data = getBlendData()
    if (!data) return
    const tableData = tabulatorRef.current?.getData() ?? []
    const hasZero = tableData.some((row: any) => !row.quantity || Number(row.quantity) === 0)
    if (hasZero) {
      setIsZeroWarningOpen(true)
      return
    }
    handleConfirm(data)
  }

  const handleForceConfirm = () => {
    const data = getBlendData()
    if (data) {
      setIsZeroWarningOpen(false)
      handleConfirm(data)
    }
  }

  //pass productname for dialog
  const product_name = editiingInfo.productName
  return (
    <div>
      <Card>
        <CardHeader className="top-0 z-10 flex flex-row items-center justify-between">
          <CardTitle>{isEdit ? 'Edit Blend' : 'Create Blend'}</CardTitle>
          {isEdit && (
            <div>
              <div>
                <label className="text-md">
                  {editiingInfo.name} | {editiingInfo.productName}
                </label>
              </div>
              <div>
                <label className="text-md">
                  Customer:{' '}
                  {editiingInfo.customerName ? editiingInfo.customerName : ''}
                </label>
              </div>
              <div>
                <label className="text-md">
                  Quantity: {editiingInfo.quantity ? editiingInfo.quantity : 0}
                </label>
              </div>
            </div>
          )}
          <div className="flex gap-2">
            <Dialog open={isAddDialog} onOpenChange={setIsAddDialog}>
              <DialogTrigger asChild>
                <Button
                  className="bg-green-600 text-white"
                  onClick={() => setIsAddDialog(true)}
                >
                  Add Allocations
                </Button>
              </DialogTrigger>
              <BlendDialog
                isEdit={isEdit}
                isOpen={isAddDialog}
                setIsOpen={setIsAddDialog}
                onCreateBlend={handleNewAllocations}
                customerId={customerId}
                blendId={blendId}
                currentBlendIds={blendItems.map((item) => item.contract_line_no)}
                productName={product_name}
              />
            </Dialog>
            <Button
              onClick={() => setIsDeleteConfirmOpen(true)}
              className="bg-red-600 text-white"
              disabled={selectedRowCount === 0}
            >
              Remove ({selectedRowCount})
            </Button>
            <Button
              onClick={handleConfirmClick}
              disabled={isConfirming || !blendItems || blendItems.length === 0}
            >
              {isConfirming ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Confirming
                </>
              ) : isEdit ? (
                'Confirm and Edit Blends'
              ) : (
                'Confirm and Generate Blends'
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div ref={allocationDataRef} className="flex-grow"></div>
        </CardContent>
      </Card>

      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Removal</DialogTitle>
          </DialogHeader>
          <p>
            Are you sure you want to remove the selected allocations from the
            blend?
          </p>
          <DialogFooter>
            <Button
              onClick={() => setIsDeleteConfirmOpen(false)}
              variant="outline"
            >
              Cancel
            </Button>
            <Button onClick={confirmRemove} className="bg-red-600 text-white">
              {loading ? 'Confirming' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isZeroWarningOpen} onOpenChange={setIsZeroWarningOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Zero Quantity Warning</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            One or more allocation lines have a quantity of <strong>0</strong>.
            These lines will be included with no quantity allocated. Do you want
            to proceed anyway?
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsZeroWarningOpen(false)}
            >
              Go Back
            </Button>
            <Button onClick={handleForceConfirm} className="bg-yellow-500 hover:bg-yellow-600 text-white">
              Proceed Anyway
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default BlendCreation