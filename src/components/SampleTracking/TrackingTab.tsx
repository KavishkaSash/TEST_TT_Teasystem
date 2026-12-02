"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  Package,
  Clock,
  Truck,
  MapPin,
  CheckCircle,
  AlertCircle,
  Package2,
  User,
  Calendar
} from "lucide-react"
// Sample type definition
interface Sample {
  name?: string
  reference?: string
  create_date: string
  request_date: string
  status: string
  tracking_number?: string
  expected_delivery?: string
  priority?: string
  customer_id?: [number, string]
  create_uid?: [number, string]
  sample_type?: string
  line_items?: Array<{
    id: number
    status: string
    [key: string]: any
  }>
  tracking_stages?: {
    handover_to_courier?: {
      date: string
    }
  }
}

interface TrackingInfo {
  trackingNumber: string
  eventDescription: string
  eventDate: string
  eventTime: string
  location: string
  serviceProvider: string
  status: 'delivered' | 'in-transit' | 'pending' | 'unknown'
}

interface TrackingTabProps {
  sampleData: Sample
  trackingInfo?: TrackingInfo | null
  trackingLoading?: boolean
  onFetchTracking?: (trackingNumber: string) => Promise<void>
  onSaveTracking?: (trackingNumber: string, serviceProvider: string) => Promise<void>
}

