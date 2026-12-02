'use client'

import {
  Line,
  LineChart,
  Bar,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { useHook } from '@/components/OrderBook/supplierAnalysis/hook/useHook'
import { useEffect, useState } from 'react'

interface AnalyticsChartsProps {
  supplierId: any // This should now be an array of supplier IDs or a single ID that returns multiple suppliers
}

const supplierColors = [
  '#2563eb', // Blue
  '#dc2626', // Red
  '#16a34a', // Green
  '#ca8a04', // Yellow
  '#9333ea', // Purple
]

export function AnalyticsCharts({ supplierId }: AnalyticsChartsProps) {
  const { getSupplyData } = useHook()
  const [orders, setOrders] = useState<any[]>([])
  const [chartData, setChartData] = useState<any[]>([])
  const [suppliers, setSuppliers] = useState<string[]>([])

  const getSupplierPurchaseOrders = async (id: any) => {
    if (!id) return

    try {
      const data = await getSupplyData(id)
      console.log(data)
      const ordersData = Array.isArray(data) ? data : []
      setOrders(ordersData)

      // Extract unique supplier names
      const uniqueSuppliers = ordersData
        .map((item: any) => item?.supplier_name)
        .filter((name, index, array) => array.indexOf(name) === index)
        .filter(Boolean)

      setSuppliers(uniqueSuppliers)

      // Process data for charts
      processChartData(ordersData)
    } catch (error) {
      console.error('Error fetching purchase orders:', error)
      setOrders([])
      setSuppliers([])
      setChartData([])
    }
  }

  const processChartData = (ordersData: any[]) => {
    // Group orders by month and supplier
    const monthlySupplierData = ordersData.reduce(
      (acc, order) => {
        const date = new Date(order.po_date)
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        const supplierName = order.supplier_name

        if (!acc[monthKey]) {
          acc[monthKey] = { month: monthKey }
        }

        if (!acc[monthKey][supplierName]) {
          acc[monthKey][supplierName] = {
            orders: [],
            totalQty: 0,
            totalValue: 0,
          }
        }

        acc[monthKey][supplierName].orders.push(order)
        acc[monthKey][supplierName].totalQty += order.po_qty
        acc[monthKey][supplierName].totalValue += order.po_value

        return acc
      },
      {} as Record<string, any>,
    )

    // Calculate metrics for each month and supplier
    const processedData = Object.values(monthlySupplierData)
      .map((monthData: any) => {
        const result: any = { month: monthData.month }

        // Get all suppliers for this month
        Object.keys(monthData).forEach((key) => {
          if (key !== 'month') {
            const supplierData = monthData[key]
            const orderCount = supplierData.orders.length

            // Remove all rounding - show actual numbers
            result[`${key}_qty`] = supplierData.totalQty
            result[`${key}_price`] =
              supplierData.orders.reduce(
                (sum: number, o: any) => sum + o.po_item_price,
                0,
              ) / orderCount
            result[`${key}_leadTime`] =
              supplierData.orders.reduce(
                (sum: number, o: any) => sum + o.po_grn_gap_days,
                0,
              ) / orderCount
            result[`${key}_moq`] =
              supplierData.orders.reduce(
                (sum: number, o: any) => sum + o.min_po_qty,
                0,
              ) / orderCount
          }
        })

        return result
      })
      .sort((a, b) => a.month.localeCompare(b.month))

    setChartData(processedData)
  }

  useEffect(() => {
    if (supplierId) {
      getSupplierPurchaseOrders(supplierId)
    }
  }, [supplierId])

  // Create chart config for multiple suppliers
  const createChartConfig = (metric: string) => {
    const config: any = {}
    suppliers.forEach((supplier, index) => {
      config[`${supplier}_${metric}`] = {
        label: supplier,
        color: supplierColors[index % supplierColors.length],
      }
    })
    return config
  }

  // Render multiple lines/bars for each supplier
  const renderLines = (metric: string) => {
    return suppliers.map((supplier, index) => (
      <Line
        key={supplier}
        type="monotone"
        dataKey={`${supplier}_${metric}`}
        stroke={supplierColors[index % supplierColors.length]}
        strokeWidth={2}
        dot={{ r: 2 }}
      />
    ))
  }

  const renderBars = (metric: string) => {
    return suppliers.map((supplier, index) => (
      <Bar
        key={supplier}
        dataKey={`${supplier}_${metric}`}
        fill={supplierColors[index % supplierColors.length]}
      />
    ))
  }

  return (
    <div className="grid grid-cols-4 gap-0">
      {/* MOQ Chart */}
      <Card className="w-full rounded-none border-border">
        <CardHeader className="px-2 pb-1 pt-2">
          <CardTitle className="text-[10px] font-medium text-foreground">
            MOQ
          </CardTitle>
          <div className="flex flex-col gap-1 text-[8px]">
            {suppliers.map((supplierName, index) => (
              <span key={supplierName} className="flex items-center gap-1">
                <div
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      supplierColors[index % supplierColors.length],
                  }}
                ></div>
                {supplierName}
              </span>
            ))}
          </div>
        </CardHeader>
        <CardContent className="flex items-center justify-center ps-0">
          <ChartContainer
            config={createChartConfig('moq')}
            className="flex h-[240px] w-full max-w-[300px] items-center justify-center"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" fontSize={8} />
                <YAxis fontSize={8} />
                <ChartTooltip content={<ChartTooltipContent />} />
                {renderBars('moq')}
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Price Analysis Chart */}
      <Card className="w-full rounded-none border-border">
        <CardHeader className="px-2 pb-1 pt-2">
          <CardTitle className="text-[10px] font-medium text-foreground">
            Price Analysis (LKR)
          </CardTitle>
          <div className="flex flex-col gap-1 text-[8px]">
            {suppliers.map((supplierName, index) => (
              <span key={supplierName} className="flex items-center gap-1">
                <div
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      supplierColors[index % supplierColors.length],
                  }}
                ></div>
                {supplierName}
              </span>
            ))}
          </div>
        </CardHeader>
        <CardContent className="flex justify-center p-2">
          <ChartContainer
            config={createChartConfig('price')}
            className="h-[240px] w-full max-w-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" fontSize={8} />
                <YAxis fontSize={8} />
                <ChartTooltip content={<ChartTooltipContent />} />
                {renderLines('price')}
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Qty Analysis Chart */}
      <Card className="w-full rounded-none border-border">
        <CardHeader className="px-2 pb-1 pt-2">
          <CardTitle className="text-[10px] font-medium text-foreground">
            Qty Analysis
          </CardTitle>
          <div className="flex flex-col gap-1 text-[8px]">
            {suppliers.map((supplierName, index) => (
              <span key={supplierName} className="flex items-center gap-1">
                <div
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      supplierColors[index % supplierColors.length],
                  }}
                ></div>
                {supplierName}
              </span>
            ))}
          </div>
        </CardHeader>
        <CardContent className="flex justify-center p-2">
          <ChartContainer
            config={createChartConfig('qty')}
            className="h-[240px] w-full max-w-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" fontSize={8} />
                <YAxis fontSize={8} />
                <ChartTooltip content={<ChartTooltipContent />} />
                {renderLines('qty')}
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Lead Time Chart */}
      <Card className="w-full rounded-none border-border">
        <CardHeader className="px-2 pb-1 pt-2">
          <CardTitle className="text-[10px] font-medium text-foreground">
            Actual Lead Time (Days)
          </CardTitle>
          <div className="flex flex-col gap-1 text-[8px]">
            {suppliers.map((supplierName, index) => (
              <span key={supplierName} className="flex items-center gap-1">
                <div
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      supplierColors[index % supplierColors.length],
                  }}
                ></div>
                {supplierName}
              </span>
            ))}
          </div>
        </CardHeader>
        <CardContent className="flex justify-center p-2">
          <ChartContainer
            config={createChartConfig('leadTime')}
            className="h-[240px] w-full max-w-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" fontSize={8} />
                <YAxis fontSize={8} />
                <ChartTooltip content={<ChartTooltipContent />} />
                {renderLines('leadTime')}
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
