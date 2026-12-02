'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { TabulatorFull as Tabulator } from 'tabulator-tables'
import 'tabulator-tables/dist/css/tabulator_semanticui.min.css'
import { createRoot } from 'react-dom/client'
import { Badge } from '@/components/ui/badge'

interface CostSheet {
  id?: number
  cum_id?: number
  tableData: {
    client: string
    description: string
    trader: string
    status: 'Draft' | 'Complete'
    date: string
    amount: number
    type: string
  }
}

export default function CostSheetTable() {
  const router = useRouter()
  const tableRef = useRef<HTMLDivElement>(null)
  const tableInstance = useRef<Tabulator | any>(null)
  const [costSheets, setCostSheets] = useState<CostSheet[]>([])
  const [tableInitialized, setTableInitialized] = useState(false)

  useEffect(() => {
    fetchTableData()
  }, [])

  const fetchTableData = async () => {
    try {
      const response = await axios.get(
        'https://67ecc34faa794fb3222ebb52.mockapi.io/api/teafactory/tabledata',
      )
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
          { title: 'Client', field: 'tableData.client' },
          { title: 'Description', field: 'tableData.description' },
          { title: 'Trader', field: 'tableData.trader' },
          { title: 'Type', field: 'tableData.type' },
          {
            title: 'Status',
            field: 'tableData.status',
            formatter: (cell: any) => {
              const status = cell.getValue()
              const container = document.createElement('div')
              const root = createRoot(container)
              root.render(
                <Badge
                  variant={status === 'Draft' ? 'outline' : 'default'}
                  className={status === 'Complete' ? 'bg-green-500' : ''}
                >
                  {status}
                </Badge>,
              )
              return container
            },
          },
          {
            title: 'Date',
            field: 'tableData.date',
            formatter: (cell: any) => {
              return new Date(cell.getValue()).toLocaleDateString()
            },
          },
          {
            title: '1Kg Amount',
            field: 'tableData.amount',
            formatter: (cell: any) => {
              const amount = cell.getValue()
              return `LKR ${Number(amount).toLocaleString()}`
            },
          },
        ],
      })

      tableInstance.current.on('rowClick', (e: any, row: any) => {
        const rowData = row.getData() as CostSheet
        router.push(`/costing/view-cost-sheet/${rowData.cum_id}`)
      })

      setTableInitialized(true)
    } catch (error) {
      console.error('Error initializing Tabulator:', error)
    }
  }

  return <div ref={tableRef} className="rounded-md border" />
}