export function TrackingTab({
  sampleData,
  trackingInfo,
  trackingLoading = false,
}: TrackingTabProps) {

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-300'
      case 'in-transit':
        return 'bg-blue-100 text-blue-800 border-blue-300'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'delivered':
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'in-transit':
        return <Truck className="h-5 w-5 text-blue-600" />
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-600" />
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />
    }
  }

  // Check if all line items have "done" status and set status to 2
  const allLineItemsDone = sampleData.line_items?.every(item => item.status === 'done') || false;
  const shouldSetStatus2 = allLineItemsDone && sampleData.status !== "2";

  // Enhanced tracking steps with better status logic
  const trackingSteps = [
    {
      id: 'created',
      title: "Request Created",
      description: `Sample request created by ${sampleData.create_uid?.[1] || 'User'}`,
      date: sampleData.create_date,
      completed: true, // Always true since sample exists
      icon: User,
      color: "text-green-600 bg-green-100 border-green-200",
      details: `Reference: ${sampleData.name}`
    },
    {
      id: 'processing',
      title: "Processing",
      description: "Request approved and samples are being prepared",
      date: sampleData.request_date,
      completed: sampleData.status !== "draft" && sampleData.status !== "cancelled",
      icon: Package,
      color: "text-blue-600 bg-blue-100 border-blue-200",
      details: `Priority: ${sampleData.priority || 'Normal'}`
    },
    {
      id: 'handover',
      title: "Courier Handover",
      description: trackingInfo?.status
        ? `Handed over to ${trackingInfo.serviceProvider}`
        : allLineItemsDone
          ? "Ready to dispatch - All samples prepared"
          : sampleData.tracking_number
            ? "Waybill created"
            : "Preparing for courier pickup",
      date: trackingInfo?.status
        ? "Tracking Available"
        : allLineItemsDone
          ? "Ready for Dispatch"
          : sampleData.tracking_number
            ? "Waybill Ready"
            : "",
      completed: !!trackingInfo?.status || allLineItemsDone || !!sampleData.tracking_number,
      icon: Truck,
      color: "text-purple-600 bg-purple-100 border-purple-200",
      details: trackingInfo?.status
        ? `Tracking: ${trackingInfo.trackingNumber}`
        : allLineItemsDone
          ? "All items complete"
          : sampleData.tracking_number
            ? `Waybill: ${sampleData.tracking_number}`
            : ""
    },
    {
      id: 'transit',
      title: "In Transit",
      description: trackingInfo?.status === 'in-transit'
        ? trackingInfo.eventDescription
        : trackingInfo?.status === 'delivered'
          ? "Transit completed successfully"
          : "Awaiting transit updates",
      date: trackingInfo?.status === 'in-transit'
        ? `${trackingInfo.eventDate} ${trackingInfo.eventTime}`
        : trackingInfo?.status === 'delivered'
          ? "Completed"
          : "",
      completed: trackingInfo?.status === 'in-transit' || trackingInfo?.status === 'delivered',
      icon: MapPin,
      color: "text-orange-600 bg-orange-100 border-orange-200",
      details: trackingInfo?.location ? `Location: ${trackingInfo.location}` : ""
    },
    {
      id: 'delivered',
      title: "Delivered",
      description: trackingInfo?.status === 'delivered'
        ? `Successfully delivered - ${trackingInfo.eventDescription}`
        : sampleData.status === "delivered"
          ? "Delivery confirmed"
          : "Pending delivery",
      date: trackingInfo?.status === 'delivered'
        ? `${trackingInfo.eventDate} ${trackingInfo.eventTime}`
        : sampleData.expected_delivery || "",
      completed: trackingInfo?.status === 'delivered' || sampleData.status === "delivered",
      icon: CheckCircle,
      color: "text-green-600 bg-green-100 border-green-200",
      details: trackingInfo?.status === 'delivered' ? `Delivered to: ${trackingInfo.location}` : ""
    },
  ]

  const completedSteps = trackingSteps.filter((step) => step.completed).length
  const progress = (completedSteps / trackingSteps.length) * 100

  // Get current active step
  const currentStepIndex = trackingSteps.findIndex(step => !step.completed)
  const activeStep = currentStepIndex !== -1 ? trackingSteps[currentStepIndex] : trackingSteps[trackingSteps.length - 1]

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header with current status */}
      <div className="bg-white shadow-sm border-b p-4 flex-shrink-0">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-100">
                {getStatusIcon(trackingInfo?.status || 'pending')}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold text-gray-900 mb-1">Sample Tracking</h2>
                <p className="text-gray-600 text-sm">
                  <span className="font-medium">{sampleData.name}</span>
                  {sampleData.reference && (
                    <span className="text-gray-400"> • {sampleData.reference}</span>
                  )}
                </p>
                {shouldSetStatus2 && (
                  <div className="mt-1">
                    <Badge className="bg-green-100 text-green-800 border-green-300 text-xs">
                      All Line Items Complete - Ready for Status Update
                    </Badge>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Badge className={`${getStatusColor(trackingInfo?.status || 'pending')} text-xs px-2 py-1 font-medium`}>
                {trackingInfo?.status?.replace('-', ' ').toUpperCase() || 'PENDING'}
              </Badge>
              {trackingInfo?.trackingNumber && (
                <div className="text-xs text-gray-500 font-mono">
                  #{trackingInfo.trackingNumber}
                </div>
              )}
            </div>
          </div>

          {/* Progress bar */}
          <div className="bg-gray-50 rounded-lg p-3 border">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-semibold text-gray-800">Overall Progress</span>
              <span className="text-xs text-gray-600 bg-white px-2 py-1 rounded border">
                {completedSteps}/{trackingSteps.length} Complete
              </span>
            </div>
            <Progress value={progress} className="h-2 bg-white shadow-inner" />
            <p className="text-xs text-gray-500 text-right mt-1">
              {Math.round(progress)}% Complete
            </p>
          </div>
        </div>
      </div>

      {/* Horizontal Stepper */}
      <div className="bg-white shadow-sm border-b flex-shrink-0">
        <div className="max-w-7xl mx-auto p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-blue-100">
              <MapPin className="h-4 w-4 text-blue-600" />
            </div>
            Tracking Timeline
          </h3>

          <div className="relative">
            {/* Background line */}
            <div className="absolute top-12 left-0 right-0 h-0.5 bg-gray-200 z-0"></div>

            {/* Steps container */}
            <div className="relative grid grid-cols-2 md:grid-cols-5 gap-4 z-10">
              {trackingSteps.map((step, index) => {
                const Icon = step.icon
                const isActive = activeStep?.id === step.id

                return (
                  <div key={step.id} className="flex flex-col items-center text-center group">
                    {/* Step indicator */}
                    <div className="relative mb-4">
                      <div
                        className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300 shadow-sm relative z-10 ${step.completed
                          ? 'bg-gradient-to-br from-emerald-400 to-emerald-500 border-emerald-400 text-white shadow-emerald-200'
                          : isActive
                            ? 'bg-gradient-to-br from-blue-400 to-blue-500 border-blue-400 text-white shadow-blue-200 ring-4 ring-blue-100'
                            : 'bg-white border-gray-300 text-gray-400 group-hover:border-gray-400'
                          }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      {/* Completion check */}
                      {step.completed && (
                        <div className="absolute -top-1 -right-1 z-20">
                          <CheckCircle className="h-6 w-6 text-emerald-500 bg-white rounded-full shadow-sm" />
                        </div>
                      )}

                      {/* Pulsing effect for active step */}
                      {isActive && (
                        <div className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-25"></div>
                      )}
                    </div>

                    {/* Step content */}
                    <div className="max-w-32 space-y-1">
                      <h4 className={`font-semibold text-sm leading-tight ${step.completed
                        ? 'text-emerald-700'
                        : isActive
                          ? 'text-blue-700'
                          : 'text-gray-500'
                        }`}>
                        {step.title}
                      </h4>

                      <p className="text-xs text-gray-600 leading-tight line-clamp-2 min-h-[2rem]">
                        {step.description}
                      </p>

                      {step.date && (
                        <div className="text-xs text-gray-500 font-medium mt-1">
                          <Calendar className="h-3 w-3 inline mr-1" />
                          {step.date}
                        </div>
                      )}

                      {step.details && (
                        <div className={`text-xs px-2 py-1 rounded-md text-center mt-2 ${step.completed
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : isActive
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-gray-50 text-gray-600 border border-gray-200'
                          }`}>
                          {step.details}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>


    </div>
  )
}