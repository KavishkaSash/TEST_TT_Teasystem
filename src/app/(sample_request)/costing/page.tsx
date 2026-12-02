'use client'

import CostSheetTable from '@/components/Costing/cost-sheet-table'
import { Button } from '@/components/ui/button'
import { PlusCircle, FileText, GitCompare } from 'lucide-react'
import Link from 'next/link'
import { TypeBoxDialog } from '@/components/Costing/type-box-dialog'
import { useToast } from '@/hooks/use-toast'
import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

export default function Home() {
  const { toast } = useToast()
  const searchParams = useSearchParams()

  useEffect(() => {
    const saved = searchParams?.get('saved')
    const template = searchParams?.get('template')

    if (saved === 'true') {
      toast({
        title: 'Cost Sheet Saved',
        description: 'Your cost sheet has been saved successfully.',
      })
    }

    if (template === 'true') {
      toast({
        title: 'Template Saved',
        description: 'Your template has been saved successfully.',
      })
    }
  }, [searchParams, toast])

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header with full width colored background */}
      <div className="w-full bg-[#875A7B] py-4">
        <div className="container mx-auto flex items-center">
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
        </div>
      </div>

      {/* Button Group */}
      <div className="w-full bg-[#875A7B]">
        <div className="container mx-auto flex justify-start gap-2 pb-4">
          <TypeBoxDialog>
            <Button variant="outline" className="flex items-center gap-2 border-white bg-white text-[#875A7B] hover:bg-gray-100">
              <PlusCircle size={18} />
              Add New
            </Button>
          </TypeBoxDialog>

          <Link href="/costing/templates">
            <Button variant="outline" className="flex items-center gap-2 border-white bg-white text-[#875A7B] hover:bg-gray-100">
              <FileText size={18} />
              Templates
            </Button>
          </Link>

          <Link href="/costing/compare">
            <Button variant="outline" className="flex items-center gap-2 border-white bg-white text-[#875A7B] hover:bg-gray-100">
              <GitCompare size={18} />
              Compare
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto flex-1 py-6">
        <CostSheetTable />
      </div>
    </div>
  )
}
