'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SampleDetailsTab } from './SampleDetailsTab'
import { TrackingTab } from './TrackingTab'
import type { Sample } from '@/app/types/sample'

interface TrackingInfo {
  trackingNumber: string
  eventDescription: string
  eventDate: string
  eventTime: string
  location: string
  serviceProvider: string
  status: 'delivered' | 'in-transit' | 'pending' | 'unknown'
}

interface SampleTabsProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  sampleData: Sample
  sampleLines: any[]
  updateLocalSampleLine: (id: string, field: string, value: any) => void
  onSendRequest: (id: string) => void
  onMarkAsDone: (id: string) => void
  onReRequest: (id: string) => void
  onBulkSendRequest?: (ids: string[]) => void
  // Add tracking-related props
  trackingInfo?: TrackingInfo | null
  trackingLoading?: boolean
  onFetchTracking?: (trackingNumber: string) => Promise<void>
  onSaveTracking?: (
    trackingNumber: string,
    serviceProvider: string,
  ) => Promise<void>
}

export function SampleTabs({
  activeTab,
  setActiveTab,
  sampleData,
  sampleLines,
  updateLocalSampleLine,
  onSendRequest,
  onMarkAsDone,
  onReRequest,
  onBulkSendRequest,
  trackingInfo,
  trackingLoading,
  onFetchTracking,
  onSaveTracking,
}: SampleTabsProps) {
  console.log(updateLocalSampleLine)
  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="mb-6 flex w-full justify-start gap-4 border-b border-gray-200">
        <TabsTrigger
          value="details"
          className="rounded-t-lg border-b-2 border-transparent px-5 py-2 font-semibold text-[#875A7B] transition-all duration-300 hover:bg-[#f5eef2] data-[state=active]:border-[#875A7B] data-[state=active]:bg-[#875A7B] data-[state=active]:text-white"
        >
          📋 Sample Details
        </TabsTrigger>

        <TabsTrigger
          value="tracking"
          className="rounded-t-lg border-b-2 border-transparent px-5 py-2 font-semibold text-[#875A7B] transition-all duration-300 hover:bg-[#f5eef2] data-[state=active]:border-[#875A7B] data-[state=active]:bg-[#875A7B] data-[state=active]:text-white"
        >
          📦 Tracking & Status
        </TabsTrigger>
      </TabsList>

      <div className="flex-1 overflow-hidden">
        <TabsContent value="details" className="mt-0 h-full">
          <SampleDetailsTab
            sampleData={sampleData}
            sampleLines={sampleLines}
            updateLocalSampleLine={updateLocalSampleLine}
            onSendRequest={onSendRequest}
            onMarkAsDone={onMarkAsDone}
            onReRequest={onReRequest}
            onBulkSendRequest={onBulkSendRequest}
          />
        </TabsContent>

        <TabsContent value="tracking" className="mt-0 h-full overflow-y-auto">
          <TrackingTab
            sampleData={sampleData}
            trackingInfo={trackingInfo}
            trackingLoading={trackingLoading}
            onFetchTracking={onFetchTracking}
            onSaveTracking={onSaveTracking}
          />
        </TabsContent>
      </div>
    </Tabs>
  )
}
