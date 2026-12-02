'use client'

import { ContractTrackingBoard } from '@/components/ContractTracking/ContractTrackingBoard'

export default function ContractTrackingPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-2 sm:p-4">
      <div className="w-full space-y-4">
        <ContractTrackingBoard />
      </div>
    </div>
  )
}
