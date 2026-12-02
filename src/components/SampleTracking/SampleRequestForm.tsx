'use client'

import React, { useEffect, useState } from 'react'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../ui/card'
import { Button } from '../ui/button'
import { usePrintStickersApiMethods } from '@/hooks/usePrintStickerApiMethods'
import { MultipleStandardsDialog } from './MultipmeStandardsDialog'
import { useTeaStandardsSearch } from './utils/useTeaStandardSearch'
import { Building2, User, UserCheck, Users } from 'lucide-react'
import { Label } from '../ui/label'
import {
  BlendBalance,
  ClientFilterType,
  ClientType,
  Country,
  Customer,
  Lead,
  SampleType,
  TeaStandard,
} from './sample-request/types/indext'
import { ClientSelector } from './sample-request/ClientSelector'
import { SampleTypeSelector } from './sample-request/SampleTypeSelector'
import { TeaStandardsManager } from './sample-request/TeaStandardsManager'
import { BlendBalanceSelector } from './sample-request/BlendBalanceSelector'
import { BlendSelector } from './sample-request/BlendSelector'
import { NewLeadDialog } from './sample-request/dialogs/NewLeadDialog'
import { NewStandardDialog } from './sample-request/dialogs/NewStandardDialog'
import { DayPickerProvider } from 'react-day-picker'

// Types for props based on the original component
interface SampleRequestFormProps {
  // Form state
  selectedClient: Lead | Customer | null
  selectedClientName: string
  clientAddress: string
  clientCountry: string
  clientType: ClientType
  selectedTrader: string
  selectedsampleType: string
  selectedsampleTypeName: string
  selectedSamples: string[]
  selectedBlendBalances: BlendBalance[]

  // UI state
  clientSelectionOpen: boolean
  searchQuery: string
  selectedClientFilter: ClientFilterType
  sampleTypeOpen: boolean
  teaStandardsOpen: boolean
  blendBalanceOpen: boolean
  showNewLeadDialog: boolean
  showNewStandardDialog: boolean
  showMultipleStandardsDialog: boolean
  countrySearch: string

  // New item forms
  newLeadName: string
  newLeadAddress: string
  newLeadCountry: string
  newLeadEmail: string
  newLeadPhone: string
  newStandardName: string
  newStandardWeight: number
  newStandardReference: string

  // Data
  filteredClients: (Lead | Customer)[]
  sampleTypes: SampleType[]
  blendBalanceOptions: BlendBalance[]
  countries: Country[]
  isLoadingCustomers: boolean
  customerCount: number
  leadCount: number
  totalCount: number

  // Handlers
  handleClientSelect: (client: Lead | Customer) => void
  handleSampleTypeSelect: (sampleType: SampleType) => void
  handleBlendBalanceSelect: (blendBalance: BlendBalance) => void
  handleRemoveTeaStandard: (id: string) => void
  handleClientSelectionOpenChange: (open: boolean) => void
  handleClientFilterChange: (filter: ClientFilterType) => void
  handleAddNewLead: (e: React.FormEvent) => Promise<void>
  handleAddNewStandard: (e: React.FormEvent) => Promise<void>
  handleAddMultipleStandards: (
    standards: Array<{
      name: string
      weight: number
      reference?: string
    }>,
  ) => Promise<void>
  submithandle: (selectedBlends: BlendBalance[]) => Promise<void>
  customTeaStandards: TeaStandard[]
  setCustomTeaStandards: (
    standards: TeaStandard[] | ((prev: TeaStandard[]) => TeaStandard[]),
  ) => void
  handleBulkWeightBlur: () => void
  handleTeaStandardSelect: (standardId: string) => void
  setBulkWeight: (weight: string) => void
  setShowBulkWeightInput: (show: boolean) => void
  handleWeightChange: (standardId: string, newWeight: number) => void
  handleWeightBlur: (standardId: string, value: string) => void
  bulkWeight: string
  showBulkWeightInput: boolean
  editingWeightId: string | null
  tempWeight: string
  handleBulkWeightChange: (value: string) => void
  handleBulkWeightApply: () => void
  handleIndividualWeightEdit: (standardId: string) => void
  handleIndividualWeightChange: (value: string) => void
  handleIndividualWeightApply: (standardId: string) => void
  handleIndividualWeightCancel: () => void
  syncStandardsFromParams: (paramStandards: any[]) => void

