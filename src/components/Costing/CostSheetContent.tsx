'use client'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import CostSheetHeader from '@/components/Costing/cost-sheet-header'
import TeaDepartmentTab from '@/components/Costing/tabs/tea-department-tab'
import FactoryTab from '@/components/Costing/tabs/factory-tab'
import PMTab from '@/components/Costing/tabs/pm-tab'
import ShippingTab from '@/components/Costing/tabs/shipping-tab'
import FinanceTab from '@/components/Costing/tabs/finance-tab'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect, useRef, Suspense } from 'react'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from '@/components/ui/use-toast'
import axios from 'axios'
import { useCostSheetApiMethods } from '@/hooks/useCostSheetApiMethods'

interface CostItem {
    id: string
    name: string
    uom: string
    currency: string
    perKgPrice: string
    totalPrice: string
}

interface TableData {
    client?: string
    description?: string
    trader?: string
    type?: string
    status?: string
    date?: string
    amount?: number
    asTemplate?: boolean
}

interface CostSheet {
    id?: number
    tableData?: TableData
    headerData?: HeaderData
    ShippingTab?: CostItem[]
    teaDepartmentTab?: CostItem[]
    factoryTab?: CostItem[]
    pmTab?: CostItem[]
    financialTab?: CostItem[]
}

