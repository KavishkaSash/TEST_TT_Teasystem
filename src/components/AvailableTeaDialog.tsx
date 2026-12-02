import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Search, Loader2 } from 'lucide-react'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import { TabulatorFull as Tabulator } from 'tabulator-tables'
import 'tabulator-tables/dist/css/tabulator_semanticui.min.css'
import { TeaAllocation } from './types'
import { useApiMethods } from '@/hooks/useApiMethods'
import { useToast } from './ui/use-toast'
import { Badge } from './ui/badge'

interface Tea {
  id: string
  name: string
  lotNumber: string
  freeQuantity: number
  packageWeight: number
  origin: string
  harvestDate: string
  grade: string
  type: string
}

export interface SelectedObj {
  weight: number
  boxNo: string
  lotId: number
}

interface AvailableTeaDialogProps {
  blendId: number
  isOpen: boolean
  onClose: () => void
  onAddTeas: (selectedTeas: TeaAllocation[]) => void
  selectedIds: SelectedObj[]
}

const AvailableTeaDialog: React.FC<AvailableTeaDialogProps> = ({
  isOpen,
  blendId,
  onClose,
  onAddTeas,
  selectedIds,
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState<string>('All')
  const [selectedTeas, setSelectedTeas] = useState<TeaAllocation[]>([])
  const [availableTeas, setAvailableTeas] = useState<TeaAllocation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const availableTeaTableRef = useRef<any>(null)
  const tabulatorRef = useRef<any>(null)
  const { getAllAuctionData, addAllocationtoBlend, editPackageAllocation } =
    useApiMethods()
  const { toast } = useToast()

  const fetchAllocations = useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await getAllAuctionData()
      const teas: TeaAllocation[] = data
      setAvailableTeas(teas)
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isOpen) {
      fetchAllocations()
      setSelectedTeas([])
    }
  }, [isOpen])

  const teaTypes = useMemo(
    () => ['All', ...Array.from(new Set(availableTeas.map((tea) => tea.blend_line_type)))],
    [availableTeas],
  )

  useEffect(() => {
    if (availableTeaTableRef.current) {
      const validTeas = availableTeas.filter(
        (tea) => !selectedIds.some((id) => id.lotId === Number(tea.id)),
      )

      const table = new Tabulator(availableTeaTableRef.current, {
        data: validTeas,
        placeholder: 'No teas available',
        groupBy: 'standard',
        layout: 'fitDataStretch',
        columns: [
          {
            title: 'Select',
            formatter: 'rowSelection',
            titleFormatter: 'rowSelection',
            hozAlign: 'center',
            headerSort: false,
            width: 60,
          },
          {
            title: 'Tea Standard',
            field: 'standard',
            hozAlign: 'left',
            headerFilter: true,
            headerFilterPlaceholder: 'Find a STD...',
            minWidth: 140,
          },
          {
            title: 'Box Number',
            field: 'box_number',
            hozAlign: 'left',
            headerFilter: true,
            headerFilterPlaceholder: 'Find a BOX Number...',
            minWidth: 120,
            formatter: (cell: any) =>
              String(cell.getValue() ?? '').replace(/^0{5}/, ''),
          },
          { title: 'Garden Mark', field: 'garden_mark', hozAlign: 'left', minWidth: 110 },
          {
            title: 'Invoice No',
            field: 'invoice_no',
            hozAlign: 'left',
            minWidth: 110,
            formatter: (cell: any) =>
              String(cell.getValue() ?? '').replace(/^0+/, '00'),
          },
          { title: 'Net Weight', field: 'net_weight', hozAlign: 'left', minWidth: 105 },
          { title: 'Package Weight (kg)', field: 'net_weight', hozAlign: 'left', minWidth: 150 },
          { title: 'Available Qty', field: 'free_quantity', hozAlign: 'left', minWidth: 115 },
          { title: 'Available Packages', field: 'free_packages', hozAlign: 'left', minWidth: 150 },
          { title: 'Purchased Price', field: 'purchased_price', hozAlign: 'left', minWidth: 130 },
        ],
        height: '420px',
        selectableRows: true,
        selectableRowsRollingSelection: false,
      })

      tabulatorRef.current = table

      table.on('tableBuilt', () => {
        table.deselectRow()
      })

      table.on('rowSelectionChanged', function (selectedData, rows) {
        rows.forEach((row) => {
          const rowData = row.getData()
          if (selectedIds.some((id) => id.lotId === Number(rowData.id))) {
            row.deselect()
            row.getElement().style.backgroundColor = '#f5f5f5'
            row.getElement().style.color = '#999'
          }
        })
        const validSelections = selectedData.filter((item) => {
          const isInvalid = selectedIds.some((id) => id.lotId === Number(item.id))
          if (isInvalid) {
            const row = table.getRow(item.id)
            if (row) {
              row.deselect()
              row.getElement().style.backgroundColor = '#f5f5f5'
              row.getElement().style.color = '#999'
            }
          }
          return !isInvalid
        })
        setSelectedTeas(validSelections)
      })

      return () => {
        table.destroy()
      }
    }
  }, [availableTeas, selectedIds])

  useEffect(() => {
    if (tabulatorRef.current) {
      tabulatorRef.current.setFilter([
        [
          { field: 'standard', type: 'like', value: searchTerm },
          { field: 'box_number', type: 'like', value: searchTerm },
          { field: 'garden_mark', type: 'like', value: searchTerm },
          { field: 'invoice_no', type: 'like', value: searchTerm },
        ],
      ])
    }
  }, [searchTerm])

  useEffect(() => {
    if (tabulatorRef.current && selectedType !== 'All') {
      tabulatorRef.current.addFilter('blend_line_type', '=', selectedType)
    } else if (tabulatorRef.current) {
      tabulatorRef.current.removeFilter('blend_line_type', '=', selectedType)
    }
  }, [selectedType])

  const handleAddSelectedTeas = () => {
    if (selectedTeas.length) {
      onAddTeas(selectedTeas)
      onClose()
    }
  }

  const selCount = selectedTeas.length

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-h-[90vh] max-w-6xl flex flex-col gap-0 p-0 overflow-hidden"
      >
        {/* Header with title + action buttons */}
        <div className="flex items-center justify-between pl-6 pr-14 py-4 border-b shrink-0">
          <DialogTitle className="text-base font-semibold">Available Teas</DialogTitle>

          <div className="flex items-center gap-2 ml-4 shrink-0">
            {selCount > 0 && (
              <Badge variant="secondary">{selCount} selected</Badge>
            )}
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleAddSelectedTeas}
              disabled={selCount === 0}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {`Add Selected${selCount > 0 ? ` (${selCount})` : ''}`}
            </Button>
          </div>
        </div>

        {/* Search + type filter toolbar */}
        <div className="flex items-center gap-2 px-6 py-3 border-b bg-gray-50/60 shrink-0">
          <Search className="h-4 w-4 text-gray-400 shrink-0" />
          <Input
            placeholder="Search by standard, box, garden mark or invoice..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-8 text-sm"
          />
          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger className="w-[160px] h-8 text-sm shrink-0">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              {teaTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-hidden px-6 py-4">
          {isLoading ? (
            <div className="flex h-[400px] items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <div ref={availableTeaTableRef} />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default AvailableTeaDialog
