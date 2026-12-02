'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import SampleTable from './sample-table'
import { generatePDF } from '@/components/SampleTracking/gatePass/lib/pdf-generator'
import { Description } from '@radix-ui/react-toast'

interface GatepassFormProps {
  sampleLines: any[]
}

interface FormData {
  date: string
  from: string
  to: string
  reference: string
  serialNumber: string
}

interface SelectedSample {
  id: string | number
  blend_no: string | null
  description: string
  default_code: string
  quantity: number | string
  invoice_number: string
  name: string
}

const LOCATIONS = ['Tea Room', 'O2', 'Lab']

export default function GatepassForm({ sampleLines }: GatepassFormProps) {
  // Convert sampleLines to available samples format
  const AVAILABLE_SAMPLES = useMemo(() => {
    return (sampleLines || []).map((line: any) => ({
      id: line.id,
      blend_no: line.blend_no || '',
      description: line.description || '',
      name: line.name || '',
      default_code: line.default_code || '',
      date: line.updated_date || '',
      quantity: line.quantity || 0,
      invoice_number: line.invoice_number || '',
      to: line.location || '',
      location: line.location || 'tea_room',
      updated_date: line.updated_date || new Date().toISOString().split('T')[0],
    }))
  }, [sampleLines])

  console.log(AVAILABLE_SAMPLES)

  // Set default form data from first sample line if available
  const [formData, setFormData] = useState<FormData>(() => {
    const firstSample = sampleLines?.[0]
    return {
      date:
        firstSample?.updated_date?.split(' ')?.[0] ||
        new Date().toISOString().split('T')[0],
      from:
        firstSample?.location === 'tea_room'
          ? 'Tea Room'
          : firstSample?.location === 'o2'
            ? 'O2'
            : 'Lab',
      to: 'Tea Room',
      reference: 'TT / QA / 8.3 / 9',
      serialNumber: firstSample?.invoice_number || '72333',
    }
  })

  const [selectedSamples, setSelectedSamples] = useState<SelectedSample[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const handleAddSample = (sample: any) => {
    // Check if sample already exists
    if (selectedSamples.some((s) => s.id === sample.id)) {
      alert('This sample is already added')
      return
    }

    const newSample: SelectedSample = {
      id: sample.id,
      blend_no: sample.blend_no,
      description: sample.description,
      default_code: sample.default_code,
      quantity: sample.quantity,
      invoice_number: sample.invoice_number,
      name: sample.name,
    }
    setSelectedSamples((prev) => [...prev, newSample])
  }

  const handleRemoveSample = (id: string | number) => {
    setSelectedSamples((prev) => prev.filter((s) => s.id !== id))
  }

  const handleGeneratePDF = async () => {
    if (selectedSamples.length === 0) {
      alert('Please add at least one sample to the gatepass')
      return
    }

    try {
      setIsGenerating(true)

      // Transform selectedSamples to match PDF generator expected format
      const transformedSamples = selectedSamples.map((sample, index) => ({
        id: index + 1,
        description: sample.description || '',
        sampleType: sample.description || sample.name || '-',
        blendNo: sample.blend_no || '-',
        lotNo: sample.default_code || '-',
        qty: `${sample.quantity}g`,
      }))

      await generatePDF(formData, transformedSamples)

      setSuccessMessage(
        `PDF generated successfully: gatepass-${formData.serialNumber}-${formData.date}.pdf`,
      )

      // Clear success message after 5 seconds
      setTimeout(() => setSuccessMessage(''), 5000)
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Failed to generate PDF. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      {/* Form Details Section */}
      <div className="grid grid-cols-2 gap-4 rounded bg-gray-50 p-4 md:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-gray-600">
            Date
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600">
            From
          </label>
          <select
            value={formData.from}
            onChange={(e) => setFormData({ ...formData, from: e.target.value })}
            className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm"
          >
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600">To</label>
          <select
            value={formData.to}
            onChange={(e) => setFormData({ ...formData, to: e.target.value })}
            className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm"
          >
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600">
            Serial No.
          </label>
          <input
            type="text"
            value={formData.serialNumber}
            onChange={(e) =>
              setFormData({ ...formData, serialNumber: e.target.value })
            }
            className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm"
          />
        </div>
      </div>

      {/* Sample Table */}
      <div>
        <h3 className="mb-3 font-semibold text-gray-900">Select Samples</h3>
        <SampleTable
          availableSamples={AVAILABLE_SAMPLES}
          selectedSamples={selectedSamples}
          onAddSample={handleAddSample}
          onRemoveSample={handleRemoveSample}
        />
      </div>

      {/* Selected Samples Summary */}
      {selectedSamples.length > 0 && (
        <div className="rounded bg-blue-50 p-3">
          <p className="text-sm font-medium text-blue-900">
            {selectedSamples.length} sample(s) selected
          </p>
        </div>
      )}

      {successMessage && (
        <div className="rounded border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          ✓ {successMessage}
        </div>
      )}

      {/* Generate PDF Button */}
      <div className="flex gap-2">
        <Button
          onClick={handleGeneratePDF}
          disabled={isGenerating || selectedSamples.length === 0}
          className="h-9 px-6 text-sm text-white disabled:opacity-50"
          style={{
            backgroundColor: '#875A7B',
            color: 'white',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#6B4560'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#875A7B'
          }}
        >
          {isGenerating ? 'Generating...' : 'Generate PDF'}
        </Button>
      </div>
    </div>
  )
}
