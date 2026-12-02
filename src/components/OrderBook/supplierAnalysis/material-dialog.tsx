'use client'

import { Card, CardContent } from '@/components/ui/card'
import { useHook } from '@/components/OrderBook/supplierAnalysis/hook/useHook'
import { useEffect, useState } from 'react'

interface PurchasingTableProps {
  supplierId: any
}

export function MaterialTable({ supplierId }: PurchasingTableProps) {
  // ✅ Initialize as empty array instead of undefined
  const [purchasingData, setPurchasingData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const { getSupplyData } = useHook()

  const getSupplierPurchaseOrders = async (id: any) => {
    if (!id) return // ✅ Guard clause for invalid ID

    try {
      setIsLoading(true)
      const data = await getSupplyData(id)
      console.log(data)
      // ✅ Ensure data is always an array
      setPurchasingData(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error fetching purchase orders:', error)
      setPurchasingData([]) // ✅ Set empty array on error
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    console.log(supplierId)
    if (supplierId) {
      // ✅ Only fetch if supplierId exists
      getSupplierPurchaseOrders(supplierId)
    }
  }, [supplierId]) // ✅ Include supplierId in dependency array

  return (
    <Card className="rounded-none border-border">
      <CardContent className="p-0">
        <div className="scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 max-h-36 overflow-x-auto overflow-y-auto">
          <table className="w-full text-[10px]">
            <thead>
              <tr className="border-b border-border bg-gray-50">
                <th className="p-1 text-left font-medium text-foreground">
                  Supplier Name
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  PO No
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  PO Qty
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  PO Item Price
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  PO Value
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  PoCountper Supplier
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  Max PO
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  Min PO
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  PO Date
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  GRN Date
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  Expected Del Date
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  PO GRN Gap
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  Lead Time
                </th>
              </tr>
            </thead>
            <tbody>
              {/* ✅ Conditional rendering with proper checks */}
              {isLoading ? (
                <tr>
                  <td
                    colSpan={13}
                    className="p-4 text-center text-muted-foreground"
                  >
                    Loading...
                  </td>
                </tr>
              ) : purchasingData && purchasingData.length > 0 ? (
                purchasingData.map((row: any, index: any) => (
                  <tr
                    key={index}
                    className="border-b border-border hover:bg-gray-50"
                  >
                    <td className="p-1 text-foreground">
                      {row.supplier_name || '-'}
                    </td>
                    <td className="p-1 font-mono text-foreground">
                      {row.po_number || '-'}
                    </td>
                    <td className="p-1 text-foreground">{row.po_qty || '-'}</td>
                    <td className="p-1 text-foreground">
                      {row.po_item_price ? row.po_item_price.toFixed(2) : '-'}
                    </td>
                    <td className="p-1 text-foreground">
                      {row.po_value || '-'}
                    </td>
                    <td className="p-1 text-foreground">
                      {row.po_count_per_supplier_product || '-'}
                    </td>
                    <td className="p-1 text-foreground">
                      {row.max_po_qty || '-'}
                    </td>
                    <td className="p-1 text-foreground">
                      {row.min_po_qty || '-'}
                    </td>
                    <td className="p-1 text-muted-foreground">
                      {row.po_date || '-'}
                    </td>
                    <td className="p-1 text-muted-foreground">
                      {row.grn_date || '-'}
                    </td>
                    <td className="p-1 text-muted-foreground">
                      {row.expected_delivery_date || '-'}
                    </td>
                    <td className="p-1 text-foreground">
                      {row.po_grn_gap_days || '-'}
                    </td>
                    <td className="p-1 text-foreground">
                      {row.lead_time || row.po_grn_gap_days || '-'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={13}
                    className="p-4 text-center text-muted-foreground"
                  >
                    No purchase order data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
