'use client'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import CostSheetHeader from '@/components/Costing/cost-sheet-header'
import TeaDepartmentTab from '@/components/Costing/tabs/tea-department-tab'
import FactoryTab from '@/components/Costing/tabs/factory-tab'
import PMTab from '@/components/Costing/tabs/pm-tab'
import ShippingTab from '@/components/Costing/tabs/shipping-tab'
import FinanceTab from '@/components/Costing/tabs/finance-tab'
import { useRouter, useParams } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import axios from 'axios'
import { DownloadCostSheet } from '@/components/Costing/download-cost-sheet'
import { useCostSheetApiMethods } from '@/hooks/useCostSheetApiMethods'
import { FileText, GitCompare, PlusCircle, RotateCw } from 'lucide-react'
import { TypeBoxDialog } from '@/components/Costing/type-box-dialog'
import Link from 'next/link'

// Mock data for cost sheets

interface CostSheet {
  id: number
  name: string
  sheet_id: number
  date: string
  description: string
  product_id: boolean | null
  product_name: string | null
  cost_line_ids: any[]
  material_line_ids: any[]
  total_cost: number
  total_other_cost: number
  final_cost: number
  sale_line_id: boolean | null
  sale_order_line_name: string | null
  client: string
  trader: string
  sales_contract_number: string
  amount: number
  currency: string
  credit_period: number
  exch_rate_buying: number
  exch_rate_freight: number
  second_exch_rate: number
  port: string
  cases_per_fcl: number
  pallet_per_fcl: number
  quantity_per_case: number
  total_quantity_per_fcl: number
  qty_per_pallet: number
  qty_per_fcl_unpalletised: number
  std: string
  remark: string
  is_template: boolean
  status: string
  tea_department_line_ids?: any[]
  factory_line_ids?: any[]
  pm_line_ids?: any[]
  shipping_line_ids?: any[]
  finance_line_ids?: any[]
}

