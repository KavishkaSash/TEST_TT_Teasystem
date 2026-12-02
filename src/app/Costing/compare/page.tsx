'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import axios from 'axios'

interface CostSheet {
  id: number
  cum_id: string
  tableData: {
    client: string
    description: string
    trader: string
    type: string
    status: 'Draft' | 'Complete'
    date: string
    amount: number
  }
  headerData: any
  teaDepartmentTab: any[]
  factoryTab: any[]
  pmTab: any[]
  ShippingTab: any[]
  financialTab: any[]
}

interface CostItem {
  id?: string
  name?: string
  uom?: string
  currency?: string
  perKgPrice?: string | number
  totalPrice?: string | number
}

export default function ComparePage() {
  const router = useRouter()
  const [costSheets, setCostSheets] = useState<any[]>([])
  const [selectedSheet1, setSelectedSheet1] = useState<CostSheet | null>(null)
  const [selectedSheet2, setSelectedSheet2] = useState<CostSheet | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchCostSheets()
  }, [])

  const fetchCostSheets = async () => {
    try {
      setIsLoading(true)
      const response = await axios.get(
        'https://67ecc34faa794fb3222ebb52.mockapi.io/api/teafactory/tabledata',
      )
      setCostSheets(response.data)
    } catch (error) {
      console.error('Error fetching cost sheets:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (value: string | number | undefined): string => {
    if (value === undefined || value === null || value === '') return '0.00'
    const numValue =
      typeof value === 'string' ? Number.parseFloat(value) : value
    if (isNaN(numValue)) return '0.00'
    return numValue.toFixed(2)
  }

  const calculateDepartmentTotal = (items: CostItem[]): number => {
    return (
      items?.reduce(
        (sum, item) => sum + Number.parseFloat(formatCurrency(item.perKgPrice)),
        0,
      ) || 0
    )
  }

  const getAllItems = (costSheet: CostSheet) => {
    const allItems: { section: string; items: CostItem[] }[] = []

    if (costSheet.teaDepartmentTab?.length > 0) {
      allItems.push({
        section: 'Tea Department',
        items: costSheet.teaDepartmentTab,
      })
    }
    if (costSheet.factoryTab?.length > 0) {
      allItems.push({ section: 'Factory', items: costSheet.factoryTab })
    }
    if (costSheet.pmTab?.length > 0) {
      allItems.push({ section: 'PM', items: costSheet.pmTab })
    }
    if (costSheet.ShippingTab?.length > 0) {
      allItems.push({ section: 'Shipping', items: costSheet.ShippingTab })
    }
    if (costSheet.financialTab?.length > 0) {
      allItems.push({ section: 'Finance', items: costSheet.financialTab })
    }

    return allItems
  }

  const renderComparisonTable = () => {
    if (!selectedSheet1 || !selectedSheet2) return null

    const items1 = getAllItems(selectedSheet1)
    const items2 = getAllItems(selectedSheet2)

    return (
      <div className="overflow-auto border border-gray-300 bg-white">
        {/* Table Header */}
        <div className="grid grid-cols-9 bg-[#875A7B] text-sm font-semibold text-white">
          <div className="col-span-4 border-r border-white/20 p-3 text-center">
            Cost Sheet 1 - {selectedSheet1.tableData?.client}
          </div>
          <div className="col-span-1 border-r border-white/20 p-3"></div>
          <div className="col-span-4 p-3 text-center">
            Cost Sheet 2 - {selectedSheet2.tableData?.client}
          </div>
        </div>

        {/* Column Headers */}
        <div className="grid grid-cols-9 bg-gray-100 text-sm font-medium">
          <div className="border-r border-gray-300 p-2">Item</div>
          <div className="border-r border-gray-300 p-2 text-center">UOM</div>
          <div className="border-r border-gray-300 p-2 text-center">
            Currency
          </div>
          <div className="border-r border-gray-300 p-2 text-center">
            Per 1Kg Price
          </div>
          <div className="border-r border-gray-300 p-2 text-center">
            Total Price
          </div>
          <div className="border-r border-gray-300 p-2">Item</div>
          <div className="border-r border-gray-300 p-2 text-center">UOM</div>
          <div className="border-r border-gray-300 p-2 text-center">
            Currency
          </div>
          <div className="p-2 text-center">Per 1Kg Price</div>
        </div>

        {/* Data Rows */}
        {items1.map((section1, sectionIndex) => {
          const section2 = items2[sectionIndex]
          const maxItems = Math.max(
            section1.items.length,
            section2?.items?.length || 0,
          )

          return (
            <div key={sectionIndex}>
              {/* Section Header */}
              <div className="grid grid-cols-9 bg-blue-50 text-sm font-semibold">
                <div className="col-span-4 border-r border-gray-300 p-2 text-blue-800">
                  {section1.section}
                </div>
                <div className="border-r border-gray-300 p-2"></div>
                <div className="col-span-4 p-2 text-blue-800">
                  {section2?.section || section1.section}
                </div>
              </div>

              {/* Items */}
              {Array.from({ length: maxItems }).map((_, itemIndex) => {
                const item1 = section1.items[itemIndex]
                const item2 = section2?.items?.[itemIndex]

                return (
                  <div
                    key={itemIndex}
                    className="grid grid-cols-9 border-b border-gray-200 text-sm hover:bg-gray-50"
                  >
                    {/* Cost Sheet 1 */}
                    <div className="border-r border-gray-300 p-2">
                      {item1?.name || ''}
                    </div>
                    <div className="border-r border-gray-300 p-2 text-center">
                      {item1?.uom || ''}
                    </div>
                    <div className="border-r border-gray-300 p-2 text-center">
                      {item1?.currency || ''}
                    </div>
                    <div className="border-r border-gray-300 p-2 text-right">
                      {formatCurrency(item1?.perKgPrice)}
                    </div>
                    <div className="border-r border-gray-300 p-2 text-right">
                      {formatCurrency(item1?.totalPrice)}
                    </div>

                    {/* Cost Sheet 2 */}
                    <div className="border-r border-gray-300 p-2">
                      {item2?.name || ''}
                    </div>
                    <div className="border-r border-gray-300 p-2 text-center">
                      {item2?.uom || ''}
                    </div>
                    <div className="border-r border-gray-300 p-2 text-center">
                      {item2?.currency || ''}
                    </div>
                    <div className="p-2 text-right">
                      {formatCurrency(item2?.perKgPrice)}
                    </div>
                  </div>
                )
              })}

              {/* Section Total */}
              <div className="grid grid-cols-9 bg-gray-100 text-sm font-semibold">
                <div className="col-span-3 border-r border-gray-300 p-2">
                  Section Total:
                </div>
                <div className="border-r border-gray-300 p-2 text-right">
                  {calculateDepartmentTotal(section1.items).toFixed(2)}
                </div>
                <div className="border-r border-gray-300 p-2"></div>
                <div className="col-span-3 border-r border-gray-300 p-2">
                  Section Total:
                </div>
                <div className="p-2 text-right">
                  {calculateDepartmentTotal(section2?.items || []).toFixed(2)}
                </div>
              </div>
            </div>
          )
        })}

        {/* Grand Total */}
        <div className="grid grid-cols-9 bg-[#875A7B] font-bold text-white">
          <div className="col-span-3 border-r border-white/20 p-3">
            GRAND TOTAL:
          </div>
          <div className="border-r border-white/20 p-3 text-right text-lg">
            {(
              calculateDepartmentTotal(selectedSheet1.teaDepartmentTab) +
              calculateDepartmentTotal(selectedSheet1.factoryTab) +
              calculateDepartmentTotal(selectedSheet1.pmTab) +
              calculateDepartmentTotal(selectedSheet1.ShippingTab) +
              calculateDepartmentTotal(selectedSheet1.financialTab)
            ).toFixed(2)}
          </div>
          <div className="border-r border-white/20 p-3"></div>
          <div className="col-span-3 border-r border-white/20 p-3">
            GRAND TOTAL:
          </div>
          <div className="p-3 text-right text-lg">
            {(
              calculateDepartmentTotal(selectedSheet2.teaDepartmentTab) +
              calculateDepartmentTotal(selectedSheet2.factoryTab) +
              calculateDepartmentTotal(selectedSheet2.pmTab) +
              calculateDepartmentTotal(selectedSheet2.ShippingTab) +
              calculateDepartmentTotal(selectedSheet2.financialTab)
            ).toFixed(2)}
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <div className="w-full bg-[#875A7B] py-4">
          <div className="container mx-auto flex items-center">
            <h1 className="text-2xl font-bold text-white">
              Compare Cost Sheets
            </h1>
          </div>
        </div>
        <div className="container mx-auto flex-1 py-6">
          <div className="flex h-64 items-center justify-center">
            <div className="text-lg">Loading cost sheets...</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      {/* Header */}
      <div className="w-full bg-[#875A7B] py-4 shadow-lg">
        <div className="container mx-auto">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRW6ioaEiX1dd7w5Js79VazfBuY_IJx3EcSdw&s"
                alt="Tea Tang Logo"
                width={50}
                height={50}
                className="rounded-md"
              />
              <h1 className="text-2xl font-bold text-white">
                Compare Cost Sheets
              </h1>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push('/costing')}
              className="border-white text-[#875A7B]"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Cost Sheets
            </Button>
          </div>

          {/* Dropdown Selectors */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-white">
                Cost Sheet 1 (Select by ID)
              </label>
              <Select
                value={selectedSheet1?.cum_id || ''}
                onValueChange={(value) => {
                  const sheet = costSheets.find((s) => s.cum_id === value)
                  setSelectedSheet1(sheet || null)
                }}
              >
                <SelectTrigger className="w-full bg-white">
                  <SelectValue placeholder="Select first cost sheet by ID" />
                </SelectTrigger>
                <SelectContent>
                  {costSheets
                    .filter((sheet) => sheet.cum_id !== selectedSheet2?.cum_id)
                    .map((sheet) => (
                      <SelectItem key={sheet.cum_id} value={sheet.cum_id}>
                        <div className="flex flex-col">
                          <span className="font-medium">
                            ID: {sheet.cum_id}
                          </span>
                          <span className="text-sm text-gray-500">
                            {sheet.tableData?.client} -{' '}
                            {sheet.tableData?.description}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-white">
                Cost Sheet 2 (Select by ID)
              </label>
              <Select
                value={selectedSheet2?.cum_id || ''}
                onValueChange={(value) => {
                  const sheet = costSheets.find((s) => s.cum_id === value)
                  setSelectedSheet2(sheet || null)
                }}
              >
                <SelectTrigger className="w-full bg-white">
                  <SelectValue placeholder="Select second cost sheet by ID" />
                </SelectTrigger>
                <SelectContent>
                  {costSheets
                    .filter((sheet) => sheet.cum_id !== selectedSheet1?.cum_id)
                    .map((sheet) => (
                      <SelectItem key={sheet.cum_id} value={sheet.cum_id}>
                        <div className="flex flex-col">
                          <span className="font-medium">
                            ID: {sheet.cum_id}
                          </span>
                          <span className="text-sm text-gray-500">
                            {sheet.tableData?.client} -{' '}
                            {sheet.tableData?.description}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Excel-like Comparison Table */}
      <div className="flex-1 p-4">
        {selectedSheet1 && selectedSheet2 ? (
          <div className="overflow-hidden rounded-lg bg-white shadow-lg">
            {renderComparisonTable()}
          </div>
        ) : (
          <div className="rounded-lg bg-white p-12 text-center shadow-lg">
            <div className="text-gray-500">
              <h3 className="mb-2 text-lg font-semibold">
                Select Two Cost Sheets
              </h3>
              <p>
                Choose two cost sheets from the dropdowns above to start
                comparing their costs.
              </p>
              <p className="mt-2 text-sm">
                Use the Cost Sheet ID to identify and select the sheets you want
                to compare.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
