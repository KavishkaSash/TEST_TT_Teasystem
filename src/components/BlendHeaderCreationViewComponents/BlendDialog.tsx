import React, { useState, useEffect, useRef } from 'react'
import { DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { TabulatorFull as Tabulator } from 'tabulator-tables'
import 'tabulator-tables/dist/css/tabulator_semanticui.min.css'
import { useApiMethods } from '@/hooks/useApiMethods'
import { useToast } from '../ui/use-toast'
import { CustomerOrdersTableData } from '../types'
import { Badge } from '../ui/badge'

export interface CustomerFullBlends {
  partner_id: number
  products: CustomerOrdersTableData[]
}

interface ModernBlendDialogProps {
  customerId: number
  onCreateBlend: (blendData: CustomerFullBlends) => void
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  isEdit: boolean
  blendId?: number
  productName: string
  currentBlendIds?: number[]
}

export default function BlendDialog({
  customerId,
  onCreateBlend,
  isOpen,
  setIsOpen,
  isEdit,
  currentBlendIds,
  productName,
}: ModernBlendDialogProps) {
  const [selectedCustomerName, setSelectedCustomerName] = useState<string | null>(null)
  const [customerOrders, setCustomerOrders] = useState<CustomerOrdersTableData[]>([])
  const [selectedOrderLines, setSelectedOrderLines] = useState<CustomerOrdersTableData[]>([])

  const allocationsTableRef = useRef<HTMLDivElement>(null)
  const tabulatorRef = useRef<Tabulator | null>(null)

  const { getCustomerBlendOrders } = useApiMethods()
  const { toast } = useToast()

  useEffect(() => {
    if (isOpen && allocationsTableRef.current) {
      if (tabulatorRef.current) {
        tabulatorRef.current.destroy()
      }

      tabulatorRef.current = new Tabulator(allocationsTableRef.current, {
        data: (() => {
          if (isEdit) {
            return customerOrders.filter((item) => item.product_name === `${productName}`)
          }
          // When adding more to an in-progress blend, restrict to the same std
          if (currentBlendIds?.length) {
            const existingKeys = currentBlendIds.map(String)
            const existingItem = customerOrders.find((o) =>
              existingKeys.includes(String(o.contract_line_no))
            )
            if (existingItem) {
              return customerOrders.filter((item) => item.product_id === existingItem.product_id)
            }
          }
          return customerOrders
        })().filter(
          (item) => !(currentBlendIds ?? []).map(String).includes(String(item.contract_line_no)),
        ),
        height: '420px',
        placeholder: 'No Order Lines Available',
        selectableRows: true,
        selectableRowsRollingSelection: false,
        groupBy: 'product_name',
        layout: 'fitColumns',
        columns: [
          {
            title: 'Blend Standard',
            field: 'product_name',
            headerFilter: 'input',
            headerFilterPlaceholder: 'Search...',
            hozAlign: 'left',
            minWidth: 130,
          },
          {
            title: 'Finished Product',
            field: 'finished_product_name',
            headerFilter: 'input',
            headerFilterPlaceholder: 'Search...',
            hozAlign: 'left',
            minWidth: 130,
          },
          {
            title: 'FG Code',
            field: 'finished_good_code',
            headerFilter: 'input',
            headerFilterPlaceholder: 'Search...',
            hozAlign: 'left',
            width: 100,
          },
          {
            title: 'Allocated',
            field: 'quantity_allocated',
            hozAlign: 'center',
            width: 90,
          },
          {
            title: 'Tea Weight',
            field: 'quantity_needed',
            hozAlign: 'center',
            width: 100,
          },
          {
            title: 'Remaining',
            field: 'quantity_remaining',
            hozAlign: 'center',
            width: 95,
          },
          {
            title: 'Contract No',
            field: 'contract_number',
            headerFilter: 'input',
            hozAlign: 'left',
            width: 110,
          },
          {
            title: 'Line No',
            field: 'line_reference',
            headerFilter: 'input',
            hozAlign: 'left',
            width: 90,
            formatter: (cell: any) =>
              String(cell.getValue() ?? '').replace(/^0+/, '00'),
          },
          {
            title: 'Sale Qty',
            field: 'sales_qty',
            hozAlign: 'center',
            width: 85,
          },
        ],
      })

      tabulatorRef.current.on('tableBuilt', () => {
        tabulatorRef.current?.deselectRow()
      })

      tabulatorRef.current.on('rowSelectionChanged', function (selectedData, rows) {
        if (isEdit || currentBlendIds?.length) {
          let disableIds = currentBlendIds?.length ? [...currentBlendIds] : []
          const existingKeys = (currentBlendIds ?? []).map(String)

          // Use the existing items' product_id as the reference std; fall back to first selected row
          let productId: number = 0
          if (currentBlendIds?.length) {
            const existingOrder = customerOrders.find((o) =>
              existingKeys.includes(String(o.contract_line_no))
            )
            if (existingOrder) productId = existingOrder.product_id
          }
          if (productId === 0 && selectedData.length > 0) {
            productId = selectedData[0].product_id
          }
          rows.forEach((row) => {
            const rowData = row.getData()
            if (existingKeys.includes(String(rowData.contract_line_no))) {
              row.deselect()
            } else if (productId != 0 && productId != rowData.product_id) {
              row.deselect()
              disableIds.push(rowData.contract_line_no)
              toast({
                title: 'Error',
                description: 'Cannot add from different products',
                variant: 'destructive',
              })
            }
          })
          const validSelections = selectedData.filter(
            (item) => !existingKeys.includes(String(item.contract_line_no)),
          )
          setSelectedOrderLines(validSelections)
        } else {
          const disableIds: any[] = []
          let productId: number = 0
          if (selectedData.length > 0) {
            productId = selectedData[0].product_id
          }
          rows.forEach((row) => {
            const rowData = row.getData()
            if (productId != 0 && productId != rowData.product_id) {
              row.deselect()
              disableIds.push(rowData.id)
              toast({
                title: 'Error',
                description: 'Cannot add from different products',
                variant: 'destructive',
              })
            }
          })
          const validSelections = selectedData.filter((item) => !disableIds.includes(item.id))
          setSelectedOrderLines(validSelections)
        }
      })
    }

    return () => {
      if (tabulatorRef.current) {
        tabulatorRef.current.destroy()
        tabulatorRef.current = null
      }
    }
  }, [customerOrders, isOpen])

  const fetchCustomerOrders = async (cusId: number) => {
    try {
      const orders = await getCustomerBlendOrders(cusId)
      if (orders?.data?.length > 0) {
        setSelectedCustomerName(orders.data[0].customer_name)
      } else {
        setSelectedCustomerName(null)
      }
      const customerData = orders.data.map((line: any) => ({
        contract_number: line.sale_order, // Map sale_order to contract_number
        contract_line_no: line.demand_line_id, // Map demand_line_id to contract_line_no
        line_reference: line.line_reference, // Map line_reference to line_reference
        customer_name: line.customer_name, // Map customer_name to customer_name
        product_internal_ref: line.component_id.toString(), // Assuming component_id as product_internal_ref
        product_uom_qty: line.quantity_needed, // quantity_needed maps to product_uom_qty
        product_uom: 'Units', // Assuming 'Units' as the UOM (update if different)
        product_name: line.component_name.en_US, // Use component_name.en_US as product_name
        product_blend_internal_ref: line.finished_product_id.toString(), // Assuming finished_product_id
        blend_details: line.allocations.length
          ? line.allocations[0].blend_name
          : '', // Use the first blend_name from allocations
        tea_weight: line.allocations.length
          ? line.allocations[0].quantity_needed
          : 0, // Use the quantity from the first allocation
        allocated_blend_quantity: line.quantity_allocated, // Use quantity_allocated
        product_id: line.component_id, // Assuming component_id as product_id
        release_number: 1, // Hardcoded release number (update logic if needed)
        standard: '', // Empty standard (update if applicable)
        blending_qty:
          line.allocations.length && line.allocations[0].quantity
            ? line.allocations[0].quantity - line.quantity_allocated
            : 0, // Calculate blending_qty
        line_id: line.demand_line_id, // Use demand_line_id as line_id
        id: line.demand_line_id, // Use demand_line_id as id
        quantity_allocated: line.quantity_allocated,
        quantity_needed: line.quantity_needed,
        quantity_remaining: line.quantity_remaining,
        sales_qty: line.sales_qty,
        finished_product_name: line.finished_product_name.en_US,
        finished_good_code: line.fg_internal_ref,
      }))

      setCustomerOrders(customerData)
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message,
        variant: 'destructive',
      })
    }
  }

  const handleCreateBlend = () => {
    if (selectedOrderLines.length === 0) return
    if (isEdit) {
      toast({ title: 'Success', description: 'Allocation Line Added successfully', variant: 'default' })
    }
    onCreateBlend({ partner_id: customerId, products: selectedOrderLines })
    setIsOpen(false)
  }

  useEffect(() => {
    if (isOpen) {
      fetchCustomerOrders(customerId)
      setSelectedOrderLines([])
    }
  }, [isOpen])

  const selCount = selectedOrderLines.length

  return (
    <DialogContent
      className="max-h-[90vh] max-w-[82vw] flex flex-col gap-0 p-0 overflow-hidden"
      onInteractOutside={(e) => { e.preventDefault() }}
    >
      {/* Header bar with title + action buttons on the same row */}
      <div className="flex items-center justify-between pl-6 pr-14 py-4 border-b shrink-0">
        <div>
          <DialogTitle className="text-base font-semibold">
            {isEdit ? 'Add Allocation Lines' : 'Create New Blend'}
          </DialogTitle>
          {selectedCustomerName && (
            <p className="text-sm text-muted-foreground mt-0.5">
              Customer:{' '}
              <span className="font-medium text-foreground">{selectedCustomerName}</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 ml-4 shrink-0">
          {selCount > 0 && (
            <Badge variant="secondary">{selCount} selected</Badge>
          )}
          <Button variant="outline" size="sm" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleCreateBlend}
            disabled={selCount === 0}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            {isEdit
              ? `Add${selCount > 0 ? ` (${selCount})` : ''}`
              : `Create Blend${selCount > 0 ? ` (${selCount})` : ''}`}
          </Button>
        </div>
      </div>

      {/* Table fills remaining space */}
      <div className="flex-1 overflow-hidden px-6 py-4">
        <div className="rounded-md border overflow-hidden">
          <div ref={allocationsTableRef} aria-label="Customer Order Lines Table" />
        </div>
      </div>
    </DialogContent>
  )
}
