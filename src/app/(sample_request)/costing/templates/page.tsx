'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import axios from 'axios'
import { useToast } from '@/hooks/use-toast'
import { TabulatorFull as Tabulator } from 'tabulator-tables'
import 'tabulator-tables/dist/css/tabulator_semanticui.min.css'

interface Template {
  cum_id: any
  asTemplate: boolean
  id: number
  name: string
  type: string
  description: string
  createdAt: string
  tableData?: {
    asTemplate: boolean
    type: string
    description: string
    date: string
  }
}

export default function TemplatesPage() {
  const tableRef = useRef(null)
  const tableInstance = useRef<any>(null)

  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()

  const [templates, setTemplates] = useState<Template[]>([])
  const [loadingTemplateId, setLoadingTemplateId] = useState<number | null>(
    null,
  )

  useEffect(() => {
    fetchTableData()
  }, [])

  useEffect(() => {
    const template = searchParams?.get('template')
    if (template === 'true') {
      toast({
        title: 'Template Saved',
        description: 'Your template has been saved successfully.',
      })
    }
  }, [searchParams, toast])

  const handleUseTemplate = (template: Template) => {
    setLoadingTemplateId(template.id)
    toast({
      title: 'Using Template',
      description: `Creating new cost sheet from template: ${template.name}`,
    })
    setTimeout(() => {
      router.push(`/costing/new-cost-sheet?templateId=${template.cum_id}`)
      setLoadingTemplateId(null)
    }, 500)
  }

  const fetchTableData = async () => {
    try {
      const response = await axios.get(
        'https://67ecc34faa794fb3222ebb52.mockapi.io/api/teafactory/tabledata',
      )

      const filteredTemplates = response.data.filter(
        (template: any) => template?.tableData?.asTemplate,
      )
      setTemplates(filteredTemplates)
    } catch (error) {
      console.error('Error fetching data:', error)
    }
  }

  // Initialize Tabulator
  useEffect(() => {
    if (templates.length > 0 && tableRef.current) {
      if (tableInstance.current) {
        tableInstance.current.setData(templates)
        return
      }

      tableInstance.current = new Tabulator(tableRef.current, {
        data: templates,
        layout: 'fitColumns',
        responsiveLayout: 'collapse',
        pagination: true,
        paginationSize: 10,
        columns: [
          { title: 'ID', field: 'cum_id', width: 100 },
          { title: 'Type', field: 'tableData.type' },
          { title: 'Description', field: 'tableData.description' },
          { title: 'Created Date', field: 'tableData.date' },
          {
            title: 'Actions',
            formatter: function () {
              return "<button class='use-btn'>Use</button>"
            },
            width: 120,
            cellClick: function (e: any, cell: any) {
              const rowData = cell.getRow().getData()
              handleUseTemplate(rowData)
            },
          },
        ],
      })
    }
  }, [templates])

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <div className="w-full bg-[#875A7B] py-4">
        <div className="container mx-auto flex items-center">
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
      </div>

      {/* Content */}
      <div className="container mx-auto flex-1 py-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#875A7B]">Templates</h2>
          <Link href="/costing">
            <Button variant="outline">Back to Cost Sheets</Button>
          </Link>
        </div>

        {/* Tabulator Table */}
        <div className="overflow-x-auto rounded-md border p-2">
          <div ref={tableRef} />
        </div>
      </div>
    </div>
  )
}
