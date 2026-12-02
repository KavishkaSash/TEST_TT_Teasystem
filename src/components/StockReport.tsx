// Fixed CostReport Component
import React, { useState } from 'react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu'
import { Button } from './ui/button'
import { Download } from 'lucide-react'
import { useApiMethods } from '@/hooks/useApiMethods'
import { toast } from './ui/use-toast'

function StockReport() {
  const [isLoading, setIsLoading] = useState(false)
  const { reportDownload } = useApiMethods()

  const generateReport = async (reportType: 'straightline' | 'blendbalance') => {
    setIsLoading(true)

    try {
      let requestBody;

      if (reportType === 'straightline') {
        requestBody = {
          "report_action": "t_mod_new.action_unallocated_straight_line",
          "format": "pdf",
          "context": {}
        }
      } else if (reportType === 'blendbalance') {
        requestBody = {
          "report_action": "t_mod_new.unallocated_blend_balance_gain",
          "format": "pdf",
          "context": {}
        }
      }

      // Call the API and expect a blob response
      const blob = await reportDownload(requestBody);

      // Create download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${reportType}-report-${new Date().toISOString().split('T')[0]}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      toast({
        title: 'Success',
        description: `${reportType === 'straightline' ? 'Straight Line' : 'Blend Balance'} report downloaded successfully`,
      })
    } catch (error) {
      console.error('Error generating report:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate report. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          disabled={isLoading}
        >
          <Download className="mr-2 h-4 w-4" />
          {isLoading ? 'Generating...' : 'Stock Report'}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem
          onClick={() => generateReport('straightline')}
          className="cursor-pointer"
          disabled={isLoading}
        >
          Straight Line
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => generateReport('blendbalance')}
          className="cursor-pointer"
          disabled={isLoading}
        >
          Blend Balance
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default StockReport