interface HeaderData {
    client: string
    clientId: string
    description: string
    port: string
    type: string
    std: string
    date: string
    exchRateBuying: string
    exchRateFreight: string
    secondExchRate: string
    trader: string
    traderId: string
    amount: string
    creditPeriod: string
    casesPerFCL: string
    quantityPerCase: string
    totalQuantityPerFCL: string
    palletPerFCL: string
    currency: string
}
export default function CostingContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const templateId = searchParams?.get('templateId')
    const [costSheetType, setCostSheetType] = useState('Bulk (High Tech)')
    const [totalCost, setTotalCost] = useState(0)
    const [isLoading, setIsLoading] = useState(false)
    const [initialData, setInitialData] = useState<any>(null)

    const [headerData, setHeaderData] = useState<any>(null)
    const [shippingTabData, setShippingTabData] = useState(null)
    const [teaDepartmentTabData, setTeaDepartmentTabData] = useState(null)
    const [factoryTabData, setFactoryTabData] = useState(null)
    const [pmTabData, setPmTabData] = useState(null)
    const [financialTabData, setFinancialTabData] = useState(null)
    const [nextId, setNextId] = useState<number>()
    const { createCostsheet } = useCostSheetApiMethods()

    // Use refs to store department costs and prevent re-renders
    const departmentCosts = useRef<{ [key: string]: number }>({
        tea: 0,
        factory: 0,
        pm: 0,
        shipping: 0,
        finance: 0,
    })

    // Use a ref to track if we've already processed the initial data
    const initialDataProcessed = useRef(false)
    const paramsProcessed = useRef(false)

    const fetchData = async (templateId: any) => {
        try {
            const response = await axios.get(
                `https://67ecc34faa794fb3222ebb52.mockapi.io/api/teafactory/tabledata/${templateId}`,
            )
            const sheet = response.data
            console.log(response.data)

            if (sheet) {
                setInitialData(sheet)
                setHeaderData(sheet.headerData)
                setShippingTabData(sheet.ShippingTabData)
                setTeaDepartmentTabData(sheet.teaDepartmentTab)
                setFactoryTabData(sheet.factoryTab)
                setPmTabData(sheet.pmTab)
                setFinancialTabData(sheet.financialTab)
            } else {
                throw new Error('Not found')
            }
        } catch (error) {
            toast({
                title: 'Cost Sheet Not Found',
                description: 'The requested cost sheet could not be found.',
                variant: 'destructive',
            })
        }
    }

    // define type
    useEffect(() => {
        if (templateId) {
            fetchData(templateId)
        }
        if (paramsProcessed.current) return
        // Handle type parameter
        const type = searchParams?.get('type')
        if (type) {
            switch (type) {
                case 'bulk-high-tech':
                    setCostSheetType('Bulk (High Tech)')
                    break
                case 'bulk-low-tech':
                    setCostSheetType('Bulk (Low Tech)')
                    break
                case 'va-tea-bag':
                    setCostSheetType('VA (Tea Bag)')
                    break
                case 'va-tea-packet':
                    setCostSheetType('VA (Tea Packet)')
                    break
                case 'va-contract':
                    setCostSheetType('VA (Contract)')
                    break
                case 'va-bubble-tea':
                    setCostSheetType('VA (Bubble Tea)')
                    break
                default:
                    setCostSheetType('Bulk (High Tech)')
            }
        }
        setTotalCost(0)

        paramsProcessed.current = true
    }, [searchParams, toast])

    useEffect(() => {
        console.log(headerData)
    }, [
        headerData,
        shippingTabData,
        teaDepartmentTabData,
        factoryTabData,
        pmTabData,
        shippingTabData,
        financialTabData,
    ])

    const postTableData = async (data: any) => {
        try {
            toast({
                title: 'Saving Cost Sheet',
                description: 'Please wait while we save your cost sheet...',
                duration: 2000,
            })

            await createCostsheet(data)

            // const response = await axios.post(
            //   'https://67ecc34faa794fb3222ebb52.mockapi.io/api/teafactory/tabledata',
            //   data,
            // )
            // console.log(response.data)

            // Show success toast
            toast({
                title: 'Saved Successfully',
                description: 'Your cost sheet has been saved successfully.',
                duration: 3000,
            })

            // console.log('Success:', response.data)
            router.push('/costing')
            // return response.data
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

    const today = new Date().toISOString().split('T')[0]

    const handleSave = async () => {
        const newTableData = {
            client: headerData?.client,
            description: headerData?.description,
            trader: headerData?.trader,
            type: costSheetType,
            status: 'Draft',
            date: today,
            amount: totalCost,
        }
        // const response = await axios.get(
        //   'https://67ecc34faa794fb3222ebb52.mockapi.io/api/teafactory/tabledata',
        // )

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
                // id: response.data.length + 1,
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

    const handleSaveAsTemplate = () => {
        const newTableData = {
            client: headerData?.client,
            description: headerData?.description,
            asTemplate: true,
            trader: headerData?.trader,
            type: costSheetType,
            status: 'Draft',
            date: today,
            amount: totalCost,
        }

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
                id: nextId,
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
            toast({
                title: 'Saving Template',
                description: 'Please wait while we save your template...',
                duration: 2000,
            })
            postTableData(newCostSheetData)
        }
        // Simulate API call delay
        setTimeout(() => {
            router.push('/costing/templates')
            setIsLoading(false)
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

    // calculation Part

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

                        <div className="flex flex-row gap-4 ">
                            {/* Total Cost Box USD */}
                            <Card className="border-none bg-white shadow-lg">
                                <CardContent className="p-4">
                                    <div className="text-sm text-gray-500">Total Per 1Kg Cost</div>
                                    <div className="text-2xl font-bold text-[#875A7B]">
                                        {'USD '}
                                        {(
                                            totalCost /
                                            (headerData?.secondExchRate
                                                ? headerData.secondExchRate
                                                : 200)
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
                                        {totalCost.toLocaleString(undefined, {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                        })}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>

                <div className="container mx-auto flex-1 py-6">
                    <div className="mb-6 flex items-center justify-between">
                        <h1 className="text-xl font-bold text-[#875A7B]">
                            COST SHEET - {costSheetType}
                        </h1>
                        <Link href="/costing">
                            <Button variant="outline">Back to Cost Sheets</Button>
                        </Link>
                    </div>

                    {/* <CostSheetHeader initialData={initialData} onChange={setHeaderData} /> */}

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
                                initialData={initialData ? initialData : headerData}
                                onChange={setHeaderData}
                            />
                        </TabsContent>
                        <TabsContent value="tea">
                            <TeaDepartmentTab
                                onCostChange={(cost) => updateDepartmentCost('tea', cost)}
                                onChange={setTeaDepartmentTabData}
                                initialData={teaDepartmentTabData}
                                headerData={headerData}
                            />
                        </TabsContent>

                        <TabsContent value="factory">
                            <FactoryTab
                                onCostChange={(cost) => updateDepartmentCost('factory', cost)}
                                onChange={setFactoryTabData}
                                initialData={factoryTabData}
                                headerData={headerData}
                                teaDepartmentTabData={teaDepartmentTabData}
                            />
                        </TabsContent>

                        <TabsContent value="pm">
                            <PMTab
                                onCostChange={(cost) => updateDepartmentCost('pm', cost)}
                                onChange={setPmTabData}
                                initialData={pmTabData}
                                headerData={headerData}
                            />
                        </TabsContent>

                        <TabsContent value="shipping">
                            <ShippingTab
                                onCostChange={(cost) => updateDepartmentCost('shipping', cost)}
                                onChange={setShippingTabData}
                                initialData={shippingTabData}
                                headerData={headerData}
                            />
                        </TabsContent>

                        <TabsContent value="finance">
                            <FinanceTab
                                onCostChange={(cost) => updateDepartmentCost('finance', cost)}
                                onChange={setFinancialTabData}
                                initialData={financialTabData}
                                headerData={headerData}
                                teaDepartmentTabData={teaDepartmentTabData}
                            />
                        </TabsContent>
                    </Tabs>

                    {/* Bottom buttons */}
                    <div className="mt-8 flex justify-end gap-4 pb-8">
                        <Button
                            variant="outline"
                            onClick={handleSaveAsTemplate}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Saving...' : 'Save as Template'}
                        </Button>
                        <Button
                            className="bg-[#875A7B] hover:bg-[#764d69]"
                            onClick={handleSave}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Saving...' : 'Save'}
                        </Button>
                    </div>
                </div>
            </div>
        
    )
}