  // Setters
  setClientSelectionOpen: (open: boolean) => void
  setSearchQuery: (query: string) => void
  setSampleTypeOpen: (open: boolean) => void
  setTeaStandardsOpen: (open: boolean) => void
  setBlendBalanceOpen: (open: boolean) => void
  setSelectedBlendBalances: (
    blendBalances: BlendBalance[] | ((prev: BlendBalance[]) => BlendBalance[]),
  ) => void
  setShowNewLeadDialog: (show: boolean) => void
  setShowNewStandardDialog: (show: boolean) => void
  setShowMultipleStandardsDialog: (show: boolean) => void
  setCountrySearch: (search: string) => void
  setNewLeadName: (name: string) => void
  setNewLeadAddress: (address: string) => void
  setNewLeadCountry: (country: string) => void
  setNewLeadEmail: (email: string) => void
  setNewLeadPhone: (phone: string) => void
  setNewStandardName: (name: string) => void
  setNewStandardWeight: (weight: number) => void
  setNewStandardReference: (reference: string) => void
  setSelectedSamples: (
    samples: string[] | ((prev: string[]) => string[]),
  ) => void

  // Utility functions
  getClientInitials: (name: string) => string
  getTypeIcon: (type: string) => React.ComponentType<{ className?: string }>
  getTypeColor: (type: string) => string
  getTypeLabel: (type: string) => string
}

