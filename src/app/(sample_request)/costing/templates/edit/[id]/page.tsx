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

import { Card, CardContent } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import axios from 'axios'
import { DownloadCostSheet } from '@/components/Costing/download-cost-sheet'

// Mock data for cost sheets

export default function ViewTemplateCostSheetPage() {
  console.log('welcome')
  const router = useRouter()
  const params = useParams()
  const routeId = params?.id
  const costSheetId = Array.isArray(routeId) ? routeId[0] : routeId
  const { toast } = useToast()
  const [costSheet, setCostSheet] = useState<any>(null)
  const [totalCost, setTotalCost] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  const [tableData, setTableData] = useState<null>(null)
  const [headerData, setHeaderData] = useState<any>(null)
  const [shippingTabData, setShippingTabData] = useState(null)
  const [teaDepartmentTabData, setTeaDepartmentTabData] = useState(null)
  const [factoryTabData, setFactoryTabData] = useState(null)
  const [pmTabData, setPmTabData] = useState(null)
  const [financialTabData, setFinancialTabData] = useState(null)

  const departmentCosts = useRef<{ [key: string]: number }>({
    tea: 0,
    factory: 0,
    pm: 0,
    shipping: 0,
    finance: 0,
  })

  const postTableData = async (data: any) => {
    try {
      toast({
        title: 'Saving Cost Sheet',
        description: 'Please wait while we save your cost sheet...',
        duration: 2000,
      })

      const response = await axios.post(
        'https://67ecc34faa794fb3222ebb52.mockapi.io/api/teafactory/tabledata',
        data,
      )

      // Show success toast
      toast({
        title: 'Saved Successfully',
        description: 'Your cost sheet has been saved successfully.',
        duration: 3000,
      })

      console.log('Success:', response.data)
      router.push('/costing')
      return response.data
    } catch (error) {
      //
      toast({
        title: 'Save Failed',
        description: 'Something went wrong while saving the cost sheet.',
        duration: 3000,
      })

      console.error('Error:', error)
      throw error
    }
  }

  useEffect(() => {
    // Find the cost sheet by ID
    const id = Number(costSheetId)
    console.log(id)
    const fetchCostSheet = async () => {
      try {
        const response = await axios.get(
          `https://67ecc34faa794fb3222ebb52.mockapi.io/api/teafactory/tabledata/${id}`,
        )
        const sheet = response.data
        console.log(response.data)

        if (sheet) {
          setCostSheet(sheet)
          setTableData(sheet.tableData)
          setHeaderData(sheet.headerData)
          setTeaDepartmentTabData(sheet.teaDepartmentTab)
          setFactoryTabData(sheet.factoryTab)
          setPmTabData(sheet.pmTab)
          setShippingTabData(sheet.ShippingTab)
          setFinancialTabData(sheet.financialTab)
          setTotalCost(sheet?.tableData?.amount)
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
  const today = new Date().toISOString().split('T')[0]
  const handleSave = async () => {
    const newTableData = {
      client: headerData?.client,
      description: headerData?.description,
      trader: headerData?.trader,
      type: costSheet.tableData.type,
      status: 'Draft',
      date: today,
      amount: totalCost,
    }
    const response = await axios.get(
      'https://67ecc34faa794fb3222ebb52.mockapi.io/api/teafactory/tabledata',
    )

    if (
      !headerData ||
      !shippingTabData ||
      !teaDepartmentTabData ||
      !factoryTabData ||
      !pmTabData ||
      !financialTabData
    ) {
      toast({
        title: 'Save Failed',
        description:
          'Miss Some Data before the submit ... Please full fill your Cost Sheet and Try Again....',
        duration: 3000,
      })
      setIsLoading(false)
    } else {
      const newCostSheetData = {
        id: response.data.length + 1,
        tableData: newTableData || undefined,
        headerData: headerData || undefined,
        ShippingTab: shippingTabData ?? undefined,
        teaDepartmentTab: teaDepartmentTabData ?? undefined,
        factoryTab: factoryTabData ?? undefined,
        pmTab: pmTabData ?? undefined,
        financialTab: financialTabData ?? undefined,
      }
      setIsLoading(true)
      console.log('New Table Data new:', newCostSheetData)
      postTableData(newCostSheetData)
    }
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
          <Card className="border-none bg-white shadow-lg">
            <CardContent className="p-4">
              <div className="text-sm text-gray-500">Total Cost for 1Kg</div>
              <div className="text-2xl font-bold text-[#875A7B]">
                {'LKR '}
                {totalCost.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="container mx-auto flex-1 py-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-bold text-[#875A7B]">
            COST SHEET - {costSheet.tableData.type}
          </h1>
          <div className="flex gap-2">
            <DownloadCostSheet
              costSheet={costSheet.headerData}
              teaItems={costSheet.teaDepartmentTab}
              factoryItems={costSheet.factoryTab}
              pmItems={costSheet.pmTab}
              shippingItems={costSheet.ShippingTab}
              financeItems={costSheet.financialTab}
              totalCost={totalCost}
            />
            <Button variant="outline" onClick={() => router.push('/costing')}>
              Back to Cost Sheets
            </Button>
          </div>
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
            <CostSheetHeader
              initialData={headerData}
              onChange={setHeaderData}
            />
          </TabsContent>
          <TabsContent value="tea">
            <TeaDepartmentTab
              onCostChange={(cost) => updateDepartmentCost('tea', cost)}
              onChange={setTeaDepartmentTabData}
              initialData={teaDepartmentTabData}
            />
          </TabsContent>

          <TabsContent value="factory">
            <FactoryTab
              onCostChange={(cost) => updateDepartmentCost('factory', cost)}
              onChange={setFactoryTabData}
              initialData={factoryTabData}
            />
          </TabsContent>

          <TabsContent value="pm">
            <PMTab
              onCostChange={(cost) => updateDepartmentCost('pm', cost)}
              onChange={setPmTabData}
              initialData={pmTabData}
            />
          </TabsContent>

          <TabsContent value="shipping">
            <ShippingTab
              onCostChange={(cost) => updateDepartmentCost('shipping', cost)}
              onChange={setShippingTabData}
              initialData={shippingTabData}
            />
          </TabsContent>

          <TabsContent value="finance">
            <FinanceTab
              onCostChange={(cost) => updateDepartmentCost('finance', cost)}
              onChange={setFinancialTabData}
              initialData={financialTabData}
            />
          </TabsContent>
        </Tabs>

        {/* Bottom buttons */}
        <div className="mt-8 flex justify-end gap-4 pb-8">
          <Button
            className="w-36 bg-[#875A7B] hover:bg-[#764d69]"
            onClick={handleSave}
          >
            Save
          </Button>
        </div>
      </div>
    </div>
  )
}
