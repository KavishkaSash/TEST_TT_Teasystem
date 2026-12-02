"use client"

import { useState } from "react"
import type { Sample } from "@/app/types/sample"

export const useSampleState = () => {
  const [sampleData, setSampleData] = useState<Sample | null>(null)
  const [loading, setLoading] = useState(true)
  const [sampleLines, setSampleLines] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState("details")
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null)
  const [requestNote, setRequestNote] = useState("")
  // In SampleDetailsPage component
  const [courierServices, setCourierServices] = useState<string[]>([])
  const updateLocalSampleLine = (rowId: string, field: string, newValue: any) => {
    setSampleLines((prevLines) => prevLines.map((line) => (line.id === rowId ? { ...line, [field]: newValue } : line)))
  }


  return {
    sampleData,
    setSampleData,
    loading,
    setLoading,
    sampleLines,
    setSampleLines,
    activeTab,
    setActiveTab,
    showConfirmDialog,
    setShowConfirmDialog,
    selectedSampleId,
    setSelectedSampleId,
    requestNote,
    setRequestNote,
    updateLocalSampleLine,
    courierServices,
    setCourierServices,
  }
}
