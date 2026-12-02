'use client'

import type React from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/hooks/use-toast'

interface TypeBoxDialogProps {
  children: React.ReactNode
}

export function TypeBoxDialog({ children }: TypeBoxDialogProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [selectedType, setSelectedType] = useState<string>('bulk-high-tech')
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleContinue = () => {
    setIsLoading(true)

    toast({
      title: 'Creating new cost sheet',
      description: `Selected type: ${getTypeLabel(selectedType)}`,
    })

    // Ensure we close the dialog before navigation
    setOpen(false)

    // Small timeout to ensure dialog closes properly before navigation
    setTimeout(() => {
      router.push(`/costing/new-cost-sheet?type=${selectedType}`)
      setIsLoading(false)
    }, 100)
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'bulk-high-tech':
        return 'Bulk (High Tech)'
      case 'bulk-low-tech':
        return 'Bulk (Low Tech)'
      case 'va-tea-bag':
        return 'VA (Tea Bag)'
      case 'va-tea-packet':
        return 'VA (Tea Packet)'
      case 'va-contract':
        return 'VA (Contract)'
      case 'va-bubble-tea':
        return 'VA (Bubble Tea)'
      default:
        return 'Unknown'
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-[#875A7B]">
            Select Cost Sheet Type
          </DialogTitle>
          <DialogDescription>
            Please select the type of cost sheet you want to create.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <RadioGroup value={selectedType} onValueChange={setSelectedType}>
            <div className="mb-3 flex items-center space-x-2">
              <RadioGroupItem value="bulk-high-tech" id="bulk-high-tech" />
              <Label htmlFor="bulk-high-tech">Bulk (High Tech)</Label>
            </div>
            <div className="mb-3 flex items-center space-x-2">
              <RadioGroupItem value="bulk-low-tech" id="bulk-low-tech" />
              <Label htmlFor="bulk-low-tech">Bulk (Low Tech)</Label>
            </div>
            <div className="mb-3 flex items-center space-x-2">
              <RadioGroupItem disabled value="va-tea-bag" id="va-tea-bag" />
              <Label htmlFor="va-tea-bag">VA (Tea Bag)</Label>
            </div>
            <div className="mb-3 flex items-center space-x-2">
              <RadioGroupItem
                disabled
                value="va-tea-packet"
                id="va-tea-packet"
              />
              <Label htmlFor="va-tea-packet">VA (Tea Packet)</Label>
            </div>
            <div className="mb-3 flex items-center space-x-2">
              <RadioGroupItem disabled value="va-contract" id="va-contract" />
              <Label htmlFor="va-contract">VA (Contract)</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem
                disabled
                value="va-bubble-tea"
                id="va-bubble-tea"
              />
              <Label htmlFor="va-bubble-tea">VA (Bubble Tea)</Label>
            </div>
          </RadioGroup>
        </div>
        <DialogFooter>
          <Button
            type="submit"
            className="bg-[#875A7B] hover:bg-[#764d69]"
            onClick={handleContinue}
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Continue'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
