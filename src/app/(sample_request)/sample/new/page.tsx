'use client'
import React from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useUser } from '@/app/contexts/UserContext'
import { useNewSampleDialog } from '@/components/SampleTracking//useNewSampleDialog'
import { SampleRequestForm } from '@/components/SampleTracking/SampleRequestForm'

const NewSamplePage: React.FC = () => {
  const { userRole } = useUser()
  const router = useRouter()

  // Success handler - redirect back to samples list
  const handleSuccess = () => {
    router.push('/sample') // or wherever your samples list is
  }

  // Close handler - redirect back to samples list
  const handleClose = () => {
    router.push('/sample') // or wherever your samples list is
  }

  const formLogic = useNewSampleDialog(handleSuccess, handleClose)

  // Check permissions
  if (userRole !== 'admin' && userRole !== 'trader' && userRole !== 'ops_t') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold text-gray-900">
            Access Denied
          </h1>
          <p className="mb-6 text-gray-600">
            You don&apos;t have permission to create sample requests.
          </p>
          <Button onClick={() => router.push('/sample')} variant="outline">
            Go Back
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Samples
              </Button>
              <div className="h-6 w-px bg-gray-300"></div>
              <h1 className="text-2xl font-bold text-[#875A7B]">
                New Sample Request
              </h1>
            </div>

            {/* Optional: Add any action buttons here */}
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={handleClose}
                className="border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto w-full bg-white  py-2 sm:px-0 lg:px-2">
        {/* Form Container */}
        <div className="p-0">
          <SampleRequestForm {...formLogic} />
        </div>
      </div>
    </div>
  )
}

export default NewSamplePage
