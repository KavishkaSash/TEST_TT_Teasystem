'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useState } from 'react'
import { Trash2, Search } from 'lucide-react'

interface Sample {
  id: number
  lineNo: string
  productCode: string
  description: string
  plannedQty: string
  tasWeight: string
  contractNumber: string
  packReady: string
  noPacks: string
}

interface SampleTableProps {
  availableSamples: any
  selectedSamples: any
  onAddSample: (sample: Sample) => void
  onRemoveSample: (id: number) => void
}

export default function SampleTable({
  availableSamples,
  selectedSamples,
  onAddSample,
  onRemoveSample,
}: SampleTableProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredSamples = availableSamples.filter((sample: any) => {
    const blendName = sample?.blend_name?.toLowerCase() || ''
    const description = sample?.description?.toLowerCase() || ''
    const defaultCode = sample?.default_code?.toLowerCase() || ''
    const query = searchQuery.toLowerCase()

    return (
      blendName.includes(query) ||
      description.includes(query) ||
      defaultCode.includes(query)
    )
  })

  const handleAddSample = (sample: Sample) => {
    const newSample = {
      ...sample,
      id: Date.now(),
    }
    onAddSample(newSample)
  }

  return (
    <Card className="space-y-2 border-slate-200 p-3 shadow-sm">
      <div className="relative">
        <Search className="absolute left-3 top-2 h-4 w-4 text-slate-400" />
        <Input
          type="text"
          placeholder="Search by Product Code, Description or Contract Number..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-8 w-full border-slate-300 pl-9 text-sm"
        />
      </div>

      {filteredSamples.length > 0 ? (
        <div className="grid max-h-32 grid-cols-1 gap-1 overflow-y-auto rounded border border-slate-200 bg-slate-50 p-2">
          {filteredSamples.map((sample: any) => (
            <button
              key={sample.id}
              onClick={() => handleAddSample(sample)}
              className="rounded border border-slate-200 p-1.5 text-left transition-colors hover:border-purple-400 hover:bg-purple-100"
            >
              <div className="flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-900">
                    {sample.productCode}
                  </p>
                  <p className="text-xs text-slate-600">
                    {sample.description} • {sample.contractNumber}
                  </p>
                </div>
                <div
                  className="rounded px-2 py-0.5 text-xs text-white"
                  style={{ backgroundColor: '#875A7B' }}
                >
                  Add
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : searchQuery ? (
        <div className="rounded-lg border border-slate-300 bg-slate-50 py-4 text-center text-xs text-slate-500">
          No samples found
        </div>
      ) : (
        <div className="rounded-lg border border-slate-300 bg-slate-50 py-4 text-center text-xs text-slate-500">
          Enter search to load samples
        </div>
      )}

      {selectedSamples.length > 0 && (
        <div className="overflow-x-auto rounded border border-slate-200">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr style={{ backgroundColor: '#875A7B' }}>
                <th className="border border-slate-400 px-2 py-1 text-left font-semibold text-white">
                  No.
                </th>
                <th className="border border-slate-400 px-2 py-1 text-left font-semibold text-white">
                  Line No
                </th>
                <th className="border border-slate-400 px-2 py-1 text-left font-semibold text-white">
                  Product Code
                </th>
                <th className="border border-slate-400 px-2 py-1 text-left font-semibold text-white">
                  Description
                </th>
                <th className="border border-slate-400 px-2 py-1 text-left font-semibold text-white">
                  Planned Qty
                </th>

                <th className="w-10 border border-slate-400 px-2 py-1 text-center font-semibold text-white">
                  Remove
                </th>
              </tr>
            </thead>
            <tbody>
              {selectedSamples.map((sample: any, index: any) => (
                <tr key={sample.id} className="hover:bg-slate-50">
                  <td className="border border-slate-300 px-2 py-1 font-semibold text-slate-900">
                    {index + 1}
                  </td>
                  <td className="border border-slate-300 px-2 py-1 text-slate-700">
                    {sample.name}
                  </td>
                  <td className="border border-slate-300 px-2 py-1 text-slate-700">
                    {sample.default_code}
                  </td>
                  <td className="border border-slate-300 px-2 py-1 text-slate-700">
                    {sample.description}
                  </td>
                  <td className="border border-slate-300 px-2 py-1 text-slate-700">
                    {sample.quantity}g
                  </td>

                  <td className="border border-slate-300 px-2 py-1 text-center">
                    <Button
                      onClick={() => onRemoveSample(sample.id)}
                      variant="ghost"
                      size="sm"
                      className="h-5 w-5 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 size={12} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