export default function ViewCostSheetPage() {
  const router = useRouter()
  const params = useParams()
  const routeId = params?.id
  const costSheetId = Array.isArray(routeId) ? routeId[0] : routeId
  const { toast } = useToast()
  const [costSheet, setCostSheet] = useState<CostSheet | null>(null)
  const [totalCost, setTotalCost] = useState<number>(0)
  const [isUpdating, setIsUpdating] = useState(false)
  const [headerChanges, setHeaderChanges] = useState<any>(null)
  const { getCostSheetById, updateCostSheet } = useCostSheetApiMethods()
  const departmentCosts = useRef<{ [key: string]: number }>({
    tea: 0,
    factory: 0,
    pm: 0,
    shipping: 0,
    finance: 0,
  })

  useEffect(() => {
    // Find the cost sheet by ID
    const id = Number(costSheetId)
    const fetchCostSheet = async () => {
      try {
        const response = await getCostSheetById(id)
        const sheet = response.data
        console.log(response.data)
        if (sheet) {
          setCostSheet(sheet)
          setTotalCost(sheet?.amount || 0)
        } else {
          throw new Error('Not found')
        }
      } catch (error) {
        toast({
          title: 'Cost Sheet Not Found',
          description: 'The requested cost sheet could not be found.',
          variant: 'destructive',
        })
        router.push('/costing')
      }
    }

    fetchCostSheet()
  }, [costSheetId, router, toast])

  const handleSave = () => {
    toast({
      title: 'Saving Cost Sheet',
      description: 'Please wait while we save your cost sheet...',
    })

    // Simulate API call delay
    setTimeout(() => {
      router.push('/?saved=true')
    }, 1000)
  }

  const handleSaveAsTemplate = () => {
    toast({
      title: 'Saving Template',
      description: 'Please wait while we save your template...',
    })

    // Simulate API call delay
    setTimeout(() => {
      router.push('/templates?template=true')
    }, 1000)
  }

  // Safe function to update total cost without causing infinite loops
  const updateDepartmentCost = (department: string, cost: number) => {
    if (departmentCosts.current[department] !== cost) {
      departmentCosts.current[department] = cost
      const newTotal = Object.values(departmentCosts.current).reduce(
        (sum, val) => sum + val,
        0,
      )
      setTotalCost(newTotal)
    }
  }

  const handleHeaderChange = (data: any) => {
    setHeaderChanges(data)
  }

  const handleUpdate = async () => {
    if (!costSheet) return
    setIsUpdating(true)

    const updatedData: CostSheet = {
      ...costSheet, // This ensures we keep the id and sheet_id
      date: headerChanges?.date || costSheet.date,
      description: headerChanges?.description || costSheet.description,
      product_id: null,
      product_name: headerChanges?.productName || costSheet.product_name,
      cost_line_ids: costSheet.cost_line_ids,
      material_line_ids: costSheet.material_line_ids,
      total_cost: totalCost,
      total_other_cost: costSheet.total_other_cost,
      final_cost: costSheet.final_cost,
      sale_line_id: costSheet.sale_line_id,
      sale_order_line_name: costSheet.sale_order_line_name,
      client: headerChanges?.client || costSheet.client,
      trader: headerChanges?.trader || costSheet.trader,
      sales_contract_number: costSheet.sales_contract_number,
      amount: parseFloat(headerChanges?.amount) || costSheet.amount,
      currency: headerChanges?.currency || costSheet.currency,
      credit_period: parseFloat(headerChanges?.creditPeriod) || costSheet.credit_period,
      exch_rate_buying: parseFloat(headerChanges?.exchRateBuying) || costSheet.exch_rate_buying,
      exch_rate_freight: parseFloat(headerChanges?.exchRateFreight) || costSheet.exch_rate_freight,
      second_exch_rate: costSheet.second_exch_rate,
      port: headerChanges?.port || costSheet.port,
      cases_per_fcl: parseFloat(headerChanges?.casesPerFCL) || costSheet.cases_per_fcl,
      pallet_per_fcl: parseFloat(headerChanges?.palletPerFCL) || costSheet.pallet_per_fcl,
      quantity_per_case: parseFloat(headerChanges?.quantityPerCase) || costSheet.quantity_per_case,
      total_quantity_per_fcl: parseFloat(headerChanges?.totalQuantityPerFCL) || costSheet.total_quantity_per_fcl,
      qty_per_pallet: parseFloat(headerChanges?.qtyPerPallert) || costSheet.qty_per_pallet,
      qty_per_fcl_unpalletised: parseFloat(headerChanges?.qtyPerFclUnpalletised) || costSheet.qty_per_fcl_unpalletised,
      std: headerChanges?.std || costSheet.std,
      remark: headerChanges?.remark || costSheet.remark,
      is_template: false,
      status: 'draft',
    }

    console.log('Updating with data:', updatedData); // Add this for debugging

    try {
      toast({
        title: 'Updating Cost Sheet',
        description: 'Please wait while we update your cost sheet...',
      })

      // Call the update API
      const result = await updateCostSheet(updatedData)
      console.log('Update result:', result); // Add this for debugging

      // Update the local state
      setCostSheet(updatedData)
      setTotalCost(updatedData.total_cost)

      toast({
        title: 'Success',
        description: 'Cost sheet updated successfully',
      })
    } catch (error) {
      console.error('Error updating cost sheet:', error)
      toast({
        title: 'Error',
        description: 'Failed to update cost sheet',
        variant: 'destructive',
      })
    } finally {
      setIsUpdating(false)
    }
  }

  if (!costSheet) {
    return <div className="container mx-auto py-6">Loading...</div>
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header with full width colored background */}
      <div className="w-full bg-[#875A7B] py-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center">
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRW6ioaEiX1dd7w5Js79VazfBuY_IJx3EcSdw&s"
              alt="Tea Tang Logo"
              width={50}
              height={50}
              className="mr-3 rounded-md"
            />
            <h1 className="text-2xl font-bold text-white">
              COST SHEET MANAGEMENT
            </h1>
          </div>

          {/* Total Cost Box */}
          <div className="flex flex-row gap-4">
            {/* Total Cost Box USD */}
            <Card className="border-none bg-white shadow-lg">
              <CardContent className="p-4">
                <div className="text-sm text-gray-500">Total Per 1Kg Cost</div>
                <div className="text-2xl font-bold text-[#875A7B]">
                  {'USD '}
                  {(
                    (costSheet?.second_exch_rate
                      ? totalCost / costSheet.second_exch_rate
                      : totalCost / 295.5) || 0
                  ).toLocaleString(undefined, {
                    minimumFractionDigits: 3,
                    maximumFractionDigits: 3,
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Total Cost Box LKR */}
            <Card className="border-none bg-white shadow-lg">
              <CardContent className="p-4">
                <div className="text-sm text-gray-500">Total Per 1Kg Cost</div>
                <div className="text-2xl font-bold text-[#875A7B]">
                  {'LKR '}
                  {(totalCost || 0).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div className="container mx-auto flex-1 py-4">
        {/* Buttons moved to top left corner */}
        <div className="mb-4">
          <div className="flex items-center justify-between gap-4 rounded-lg bg-gray-50 ">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="flex items-center gap-2 border-[#875A7B] text-[#875A7B] hover:bg-[#875A7B]/10"
                onClick={handleUpdate}
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <span className="flex items-center">
                    <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Updating...
                  </span>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                      <path d="M3 3v5h5" />
                      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                      <path d="M16 16h5v5" />
                    </svg>
                    Update Data
                  </>
                )}
              </Button>

              <DownloadCostSheet
                costSheet={costSheet}
                teaItems={costSheet?.tea_department_line_ids || []}
                factoryItems={costSheet?.factory_line_ids || []}
                pmItems={costSheet?.pm_line_ids || []}
                shippingItems={costSheet?.shipping_line_ids || []}
                financeItems={costSheet?.finance_line_ids || []}
                totalCost={totalCost}
              />
            </div>

            <Button
              variant="outline"
              className="flex items-center gap-2 border-[#875A7B] text-[#875A7B] hover:bg-[#875A7B]/10"
              onClick={() => router.push('/costing')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
              Return to Overview
            </Button>
          </div>
        </div>

        <div className="mb-6">
          <h1 className="text-xl font-bold text-[#875A7B]">
            COST SHEET - {costSheet?.name || 'N/A'}
          </h1>
        </div>

        <Tabs defaultValue="header" className="mt-6 w-full">
          <TabsList className="mb-4 grid grid-cols-6">
            <TabsTrigger value="header">General</TabsTrigger>
            <TabsTrigger value="tea">Tea Department</TabsTrigger>
            <TabsTrigger value="factory">Factory</TabsTrigger>
            <TabsTrigger value="pm">PM</TabsTrigger>
            <TabsTrigger value="shipping">Shipping</TabsTrigger>
            <TabsTrigger value="finance">Finance</TabsTrigger>
          </TabsList>

          <TabsContent value="header">
            <CostSheetHeader initialData={costSheet} onChange={handleHeaderChange} />
          </TabsContent>
          <TabsContent value="tea">
            <TeaDepartmentTab
              onCostChange={(cost) => updateDepartmentCost('tea', cost)}
              initialData={costSheet?.tea_department_line_ids || []}
              headerData={costSheet}
            />
          </TabsContent>
          <TabsContent value="factory">
            <FactoryTab
              onCostChange={(cost) => updateDepartmentCost('factory', cost)}
              initialData={costSheet?.factory_line_ids || []}
              headerData={costSheet}
            />
          </TabsContent>
          <TabsContent value="pm">
            <PMTab
              onCostChange={(cost) => updateDepartmentCost('pm', cost)}
              initialData={costSheet?.pm_line_ids || []}
              headerData={costSheet}
            />
          </TabsContent>
          <TabsContent value="shipping">
            <ShippingTab
              onCostChange={(cost) => updateDepartmentCost('shipping', cost)}
              initialData={costSheet?.shipping_line_ids || []}
              headerData={costSheet}
            />
          </TabsContent>
          <TabsContent value="finance">
            <FinanceTab
              onCostChange={(cost) => updateDepartmentCost('finance', cost)}
              initialData={costSheet?.finance_line_ids || []}
              headerData={costSheet}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
