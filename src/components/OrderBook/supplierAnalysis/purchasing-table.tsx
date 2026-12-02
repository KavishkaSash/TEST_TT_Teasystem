'use client'

import { Card, CardContent } from '@/components/ui/card'
import { useHook } from '@/components/OrderBook/supplierAnalysis/hook/useHook'
import { useEffect, useState } from 'react'

interface PurchasingTableProps {
  supplierId: any
}

export function PurchasingTable({ supplierId }: PurchasingTableProps) {
  // ✅ Initialize as empty array instead of undefined
  const [purchasingData, setPurchasingData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const { getmMaterialData } = useHook()

  const getSupplierPurchaseOrders = async (id: any) => {
    if (!id) return // ✅ Guard clause for invalid ID

    try {
      setIsLoading(true)
      const data = await getmMaterialData(id)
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
      <CardContent className="max-h-64 p-0">
        <div className="scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 max-h-36 overflow-x-auto overflow-y-auto">
          <table className="w-full text-[10px]">
            <thead>
              <tr className="border-b border-border bg-gray-50">
                <th className="p-1 text-left font-medium text-foreground">
                  Contract No
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  Material Code
                </th>
                {/* <th className="p-1 text-left font-medium text-foreground">
                  Material Name
                </th> */}
                <th className="p-1 text-left font-medium text-foreground">
                  Required Qty
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  Allocated Qty
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  Shortage Qty
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  Availability
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  Planned Date
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  PO No
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  Expected Arrival
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  PO Qty
                </th>
                <th className="p-1 text-left font-medium text-foreground">
                  Manufacturing Order
                </th>
              </tr>
            </thead>
            <tbody>
              {/* ✅ Conditional rendering with proper checks */}
              {isLoading ? (
                <tr>
                  <td
                    colSpan={12}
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
                      {row.line_reference || '-'}
                    </td>
                    <td className="p-1 font-mono text-foreground">
                      {row.material_code || '-'}
                    </td>
                    {/* <td className="p-1 text-foreground">
                      {row.material_name || '-'}
                    </td> */}
                    <td className="p-1 text-foreground">
                      {row.required_qty || '-'}
                    </td>
                    <td className="p-1 text-foreground">
                      {row.allocated_qty || '-'}
                    </td>
                    <td className="p-1 text-foreground">
                      {row.shortage_qty || '-'}
                    </td>
                    <td className="p-1">
                      <span
                        className={`inline-block rounded px-2 py-1 text-xs font-medium ${
                          row.availability === 'Sufficient'
                            ? 'bg-green-100 text-green-800'
                            : row.availability === 'Insufficient'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {row.availability || '-'}
                      </span>
                    </td>
                    <td className="p-1 text-muted-foreground">
                      {row.planned_date || '-'}
                    </td>
                    <td className="p-1 font-mono text-foreground">
                      {row.user_po_number || '-'}
                    </td>
                    <td className="p-1 text-muted-foreground">
                      {/* This field might need to be mapped from a different source */}
                      {row.expected_arrival || row.planned_date || '-'}
                    </td>
                    <td className="p-1 text-foreground">
                      {row.manufacturing_qty || '-'}
                    </td>
                    <td className="p-1 text-foreground">
                      {row.manufacturing_order || '-'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={12}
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
