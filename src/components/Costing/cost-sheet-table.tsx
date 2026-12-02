'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { TabulatorFull as Tabulator } from 'tabulator-tables'
import 'tabulator-tables/dist/css/tabulator_semanticui.min.css'
import { createRoot } from 'react-dom/client'
import { Badge } from '@/components/ui/badge'
import { useApiMethods } from '@/hooks/useApiMethods'
import { useSampleApiMethods } from '@/hooks/useSampleApiMethods'
import { useCostSheetApiMethods } from '@/hooks/useCostSheetApiMethods'

interface CostSheet {
  id: number
  name: string
  sheet_id: number
  date: string
  description: string
  client: string
  trader: string
  status: 'draft' | 'complete'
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
  std: number
  is_template: boolean
}

export default function CostSheetTable() {
  const router = useRouter()
  const tableRef = useRef<HTMLDivElement>(null)
  const tableInstance = useRef<Tabulator | any>(null)
  const [costSheets, setCostSheets] = useState<CostSheet[]>([])
  const [tableInitialized, setTableInitialized] = useState(false)
  const { getCostSheets } = useCostSheetApiMethods()

  useEffect(() => {
    fetchTableData()
  }, [])

  const fetchTableData = async () => {
    try {
      const response = await getCostSheets()
      setCostSheets(response.data)
    } catch (error) {
      console.error('Error fetching data:', error)
    }
  }

  useEffect(() => {
    if (costSheets.length > 0 && tableRef.current && !tableInitialized) {
      const timer = setTimeout(() => {
        initializeTable()
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [costSheets])

  const initializeTable = () => {
    if (!tableRef.current || tableInstance.current) return

    try {
      tableRef.current.style.minHeight = '800px'
      tableInstance.current = new Tabulator(tableRef.current, {
        data: [...costSheets].reverse(),
        layout: 'fitColumns',
        pagination: true,
        paginationSize: 20,
        responsiveLayout: 'collapse',
        columns: [
          {
            title: 'Reference',
            field: 'name',
            headerFilter: true
          },
          {
            title: 'Client',
            field: 'client',
            headerFilter: true
          },
          {
            title: 'Description',
            field: 'description',
            headerFilter: true
          },
          {
            title: 'Trader',
            field: 'trader',
            headerFilter: true
          },
          {
            title: 'Status',
            field: 'status',
            headerFilter: true,
            formatter: (cell: any) => {
              const status = cell.getValue()
              const container = document.createElement('div')
              const root = createRoot(container)
              root.render(
                <Badge
                  variant={status === 'draft' ? 'outline' : 'default'}
                  className={status === 'complete' ? 'bg-green-500' : ''}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Badge>,
              )
              return container
            },
          },
          {
            title: 'Date',
            field: 'date',
            formatter: (cell: any) => {
              return new Date(cell.getValue()).toLocaleDateString()
            },
          },
          {
            title: 'Amount',
            field: 'amount',
            formatter: (cell: any) => {
              const amount = cell.getValue()
              const currency = cell.getData().currency || 'LKR'
              return `${currency} ${Number(amount).toLocaleString()}`
            },
          },
        ],
      })

      tableInstance.current.on('rowClick', (e: any, row: any) => {
        const rowData = row.getData() as CostSheet
        router.push(`/costing/view-cost-sheet/${rowData.sheet_id}`)
      })

      setTableInitialized(true)
    } catch (error) {
      console.error('Error initializing Tabulator:', error)
    }
  }

  return <div ref={tableRef} className="rounded-md border" />
}
