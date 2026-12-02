'use client'
import React from 'react'
import { Plus } from 'lucide-react'
import { Button } from '../ui/button'
import { useUser } from '@/app/contexts/UserContext'
import { useRouter } from 'next/navigation'

interface NewSampleButtonProps {
  length: number
  onSuccess?: () => void
}

const NewSampleButton: React.FC<NewSampleButtonProps> = ({
  length,
  onSuccess,
}) => {
  const { userRole } = useUser()
  const router = useRouter()

  const handleClick = () => {
    // Navigate to the new sample request page
    router.push('/sample/new')
  }

  // Only render if user has permission
  if (userRole !== 'admin' && userRole !== 'trader' && userRole !== 'ops_t' ) {
    return null
  }

  return (
    <Button
      onClick={handleClick}
      className="bg-[#875A7B] text-white hover:bg-[#875A7B]"
    >
      <Plus className="mr-2 h-4 w-4" />
      New Sample
    </Button>
  )
}

export default NewSampleButton
