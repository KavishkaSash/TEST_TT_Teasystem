"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Save, Package2 } from "lucide-react"
import type { Sample } from "@/app/types/sample"

interface SampleHeaderProps {
  sampleData: Sample
  onBack: () => void
  onSave: () => void
}

const statusConfig = {
  draft: { color: "bg-[#F3E6F0] text-[#875A7B] border-[#875A7B]", icon: "⏳" },
  sent: { color: "bg-[#F9EBCF] text-[#B88B4A] border-[#B88B4A]", icon: "📤" },
  done: { color: "bg-[#D1FADF] text-[#1B7B4B] border-[#1B7B4B]", icon: "✅" },
  cancel: { color: "bg-[#FDE2E1] text-[#C0392B] border-[#C0392B]", icon: "❌" },
}

export function SampleHeader({ sampleData, onBack, onSave }: SampleHeaderProps) {
  const status = sampleData.status?.toLowerCase() || "draft"
  const statusStyle = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft

  return (
    <div className="mb-2 flex-shrink-0">
      {/* Back Button */}


      {/* Header Card */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="bg-[#875A7B] p-3">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center ">
            <Button
              variant="ghost"
              onClick={onBack}
              className="flex items-center gap-1 text-white  hover:bg-white/80 mb-2 text-sm px-2 py-1 h-8"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Samples
            </Button>
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-white/20 rounded-md">
                <Package2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white leading-tight mb-0.5">Sample Request</h1>
                <p className="text-[#BCA1B2] text-base leading-tight">{sampleData.reference}</p>
                <p className="text-[#BCA1B2] text-xs leading-tight">Manage and track your sample request</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="outline" className={`px-3 py-1 text-xs font-semibold border ${statusStyle.color} h-7 min-w-[90px] flex items-center`}>
                <span className="mr-1">{statusStyle.icon}</span>
                {sampleData.status}
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
