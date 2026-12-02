import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { CheckCircle, Loader2 } from 'lucide-react'
import type { Material } from './types'

// Hook for artwork status mutation (add this to your hooks file)
export const useUpdateArtworkIncluded = () => {
  const [isPending, setIsPending] = useState(false)
  
  return {
    mutateAsync: async (materialId: string, newStatus: boolean) => {
      setIsPending(true)
      try {
        // Send the actual status data in the request body
        const response = await fetch(`/api/mo_lines/artwork_upload_required/${materialId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            is_artwork_upload_required: newStatus
          })
        })
        
        if (!response.ok) {
          throw new Error(`Failed to update artwork status: ${response.status}`)
        }
        
        const result = await response.json()
        return result
      } finally {
        setIsPending(false)
      }
    },
    isPending,
  }
}

interface ArtworkStatusProps {
  material: Material
  onShowNotification: (message: string, type?: 'success' | 'error' | 'warning') => void
  onStatusChange?: (materialId: string, newStatus: boolean) => void
}

export function ArtworkStatus({ 
  material, 
  onShowNotification,
  onStatusChange 
}: ArtworkStatusProps) {
  // Use the correct field name based on your API
  const [localArtworkIncluded, setLocalArtworkIncluded] = useState(
   material.is_artwork_upload_required || false
  )
  const [confirmationOpen, setConfirmationOpen] = useState(false)
  const [pendingChange, setPendingChange] = useState<{
    id: string
    checked: boolean
  } | null>(null)

  const updateArtworkIncludedMutation = useUpdateArtworkIncluded()

  const handleSwitchClick = (id: string, checked: boolean) => {
    setPendingChange({ id, checked })
    setConfirmationOpen(true)
  }

  const handleCancel = () => {
    setConfirmationOpen(false)
    setPendingChange(null)
  }

  const handleConfirm = async () => {
    if (pendingChange) {
      try {
        console.log('Updating artwork status:', {
          materialId: pendingChange.id,
          newStatus: pendingChange.checked
        })
        
        // Make the API call with the material ID and new status
        const result = await updateArtworkIncludedMutation.mutateAsync(
          pendingChange.id, 
          pendingChange.checked
        )
        
        console.log('Update result:', result)
        
        // Update local state
        setLocalArtworkIncluded(pendingChange.checked)
        
        // Call parent callback if provided
        onStatusChange?.(pendingChange.id, pendingChange.checked)
        
        // Show success notification
        onShowNotification(
          `Artwork upload ${pendingChange.checked ? 'required' : 'not required'}`,
          'success',
        )
      } catch (error) {
        // Show error notification
        onShowNotification(
          'Failed to update artwork status. Please try again.',
          'error',
        )
        console.error('Error updating artwork upload status:', error)
      }
    }
    setConfirmationOpen(false)
    setPendingChange(null)
  }

  // Check if artwork is required - adjust field name based on your data structure
  const isArtworkRequired = material.is_artwork_required 

  // If artwork is not required, show "Not Required" badge
  if (!isArtworkRequired) {
    return (
      <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-600 border-gray-200">
        <CheckCircle className="mr-1 h-3 w-3" />
        Not Required
      </Badge>
    )
  }

  // If artwork is required, show switch for artwork upload status
  return (
    <>
      <div className="flex items-center justify-center">
        <Switch
          id={String(material.stockMoveId || material.code)}
          checked={localArtworkIncluded}
          onCheckedChange={(checked) => 
            handleSwitchClick(String(material.stockMoveId || material.code), checked)
          }
          className="data-[state=checked]:bg-[#875A7B]"
        />
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={confirmationOpen} onOpenChange={setConfirmationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Artwork Upload Status</DialogTitle>
          </DialogHeader>
          <p className="py-4">
            Are you sure you want to mark artwork upload as{' '}
            <span className="font-semibold">
              {pendingChange?.checked ? 'Required' : 'Not Required'}
            </span>{' '}
            for material <strong>{material.code}</strong>?
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={updateArtworkIncludedMutation.isPending}
              className="bg-[#875A7B] text-white hover:bg-[#6d4862] disabled:opacity-50"
            >
              {updateArtworkIncludedMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                'Confirm'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}