export const SampleRequestForm: React.FC<SampleRequestFormProps> = ({
  // Destructuring all props from the original component
  selectedClient,
  selectedClientName,
  clientAddress,
  clientCountry,
  clientType,
  selectedTrader,
  selectedsampleType,
  selectedsampleTypeName,
  selectedSamples,
  selectedBlendBalances,
  clientSelectionOpen,
  searchQuery,
  selectedClientFilter,
  sampleTypeOpen,
  teaStandardsOpen,
  blendBalanceOpen,
  showNewLeadDialog,
  showNewStandardDialog,
  showMultipleStandardsDialog,
  countrySearch,
  newLeadName,
  newLeadAddress,
  newLeadCountry,
  newLeadEmail,
  newLeadPhone,
  newStandardName,
  newStandardWeight,
  newStandardReference,
  filteredClients,
  sampleTypes,
  customTeaStandards,
  blendBalanceOptions,
  countries,
  isLoadingCustomers,
  customerCount,
  leadCount,
  totalCount,
  handleBulkWeightBlur,
  bulkWeight,
  showBulkWeightInput,
  editingWeightId,
  tempWeight,
  handleBulkWeightChange,
  handleBulkWeightApply,
  handleIndividualWeightEdit,
  handleIndividualWeightChange,
  handleIndividualWeightApply,
  handleIndividualWeightCancel,
  setBulkWeight,
  setShowBulkWeightInput,
  handleClientSelect,
  handleSampleTypeSelect,
  handleBlendBalanceSelect,
  handleRemoveTeaStandard,
  handleClientSelectionOpenChange,
  handleClientFilterChange,
  handleAddNewLead,
  handleAddNewStandard,
  handleAddMultipleStandards,
  submithandle,
  setClientSelectionOpen,
  handleTeaStandardSelect,
  handleWeightChange,
  handleWeightBlur,
  setSearchQuery,
  setSampleTypeOpen,
  setTeaStandardsOpen,
  setBlendBalanceOpen,
  setSelectedBlendBalances,
  setShowNewLeadDialog,
  setShowNewStandardDialog,
  setShowMultipleStandardsDialog,
  setCountrySearch,
  setNewLeadName,
  setNewLeadAddress,
  setNewLeadCountry,
  setNewLeadEmail,
  setNewLeadPhone,
  setNewStandardName,
  setNewStandardWeight,
  setNewStandardReference,
  setSelectedSamples,
  setCustomTeaStandards,
  getClientInitials,
  getTypeIcon,
  getTypeColor,
  getTypeLabel,
}) => {
  const [selectedBlends, setSelectedBlends] = useState<BlendBalance[]>([])
  const [blendSearch, setBlendSearch] = useState('')
  const [blendDropdownOpen, setBlendDropdownOpen] = useState(false)
  const { getBlends, getBlendById } = usePrintStickersApiMethods()
  const [blendApiOptions, setBlendApiOptions] = useState<BlendBalance[]>([])
  const [blendDetails, setBlendDetails] = useState<any[]>([])
  const [loadingBlendDetails, setLoadingBlendDetails] = useState(false)
  const [tableSelectedBlends, setTableSelectedBlends] = useState<
    BlendBalance[]
  >([])

  console.log(blendDetails, 'Blend Details State')
  // NEW: Handler to receive data from BlendDetailsTable
  // In SampleRequestForm.tsx - Fix the handleTableSelectionChange function
  const handleTableSelectionChange = (selectedTableData: any[]) => {
    console.log('Received table data:', selectedTableData)

    // FIXED: Deduplicate incoming data by ID
    const uniqueTableData = selectedTableData.filter(
      (item, index, self) => index === self.findIndex((t) => t.id === item.id),
    )

    // Convert BlendDetail format to BlendBalance format
    const convertedTableBlends: BlendBalance[] = uniqueTableData.map(
      (item) => ({
        id: item.blend_id,
        name: item.lotNo || `Blend ${item.id}`,
        standard: item.standard || '',
        blendNo: item.blendNo || '',
        weight: item.weight || 1,
        blend_id: item.id,
        product_id: item.id,
        lot_no: item.lotNo || '',
        garden_mark: item.gardenMark || '',
        grade: item.grade || '',
        free_bags: item.freeBags || 0,
        box_no: item.boxNo || '',
        // lot_id: item.id || null,
        invoice_no: item.invoiceNo || '',
        created_at: '2025-08-19 05:49:59',
        created_by: 'KavishkaSashmitha',
        quantity: item.weight || 1,
        product_type: 'blend_detail',
        standerd_code: item.blendNo || '',
        type: item.type || '',
        component_id: item.type_id,
      }),
    )

    // FIXED: Set state with deduplicated data
    setTableSelectedBlends(convertedTableBlends)
    console.log(
      'Updated tableSelectedBlends state:',
      convertedTableBlends,
      uniqueTableData,
    )
  }

  // Helper functions for blends
  const handleApiBlendSelect = (blend: BlendBalance) => {
    setSelectedBlends((prev) => {
      if (prev.some((b) => b.id === blend.id)) {
        return prev.filter((b) => b.id !== blend.id)
      } else {
        return [...prev, { ...blend, weight: 1 }]
      }
    })
  }

  const handleApiBlendWeightChange = (blendId: string, newWeight: number) => {
    setSelectedBlends((prev) =>
      prev.map((b) => (b.id === blendId ? { ...b, weight: newWeight } : b)),
    )
  }

  // Fetch blend details when selected blends change
  useEffect(() => {
    const fetchBlendDetails = async () => {
      if (selectedBlends.length > 0 && getBlendById) {
        setLoadingBlendDetails(true)
        try {
          const blendDetailsPromises = selectedBlends.map((blend) =>
            getBlendById(blend.blendNo || blend.name),
          )
          const results = await Promise.all(blendDetailsPromises)
          console.log('Fetched Blend Details:', results)
          setBlendDetails(results.flat())
        } catch (error) {
          console.error('Error fetching blend details:', error)
        } finally {
          setLoadingBlendDetails(false)
        }
      } else {
        setBlendDetails([])
      }
    }

    fetchBlendDetails()
  }, [selectedBlends, getBlendById])

  // Fetch blends from API on component mount
  useEffect(() => {
    const fetchBlends = async () => {
      const blends = await getBlends()
      setBlendApiOptions(blends || [])
    }
    fetchBlends()
  }, [getBlends])

  // Determine if the blend section should be shown
  const shouldShowBlendSection =
    selectedsampleType === 'blend' ||
    selectedsampleTypeName?.toLowerCase().includes('blend')

  // UPDATED: Calculate totals including table selections
  const totalSelectedItems =
    selectedSamples.length +
    selectedBlendBalances.length +
    selectedBlends.length +
    tableSelectedBlends.length

  const totalWeight =
    selectedSamples.reduce((total, sampleId) => {
      const standard = customTeaStandards.find((item) => item.id === sampleId)
      return total + (standard?.net_weight || 1)
    }, 0) +
    selectedBlendBalances.reduce((total, bb) => total + (bb.weight || 1), 0) +
    selectedBlends.reduce((total, b) => total + (b.weight || 1), 0) +
    tableSelectedBlends.reduce((total, tb) => total + (tb.weight || 1), 0)

  // UPDATED: Check if form can be submitted (including table selections)
  const isSubmitEnabled =
    (selectedSamples.length > 0 ||
      selectedBlendBalances.length > 0 ||
      selectedBlends.length > 0 ||
      tableSelectedBlends.length > 0) &&
    !!selectedClient &&
    !!selectedsampleType

  // UPDATED: Form submission handler that sends only one type of blend data
  const handleSubmit = async (e: React.FormEvent) => {
    console.log('Tea Standards : ', selectedSamples)

    e.preventDefault()

    console.log('Form submission started...')
    console.log('- Tea Standards:', selectedSamples.length)
    console.log('- Blend Balances:', selectedBlendBalances.length)
    console.log('- API Blends:', selectedBlends.length)
    console.log('- Table Blends:', tableSelectedBlends.length)

    // FIXED: Send only one type of blend data - prioritize table selections
    let blendsToSubmit: BlendBalance[] = []

    if (tableSelectedBlends.length > 0) {
      // If table blends are selected, send only table blends
      blendsToSubmit = tableSelectedBlends.map((blend) => ({
        ...blend,
        quantity: blend.weight || 1,
        product_type: 'blend_detail',
        standerd_code: blend.standard || '',
        created_at: '2025-08-19 05:49:59',
        type_id: blend.product_id,
        created_by: 'KavishkaSashmitha',
        type: 'BlendStraightLine',
      }))
      console.log('Sending table blends only:', blendsToSubmit.length)
    } else if (selectedBlends.length > 0) {
      // If no table blends but API blends are selected, send only API blends
      blendsToSubmit = selectedBlends.map((blend) => ({
        ...blend,
        blend_id: blend.blend_id || blend.id,
        quantity: blend.weight || 1,
        product_type: 'blend',
        standerd_code: blend.standard || '',
        created_at: '2025-08-19 05:49:59',
        created_by: 'KavishkaSashmitha',
        type: 'Blend',
      }))
      console.log('Sending API blends only:', blendsToSubmit.length)
    }

    console.log('Total blends to submit:', blendsToSubmit.length)
    console.log('Selected blends:', blendsToSubmit)

    // Pass the exclusive blend selection to the submission handler
    await submithandle(blendsToSubmit)
  }
  return (
    <>
      <DayPickerProvider
        initialProps={{
          mode: 'single',
          defaultMonth: new Date(),
        }}
      >
        <form onSubmit={handleSubmit} className="w-full">
          <Card className="w-full border-[#875A7B]/20 shadow-lg">
            <CardHeader className="border-b border-[#875A7B]/10 bg-gradient-to-r from-[#875A7B]/5 to-[#875A7B]/10 p-2">
              <CardTitle className="flex items-center gap-3 text-xl font-bold text-[#875A7B]"></CardTitle>

              {/* Step Progress Indicators */}
              <div className="mt-6 flex items-center justify-between rounded-xl border border-[#875A7B]/10 bg-white/50 p-4">
                {/* Step 1 */}
                <div className="flex flex-1 items-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-all duration-300 ${selectedClient
                      ? 'bg-green-500 text-white shadow-lg'
                      : 'bg-[#875A7B] text-white'
                      }`}
                  >
                    {selectedClient ? '✓' : '1'}
                  </div>
                  <div className="ml-2 flex-1">
                    <p
                      className={`text-xs font-semibold ${selectedClient ? 'text-green-600' : 'text-[#875A7B]'}`}
                    >
                      Select Customer
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {selectedClient
                        ? selectedClient.name
                        : 'Choose client or add lead'}
                    </p>
                  </div>
                </div>

                {/* Connection Line 1 */}
                <div
                  className={`mx-2 h-0.5 w-8 transition-colors duration-300 ${selectedClient ? 'bg-green-400' : 'bg-gray-300'
                    }`}
                ></div>

                {/* Step 2 */}
                <div className="flex flex-1 items-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-all duration-300 ${selectedsampleType
                      ? 'bg-green-500 text-white shadow-lg'
                      : selectedClient
                        ? 'bg-[#875A7B] text-white'
                        : 'bg-gray-300 text-gray-600'
                      }`}
                  >
                    {selectedsampleType ? '✓' : '2'}
                  </div>
                  <div className="ml-2 flex-1">
                    <p
                      className={`text-xs font-semibold ${selectedsampleType
                        ? 'text-green-600'
                        : selectedClient
                          ? 'text-[#875A7B]'
                          : 'text-gray-500'
                        }`}
                    >
                      Sample Type
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {selectedsampleType
                        ? selectedsampleTypeName
                        : 'Choose type'}
                    </p>
                  </div>
                </div>

                {/* Connection Line 2 */}
                <div
                  className={`mx-2 h-0.5 w-8 transition-colors duration-300 ${selectedsampleType ? 'bg-green-400' : 'bg-gray-300'
                    }`}
                ></div>

                {/* Step 3 - UPDATED to include table selections */}
                <div className="flex flex-1 items-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-all duration-300 ${totalSelectedItems > 0
                      ? 'bg-green-500 text-white shadow-lg'
                      : selectedsampleType
                        ? 'bg-[#875A7B] text-white'
                        : 'bg-gray-300 text-gray-600'
                      }`}
                  >
                    {totalSelectedItems > 0 ? '✓' : '3'}
                  </div>
                  <div className="ml-2 flex-1">
                    <p
                      className={`text-xs font-semibold ${totalSelectedItems > 0
                        ? 'text-green-600'
                        : selectedsampleType
                          ? 'text-[#875A7B]'
                          : 'text-gray-500'
                        }`}
                    >
                      Select Products
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {totalSelectedItems > 0
                        ? `${totalSelectedItems} selected`
                        : 'Choose items'}
                    </p>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6 p-6">
              {/* Client and Sample Type - Enhanced Row */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Client Selection */}
                <ClientSelector
                  selectedClient={selectedClient}
                  clientSelectionOpen={clientSelectionOpen}
                  searchQuery={searchQuery}
                  selectedClientFilter={selectedClientFilter}
                  filteredClients={filteredClients}
                  isLoadingCustomers={isLoadingCustomers}
                  customerCount={customerCount}
                  leadCount={leadCount}
                  totalCount={totalCount}
                  handleClientSelect={handleClientSelect}
                  handleClientSelectionOpenChange={
                    handleClientSelectionOpenChange
                  }
                  handleClientFilterChange={handleClientFilterChange}
                  setShowNewLeadDialog={setShowNewLeadDialog}
                  setClientSelectionOpen={setClientSelectionOpen}
                  setSearchQuery={setSearchQuery}
                  getClientInitials={getClientInitials}
                  getTypeIcon={getTypeIcon}
                  getTypeColor={getTypeColor}
                  getTypeLabel={getTypeLabel}
                />

                {/* Sample Type Selection */}
                <SampleTypeSelector
                  selectedsampleType={selectedsampleType}
                  selectedsampleTypeName={selectedsampleTypeName}
                  sampleTypeOpen={sampleTypeOpen}
                  sampleTypes={sampleTypes}
                  handleSampleTypeSelect={handleSampleTypeSelect}
                  setSampleTypeOpen={setSampleTypeOpen}
                />
              </div>

              {/* Selected Client Details */}
              {selectedClient && (
                <div className="mt-2 rounded-xl border border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100/50 p-3 shadow-sm">
                  <Label className="mb-2 flex items-center gap-2 text-base font-semibold text-[#875A7B]">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#875A7B]">
                      <span className="text-xs text-white">✓</span>
                    </div>
                    Selected {getTypeLabel(selectedClient.type)}
                  </Label>
                  <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                    <div>
                      <Label className="text-xs font-medium text-gray-700">
                        Name
                      </Label>
                      <div className="truncate rounded-lg border bg-white p-1 text-xs font-semibold text-gray-900">
                        {selectedClient.name}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-700">
                        Address
                      </Label>
                      <div className="truncate rounded-lg border bg-white p-1 text-xs text-gray-900">
                        {clientAddress || 'No address provided'}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-700">
                        Country
                      </Label>
                      <div className="truncate rounded-lg border bg-white p-1 text-xs text-gray-900">
                        {clientCountry || 'No country provided'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Sample Selection Grid */}
              <div className="space-y-6 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                {/* Tea Standards Manager */}
                <span className="text-large mb-1 inline-block font-bold uppercase tracking-wide text-[#875A7B]">
                  Step 3
                </span>
                <TeaStandardsManager
                  selectedSamples={selectedSamples}
                  customTeaStandards={customTeaStandards}
                  setSelectedSamples={setSelectedSamples}
                  setCustomTeaStandards={setCustomTeaStandards}
                  handleRemoveTeaStandard={handleRemoveTeaStandard}
                  setShowMultipleStandardsDialog={
                    setShowMultipleStandardsDialog
                  }
                  bulkWeight={bulkWeight}
                  showBulkWeightInput={showBulkWeightInput}
                  editingWeightId={editingWeightId}
                  tempWeight={tempWeight}
                  handleBulkWeightChange={handleBulkWeightChange}
                  handleBulkWeightApply={handleBulkWeightApply}
                  setShowBulkWeightInput={setShowBulkWeightInput}
                  handleIndividualWeightEdit={handleIndividualWeightEdit}
                  handleIndividualWeightChange={handleIndividualWeightChange}
                  handleIndividualWeightApply={handleIndividualWeightApply}
                  handleIndividualWeightCancel={handleIndividualWeightCancel}
                />

                {/* Blend Balance Selector */}
                <BlendBalanceSelector
                  selectedBlendBalances={selectedBlendBalances}
                  blendBalanceOpen={blendBalanceOpen}
                  blendBalanceOptions={blendBalanceOptions}
                  handleBlendBalanceSelect={handleBlendBalanceSelect}
                  setBlendBalanceOpen={setBlendBalanceOpen}
                  setSelectedBlendBalances={setSelectedBlendBalances}
                />

                {/* UPDATED: Conditional Blend Selector with table handler */}

                <BlendSelector
                  selectedBlends={selectedBlends}
                  blendDetails={blendDetails}
                  loadingBlendDetails={loadingBlendDetails}
                  blendApiOptions={blendApiOptions}
                  handleApiBlendSelect={handleApiBlendSelect}
                  handleApiBlendWeightChange={handleApiBlendWeightChange}
                  setSelectedBlends={setSelectedBlends}
                  onTableSelectionChange={handleTableSelectionChange}
                />
              </div>
            </CardContent>

            <CardFooter className="border-t border-[#875A7B]/10 bg-gradient-to-r from-gray-50/50 to-gray-100/50 pb-6 pt-6">
              <div className="flex w-full items-center justify-between">
                <div className="text-sm text-gray-600">
                  <span className="font-semibold">Request Summary:</span>
                  <span className="ml-2">
                    {totalSelectedItems > 0
                      ? `${totalSelectedItems} item${totalSelectedItems > 1 ? 's' : ''} selected`
                      : 'No items selected'}
                  </span>
                  {totalSelectedItems > 0 && (
                    <span className="ml-2 font-bold text-[#875A7B]">
                      • Total Weight: {totalWeight}g
                    </span>
                  )}
                </div>
                <Button
                  className="bg-[#875A7B] px-8 py-3 text-base font-semibold text-white shadow-lg transition-all duration-200 hover:bg-[#875A7B]/90 hover:shadow-xl"
                  type="submit"
                  disabled={!isSubmitEnabled}
                >
                  <div className="flex items-center gap-2">
                    <span>Submit Request</span>
                    <div className="flex h-4 w-4 items-center justify-center rounded-full bg-white/20">
                      <span className="text-xs">→</span>
                    </div>
                  </div>
                </Button>
              </div>
            </CardFooter>
          </Card>
        </form>

        {/* Dialogs */}
        <NewLeadDialog
          showNewLeadDialog={showNewLeadDialog}
          setShowNewLeadDialog={setShowNewLeadDialog}
          newLeadName={newLeadName}
          newLeadAddress={newLeadAddress}
          newLeadCountry={newLeadCountry}
          newLeadEmail={newLeadEmail}
          newLeadPhone={newLeadPhone}
          countrySearch={countrySearch}
          countries={countries}
          setNewLeadName={setNewLeadName}
          setNewLeadAddress={setNewLeadAddress}
          setNewLeadCountry={setNewLeadCountry}
          setNewLeadEmail={setNewLeadEmail}
          setNewLeadPhone={setNewLeadPhone}
          setCountrySearch={setCountrySearch}
          handleAddNewLead={handleAddNewLead}
        />

        <NewStandardDialog
          showNewStandardDialog={showNewStandardDialog}
          setShowNewStandardDialog={setShowNewStandardDialog}
          newStandardName={newStandardName}
          newStandardWeight={newStandardWeight}
          newStandardReference={newStandardReference}
          setNewStandardName={setNewStandardName}
          setNewStandardWeight={setNewStandardWeight}
          setNewStandardReference={setNewStandardReference}
          handleAddNewStandard={handleAddNewStandard}
        />

        <MultipleStandardsDialog
          open={showMultipleStandardsDialog}
          onOpenChange={setShowMultipleStandardsDialog}
          onSubmit={handleAddMultipleStandards}
          countries={countries}
          countrySearch={countrySearch}
          setCountrySearch={setCountrySearch}
        />
      </DayPickerProvider>
    </>
  )
}

// Utility functions
export const getClientInitials = (name: string): string => {
  if (!name) return '??'
  const parts = name.split(' ')
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
  return (parts + parts[parts.length - 1]).toUpperCase()
}

export const getTypeIcon = (
  type: string,
): React.ComponentType<{ className?: string }> => {
  switch (type) {
    case 'lead':
      return UserCheck
    case 'customer':
      return Building2
    default:
      return User
  }
}

export const getTypeColor = (type: string): string => {
  switch (type) {
    case 'lead':
      return 'bg-blue-100 text-blue-800'
    case 'customer':
      return 'bg-green-100 text-green-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

export const getTypeLabel = (type: string): string => {
  switch (type) {
    case 'lead':
      return 'Lead'
    case 'customer':
      return 'Customer'
    default:
      return 'Contact'
  }
}

export type {
  SampleRequestFormProps,
  BlendBalance,
  Lead,
  Customer,
  SampleType,
  TeaStandard,
  Country,
}
