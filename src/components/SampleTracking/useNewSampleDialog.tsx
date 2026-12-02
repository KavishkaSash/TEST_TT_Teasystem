'use client'
import { useState, useEffect, useCallback } from 'react'
import { Users, Building2, User } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { useSampleApiMethods } from '@/hooks/useSampleApiMethods'
import { useUser } from '@/app/contexts/UserContext'
import type { Customer, Trader } from '@/app/types/sample'
import { BlendBalance } from './SampleRequestForm'

// Current constants

// Interfaces
interface Lead {
  id: number
  name: string
  email: boolean | string | undefined
  phone: boolean | string | undefined
  mobile: boolean | string | undefined
  stage_id: number
  stage_name: string
  user_id: number
  user_name: string
  country_id: number
  country_name: string
  create_date: string
  tags: string[]
  type?: 'lead'
}

interface CustomerData {
  id: number
  lead_id: number | null
  name: string
  email: boolean | string | undefined
  mobile: boolean | string | undefined
  address: string | undefined
  country: string | null | undefined
  type: 'customer'
  source: string
  stage: string | null
  probability: number | null
  is_company: boolean
  categories: string[]
}

// Utility hooks
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)
    return () => clearTimeout(handler)
  }, [value, delay])
  return debouncedValue
}

const useCustomerSearch = () => {
  const [customers, setCustomers] = useState<CustomerData[]>([])
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false)

  const searchCustomers = useCallback(async (searchTerm: string) => {
    try {
      setIsLoadingCustomers(true)
      const url = searchTerm.trim()
        ? `/api/samples/customers?name=${encodeURIComponent(searchTerm.trim())}`
        : '/api/samples/customers'

      const response = await fetch(url)
      const data = await response.json()

      const transformedCustomers = (data?.data || data || []).map(
        (customer: any): CustomerData => ({
          ...customer,
          type: 'customer',
          email:
            customer.email === false
              ? undefined
              : typeof customer.email === 'string'
                ? customer.email
                : undefined,
          mobile:
            customer.mobile === false
              ? undefined
              : typeof customer.mobile === 'string'
                ? customer.mobile
                : undefined,
          address:
            customer.address === false
              ? undefined
              : typeof customer.address === 'string'
                ? customer.address
                : undefined,
          country:
            customer.country === false
              ? undefined
              : typeof customer.country === 'string'
                ? customer.country
                : undefined,
        }),
      )

      setCustomers(transformedCustomers)
    } catch (error) {
      console.error('Error searching customers:', error)
      setCustomers([])
    } finally {
      setIsLoadingCustomers(false)
    }
  }, [])

  return { customers, searchCustomers, isLoadingCustomers }
}

// Utility functions
const searchInTextWithScoring = (
  text: string,
  query: string,
): { matches: boolean; score: number } => {
  if (!text || !query) return { matches: true, score: 0 }

  const searchText = text.toLowerCase()
  const searchTerm = query.toLowerCase().trim()

  if (!searchTerm) return { matches: true, score: 0 }

  if (searchText === searchTerm) return { matches: true, score: 100 }
  if (searchText.startsWith(searchTerm)) return { matches: true, score: 90 }

  const words = searchText.split(/[\s\-_.,]+/)
  const wordStartMatch = words.some((word) => word.startsWith(searchTerm))
  if (wordStartMatch) return { matches: true, score: 80 }

  if (searchText.includes(searchTerm)) return { matches: true, score: 60 }

  const partialMatch = words.some((word) => word.includes(searchTerm))
  if (partialMatch) return { matches: true, score: 40 }

  return { matches: false, score: 0 }
}

export const useNewSampleDialog = (
  onSuccess: () => void,
  setOpen: (open: boolean) => void,
) => {
  const { toast } = useToast()
  const { userEmail, userRole } = useUser()

  // Form state
  const [isLoading, setIsLoading] = useState(false)
  const [selectedClient, setSelectedClient] = useState<any>(null)
  const [selectedClientObj, setSelectedClientObj] = useState<any>({})
  const [selectedClientName, setSelectedClientName] = useState<string>('')
  const [clientAddress, setClientAddress] = useState<string>('')
  const [clientCountry, setClientCountry] = useState<string>('')
  const [clientType, setClientType] = useState<'lead' | 'customer' | null>(null)

  // FIXED: Multiple blend balances with weights
  const [selectedBlendBalances, setSelectedBlendBalances] = useState<
    BlendBalance[]
  >([])
  const [bulkWeight, setBulkWeight] = useState<string>('1.00')

  const [showBulkWeightInput, setShowBulkWeightInput] = useState(false)
  const [editingWeightId, setEditingWeightId] = useState<string | null>(null)
  const [tempWeight, setTempWeight] = useState<string>('')
  // UI state
  const [clientSelectionOpen, setClientSelectionOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedClientFilter, setSelectedClientFilter] = useState<
    'all' | 'lead' | 'customer'
  >('all')
  const [selectedTrader, setSelectedTrader] = useState<string>('')
  const [selectedTraderName, setSelectedTraderName] = useState<string>('')
  const [selectedTraderObj, setSelectedTraderObj] = useState<any>({})
  const [selectedsampleType, setSelectedsampleType] = useState<string>('')
  const [selectedsampleTypeObj, setSelectedsampleTypeObj] = useState<any>({})
  const [selectedsampleTypeName, setSelectedsampleTypeName] =
    useState<string>('')
  const [sampleTypeOpen, setSampleTypeOpen] = useState(false)
  const [blendBalanceOpen, setBlendBalanceOpen] = useState(false)
  const [selectedSamples, setSelectedSamples] = useState<string[]>([])
  const [customTeaStandards, setCustomTeaStandards] = useState<any[]>([])
  const [teaStandardsOpen, setTeaStandardsOpen] = useState(false)

  // New dialogs state
  const [showNewLeadDialog, setShowNewLeadDialog] = useState(false)
  const [newLeadName, setNewLeadName] = useState('')
  const [newLeadAddress, setNewLeadAddress] = useState('')
  const [newLeadCountry, setNewLeadCountry] = useState('')
  const [newLeadEmail, setNewLeadEmail] = useState('')
  const [newLeadPhone, setNewLeadPhone] = useState('')
  const [showNewStandardDialog, setShowNewStandardDialog] = useState(false)
  const [newStandardName, setNewStandardName] = useState('')
  const [newStandardWeight, setNewStandardWeight] = useState<number>(1)
  const [newStandardReference, setNewStandardReference] = useState('')
  const [countrySearch, setCountrySearch] = useState('')

  // Data state
  const [leads, setLeads] = useState<Lead[]>([])
  const [filteredClients, setFilteredClients] = useState<any[]>([])
  const [traders, setTraders] = useState<Trader[]>([])
  const [sampleTypes, setSampleTypes] = useState<any[]>([])
  const [blendBalanceOptions, setBlendBalanceOptions] = useState<
    BlendBalance[]
  >([])
  const [countries, setCountries] = useState<any[]>([])

  // Custom hooks
  const { customers, searchCustomers, isLoadingCustomers } = useCustomerSearch()
  const debouncedCustomerSearch = useDebounce(searchQuery, 500)
  const [showMultipleStandardsDialog, setShowMultipleStandardsDialog] =
    useState(false)
  const {
    createTeaStandard,
    createSample,
    createNewClient,
    getLeads,
    getSampleTypes,
    getTraders,
    getCountries,
    getTeaStandards,
    getTeaLots,
    getBlendBalance,
  } = useSampleApiMethods()

  // Utility functions
  const getClientInitials = (name: string) => {
    if (!name) return '??'
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getTypeIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'lead':
        return Users
      case 'customer':
        return Building2
      default:
        return User
    }
  }

  const getTypeColor = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'lead':
        return 'text-blue-600 bg-blue-50 border-blue-200'
      case 'customer':
        return 'text-green-600 bg-green-50 border-green-200'
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'lead':
        return 'Lead'
      case 'customer':
        return 'Customer'
      default:
        return 'Unknown'
    }
  }

  const getCountryName = (countryValue: any) => {
    if (!countryValue) return ''
    if (typeof countryValue === 'string') return countryValue
    if (typeof countryValue === 'number') {
      const country = countries.find((c) => c.id === countryValue)
      return country ? country.name : ''
    }
    if (countryValue && typeof countryValue === 'object' && countryValue.id) {
      const country = countries.find((c) => c.id === countryValue.id)
      return country ? country.name : ''
    }
    return ''
  }

  const transformLeadData = (lead: any): Lead => ({
    ...lead,
    type: 'lead',
    email:
      lead.email === false
        ? undefined
        : typeof lead.email === 'string'
          ? lead.email
          : undefined,
    phone:
      lead.phone === false
        ? undefined
        : typeof lead.phone === 'string'
          ? lead.phone
          : undefined,
    mobile:
      lead.mobile === false
        ? undefined
        : typeof lead.mobile === 'string'
          ? lead.mobile
          : undefined,
  })

  const resetForm = () => {
    setSelectedClient(null)
    setSelectedClientObj({})
    setSelectedClientName('')
    setClientAddress('')
    setClientCountry('')
    setClientType(null)
    setSelectedTrader('')
    setSelectedTraderObj({})
    setSelectedsampleType('')
    setSelectedsampleTypeObj({})
    setSelectedSamples([])

    setSearchQuery('')
    setSelectedBlendBalances([]) // FIXED: Reset multiple blend balances
    setSelectedClientFilter('all')
  }

  // Load blend balance options
  const loadBlendBalanceOptions = async () => {
    try {
      const response = await getBlendBalance()
      console.log('Blend Balance Options Response:', response)
      setBlendBalanceOptions(response || [])
    } catch (error) {
      console.error('Error loading blend balance options:', error)
    }
  }

  // Data fetching effects
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setIsLoading(true)
        const [tradersData, teaStandardsData, sampleTypesData, countriesData] =
          await Promise.all([
            getTraders(),
            getTeaStandards(),
            getSampleTypes(),
            getCountries(),
            loadBlendBalanceOptions(),
          ])

        setTraders(tradersData || [])
        const standardsWithType = (teaStandardsData || []).map(
          (standard: any) => ({
            ...standard,
            product_type: standard.product_type || 'regular',
            blend_balance: standard.blend_balance || '',
            net_weight: standard.net_weight ?? 1, // Ensure default weight
          }),
        )
        setCustomTeaStandards(standardsWithType)
        setSampleTypes(sampleTypesData || [])
        setCountries(countriesData || [])
      } catch (error) {
        console.error('Error fetching initial data:', error)
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to load initial data.',
          duration: 3000,
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchInitialData()
  }, [])

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const leadsData = await getLeads()
        const transformedLeads = (leadsData?.leads || leadsData || []).map(
          transformLeadData,
        )
        setLeads(transformedLeads)
      } catch (error) {
        console.error('Error fetching leads:', error)
        setLeads([])
      }
    }

    fetchLeads()
  }, [])

  useEffect(() => {
    searchCustomers(debouncedCustomerSearch)
  }, [debouncedCustomerSearch, searchCustomers])

  useEffect(() => {
    if (userEmail && traders.length > 0) {
      const matchingTrader = traders.find(
        (trader) => trader.email === userEmail,
      )
      if (matchingTrader) {
        setSelectedTrader(matchingTrader.name)
        setSelectedTraderObj(matchingTrader)
        setSelectedTraderName(matchingTrader.name)
      }
    }
  }, [userEmail, traders])

  useEffect(() => {
    let filtered = [...leads, ...customers]

    if (selectedClientFilter === 'lead') {
      filtered = filtered.filter((client) => client.type === 'lead')
    } else if (selectedClientFilter === 'customer') {
      filtered = filtered.filter((client) => client.type === 'customer')
    }

    if (searchQuery.trim()) {
      const searchResults = filtered
        .map((client) => {
          const searchableFields = [
            client.name,
            client.email,
            client.mobile,
          ].filter(Boolean)

          const scores = searchableFields.map((field) =>
            searchInTextWithScoring(String(field), searchQuery),
          )

          const bestMatch = scores.reduce(
            (best, current) => (current.score > best.score ? current : best),
            { matches: false, score: 0 },
          )

          return { client, ...bestMatch }
        })
        .filter((result) => result.matches)
        .sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score
          if (a.client.type !== b.client.type) {
            return a.client.type === 'customer' ? -1 : 1
          }
          return a.client.name.localeCompare(b.client.name)
        })
        .map((result) => result.client)

      filtered = searchResults
    } else {
      filtered = filtered.sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === 'customer' ? -1 : 1
        }
        return a.name.localeCompare(b.name)
      })
    }

    setFilteredClients(filtered)
  }, [leads, customers, selectedClientFilter, searchQuery])

  // Add this effect after your existing useEffect hooks
  // Enhanced effect to handle external standards
  useEffect(() => {
    const handleExternalStandards = async () => {
      if (selectedSamples.length > 0 && customTeaStandards.length > 0) {
        // Check if any selected samples are missing from customTeaStandards
        const missingStandards = selectedSamples.filter(
          (sampleId) => !customTeaStandards.find((ts) => ts.id === sampleId),
        )

        if (missingStandards.length > 0) {
          console.log(
            'Missing standards detected, fetching from API:',
            missingStandards,
          )

          try {
            // Try to fetch the missing standards from API
            const apiStandards = await getTeaStandards()
            const foundStandards = missingStandards
              .map((id) => {
                const apiStandard = apiStandards?.find(
                  (api: { id: string }) =>
                    api.id === id || String(api.id) === String(id),
                )

                if (apiStandard) {
                  return {
                    ...apiStandard,
                    net_weight: apiStandard.net_weight || 1.0,
                    product_type: apiStandard.product_type || 'regular',
                    blend_balance: apiStandard.blend_balance || '',
                  }
                } else {
                  // Create placeholder if not found in API
                  return {
                    id: id,
                    name: `Loading Standard ${id}...`,
                    standerd_code: `TS-${id}`,
                    net_weight: 1.0,
                    product_type: 'regular' as const,
                    blend_balance: '',
                  }
                }
              })
              .filter(Boolean)

            if (foundStandards.length > 0) {
              setCustomTeaStandards((prev) => [...prev, ...foundStandards])
            }
          } catch (error) {
            console.error('Error fetching missing standards:', error)

            // Fallback: create placeholders
            const placeholderStandards = missingStandards.map((id) => ({
              id: id,
              name: `Standard ${id}`,
              standerd_code: `TS-${id}`,
              net_weight: 1.0,
              product_type: 'regular' as const,
              blend_balance: '',
            }))

            setCustomTeaStandards((prev) => [...prev, ...placeholderStandards])
          }
        }
      }
    }

    // Run this check when selectedSamples changes
    handleExternalStandards()
  }, [selectedSamples]) // Remove customTeaStandards dependency to avoid infinite loops

  const syncStandardsFromParams = async (paramStandards: any[]) => {
    if (paramStandards && paramStandards.length > 0) {
      console.log('Syncing standards from params:', paramStandards)

      try {
        // Fetch both standards and lots
        const [apiStandards, apiLots] = await Promise.allSettled([
          getTeaStandards(),
          getTeaLots(''),
        ])

        let allApiData: any[] = []

        // Process standards (unchanged)
        if (apiStandards.status === 'fulfilled' && apiStandards.value) {
          allApiData = [...allApiData, ...apiStandards.value]
        }

        // Process lots - transform to match expected structure
        if (apiLots.status === 'fulfilled' && apiLots.value?.data?.data) {
          const lotsData = apiLots.value.data.data.map((lot: any) => ({
            ...lot,
            // Use product_id as id for consistency
            id: lot.product_id?.toString() || lot.id?.toString(),
            product_type: 'lot',
            actual_product_id: lot.product_id,
            blend_balance: lot.display_name || lot.blend_balance || '',
          }))
          allApiData = [...allApiData, ...lotsData]
        }

        console.log('Combined API data for sync:', allApiData.length)

        // Process each parameter standard (simplified)
        const processedStandards = paramStandards.map((paramStandard) => {
          const realData = allApiData.find(
            (apiData: any) =>
              apiData.id === paramStandard.id ||
              String(apiData.id) === String(paramStandard.id) ||
              (apiData.actual_product_id &&
                apiData.actual_product_id === paramStandard.id),
          )

          if (realData) {
            return {
              ...realData,
              net_weight:
                paramStandard.net_weight ||
                paramStandard.weight ||
                realData.net_weight ||
                1.0,
            }
          } else {
            // Fallback for missing data
            return {
              id: paramStandard.id,
              name: paramStandard.name || `Item ${paramStandard.id}`,
              standerd_code:
                paramStandard.standerd_code || `TS-${paramStandard.id}`,
              net_weight:
                paramStandard.net_weight || paramStandard.weight || 1.0,
              product_type: 'regular' as const,
              blend_balance: paramStandard.blend_balance || '',
            }
          }
        })

        // Update state (unchanged)
        setCustomTeaStandards((prev) => {
          const newStandards = [...prev]
          processedStandards.forEach((processedStandard) => {
            const existingIndex = newStandards.findIndex(
              (ts) => ts.id === processedStandard.id,
            )
            if (existingIndex !== -1) {
              newStandards[existingIndex] = processedStandard
            } else {
              newStandards.push(processedStandard)
            }
          })
          return newStandards
        })

        const standardIds = processedStandards.map((s) => s.id)
        setSelectedSamples((prev) => {
          const result = [...prev]
          standardIds.forEach((id) => {
            if (!result.includes(id)) {
              result.push(id)
            }
          })
          return result
        })
      } catch (error) {
        console.error('Error fetching API data for sync:', error)
        // Keep existing fallback logic
      }
    }
  }

  // Event handlers
  const handleClientSelect = (client: any) => {
    const processedClient = {
      ...client,
      id: client.id || client.lead_id,
      type: client.type || 'lead',
      address: client.address === false ? undefined : client.address,
      country:
        client.country === false
          ? undefined
          : client.country || client.country_name,
      email: client.email === false ? undefined : client.email,
      phone: client.phone === false ? undefined : client.phone || client.mobile,
    }

    setSelectedClient(processedClient)
    setSelectedClientObj(processedClient)
    setSelectedClientName(processedClient.name || '')
    setClientAddress(processedClient.address || '')
    setClientCountry(
      processedClient.country_name || processedClient.country || '',
    )
    setClientType(processedClient.type)
    setClientSelectionOpen(false)
    setSearchQuery('')
  }

  const handleSampleTypeSelect = (sampleType: any) => {
    setSelectedsampleType(sampleType.key)
    setSelectedsampleTypeObj(sampleType)
    setSelectedsampleTypeName(sampleType.label)
    setSampleTypeOpen(false)
  }

  // FIXED: Multiple blend balance handler
  const handleBlendBalanceSelect = (blendBalance: BlendBalance) => {
    const isSelected = selectedBlendBalances.some(
      (bb) => bb.id === blendBalance.id,
    )
    if (isSelected) {
      setSelectedBlendBalances((prev) =>
        prev.filter((bb) => bb.id !== blendBalance.id),
      )
    } else {
      setSelectedBlendBalances((prev) => [
        ...prev,
        { ...blendBalance, weight: blendBalance.weight ?? 1 },
      ])
    }
    console.log('Selected Blend Balances:', selectedBlendBalances)
  }

  const handleRemoveTeaStandard = (id: string) => {
    setSelectedSamples((prev) => prev.filter((sampleId) => sampleId !== id))

    setCustomTeaStandards((prev) =>
      prev.map((standard) =>
        standard.id === id ? { ...standard, blend_balance: '' } : standard,
      ),
    )
  }

  const handleClientSelectionOpenChange = (open: boolean) => {
    setClientSelectionOpen(open)
  }

  const handleClientFilterChange = (filter: 'all' | 'lead' | 'customer') => {
    setSelectedClientFilter(filter)
  }

  const handleAddNewLead = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const newLead = {
        name: newLeadName,
        street: newLeadAddress,
        country: newLeadCountry,
        email: newLeadEmail,
        phone: newLeadPhone,
        type: 'lead',
      }

      const response = await createNewClient(newLead)
      const leadWithProperStructure = {
        ...response,
        id: response.id || response.opportunity_id,
        type: 'lead',
        country_name: response.country_name || getCountryName(newLeadCountry),
        address: response.address || newLeadAddress,
        email: response.email || newLeadEmail,
        phone: response.phone || newLeadPhone,
      }

      setLeads((prev) => [...prev, leadWithProperStructure])
      handleClientSelect(leadWithProperStructure)

      setNewLeadName('')
      setNewLeadAddress('')
      setNewLeadCountry('')
      setNewLeadEmail('')
      setNewLeadPhone('')
      setShowNewLeadDialog(false)

      toast({
        variant: 'success',
        title: 'New Lead Added',
        description: `${newLead.name} has been created successfully.`,
        duration: 3000,
      })
    } catch (error) {
      console.error('Error adding new lead:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to create new lead.',
        duration: 3000,
      })
    }
  }

  const handleAddNewStandard = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const newStandard = {
        name: newStandardName,
        blend_balance: '',
      }
      const response = await createTeaStandard(newStandard)

      const createdStandard = {
        ...newStandard,
        id: response.data?.id || `custom-${Date.now()}`,
        product_type: 'custom',
        net_weight: Number(newStandardWeight) || 1, // Ensure it's a number
        blend_balance: '',
        ...response.data,
      }

      setCustomTeaStandards((prev) => [...prev, createdStandard])
      setSelectedSamples((prev) => [...prev, createdStandard.id])

      setNewStandardName('')
      setNewStandardReference('')
      setNewStandardWeight(1)
      setShowNewStandardDialog(false)

      toast({
        variant: 'success',
        title: 'New Tea Standard Added',
        description: `${newStandardName} has been created and added to your selection.`,
        duration: 3000,
      })
    } catch (error) {
      console.error('Error creating tea standard:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to create new tea standard.',
        duration: 3000,
      })
    }
  }
  // FIXED: Enhanced submit handler with updated date/time
  // In your parent component where submithandle is defined
  const submithandle = async (
    selectedBlends: BlendBalance[],
  ): Promise<void> => {
    console.log(selectedBlendBalances)
    console.log(selectedBlends)
    console.log('sakuni mooday')
    try {
      console.log('Received blends in handler:', selectedBlends)

      // Create sample lines from all three sources
      const sampleLines = [
        // Tea standards
        ...selectedSamples.map((sampleId) => {
          const teaStandard = customTeaStandards.find(
            (ts) => ts.id === sampleId,
          )

          if (teaStandard?.product_type === 'lot') {
            return {
              product_id: Number(teaStandard.product_id || teaStandard.id),
              quantity: Number(teaStandard?.net_weight) || 1,
              product_type: 'regular',
              custom_product_id: null,
              name: teaStandard?.name,
              standerd_code: teaStandard?.standerd_code,
              reference: teaStandard?.reference,
              lot_details: teaStandard.lot_details,
              type_id: teaStandard.id,
              type: 'straightLine' as const,
            }
          } else {
            return {
              product_id: Number(teaStandard?.id),
              quantity: Number(teaStandard?.net_weight) || 1,
              product_type: teaStandard?.product_type || 'regular',
              custom_product_id:
                teaStandard?.product_type === 'custom'
                  ? Number(teaStandard?.id)
                  : null,
              name: teaStandard?.name,
              standerd_code: teaStandard?.standerd_code,
              reference: teaStandard?.reference,
              type_id: Number(teaStandard?.id),
              type: 'standard' as const,
            }
          }
        }),

        // Blend balances
        ...selectedBlendBalances.map((blendBalance) => ({
          product_id: blendBalance.product_id,
          quantity: blendBalance.weight || 1,
          product_type: 'regular',
          name: blendBalance.name,
          standerd_code: blendBalance.standard,
          type_id: blendBalance.id || null,
          type: 'blendBalance' as const,
        })),

        // API Blends - using the parameter passed to the function
        ...selectedBlends.map((blend) => ({
          blend_id: Number(blend.id),
          quantity: blend.weight || 1,
          product_type: 'blend', // Or whatever your backend expects
          name: blend.name || blend.standard, // Use standard as fallback if name is missing
          standerd_code: blend.standard,
          type_id: blend.product_id,
          type: blend.type,
        })),
      ]

      const baseSampleData = {
        sample_type: selectedsampleType,
        trader_id: selectedTraderObj?.id,
        requesting_user_email: userEmail ,
        sample_lines: sampleLines, // Include all three sources
      }

      const sampleData = {
        ...baseSampleData,
        ...(clientType === 'lead' && { lead_id: selectedClientObj?.id }),
        ...(clientType === 'customer' && {
          customer_id: selectedClientObj?.id || selectedClientObj?.lead_id,
        }),
      }

      console.log('Submitting sample data:', sampleData)
      console.log(sampleData)

      await createSample(sampleData)
      onSuccess()
      resetForm()
      setOpen(false)

      toast({
        variant: 'success',
        title: 'Successfully Submit Request',
        description: `Your tea sample request with ${sampleData.sample_lines.length} items has been saved successfully.`,
        duration: 3000,
      })
    } catch (error) {
      console.error('Error posting data:', error)
      toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description:
          'Your sample request could not be saved. Please try again.',
        duration: 3000,
      })
    }
  }
  // Add this new handler after your existing handlers
  const handleBulkWeightChange = (value: string) => {
    if (!/^\d*\.?\d{0,2}$/.test(value)) return
    setBulkWeight(value)
  }

  const handleBulkWeightApply = () => {
    const weight = parseFloat(bulkWeight)
    const finalWeight = isNaN(weight)
      ? 1.0
      : Math.max(0.01, Math.min(9999, weight))

    // Apply the weight to ALL selected standards
    setCustomTeaStandards((prev) =>
      prev.map((ts) =>
        selectedSamples.includes(ts.id)
          ? { ...ts, net_weight: Math.round(finalWeight * 100) / 100 }
          : ts,
      ),
    )

    setBulkWeight(finalWeight.toFixed(2))
    setShowBulkWeightInput(false)

    toast({
      variant: 'success',
      title: 'Weight Updated',
      description: `Applied ${finalWeight.toFixed(2)}g to ${selectedSamples.length} standard${selectedSamples.length > 1 ? 's' : ''}.`,
      duration: 2000,
    })
  }

  // Individual weight handlers
  const handleIndividualWeightEdit = (standardId: string) => {
    const standard = customTeaStandards.find((ts) => ts.id === standardId)
    setTempWeight(standard?.net_weight?.toFixed(2) ?? '1.00')
    setEditingWeightId(standardId)
  }

  const handleIndividualWeightChange = (value: string) => {
    if (!/^\d*\.?\d{0,2}$/.test(value)) return
    setTempWeight(value)
  }

  const handleIndividualWeightApply = (standardId: string) => {
    const weight = parseFloat(tempWeight)
    const finalWeight = isNaN(weight)
      ? 1.0
      : Math.max(0.01, Math.min(9999, weight))

    setCustomTeaStandards((prev) =>
      prev.map((ts) =>
        ts.id === standardId
          ? { ...ts, net_weight: Math.round(finalWeight * 100) / 100 }
          : ts,
      ),
    )

    setEditingWeightId(null)
    setTempWeight('')

    const standard = customTeaStandards.find((ts) => ts.id === standardId)
    toast({
      variant: 'success',
      title: 'Weight Updated',
      description: `${standard?.name}: ${finalWeight.toFixed(2)}g`,
      duration: 2000,
    })
  }

  const handleIndividualWeightCancel = () => {
    setEditingWeightId(null)
    setTempWeight('')
  }

  // Enhanced tea standard selection
  const handleTeaStandardSelect = (standardId: string) => {
    const isSelected = selectedSamples.includes(standardId)

    if (isSelected) {
      setSelectedSamples((prev) => prev.filter((id) => id !== standardId))
      // Cancel editing if this standard was being edited
      if (editingWeightId === standardId) {
        handleIndividualWeightCancel()
      }
    } else {
      setSelectedSamples((prev) => [...prev, standardId])
      // Ensure the standard has a default weight
      setCustomTeaStandards((prev) =>
        prev.map((ts) =>
          ts.id === standardId && ts.net_weight === undefined
            ? { ...ts, net_weight: 1.0 }
            : ts,
        ),
      )
    }
  }

  const handleBulkWeightBlur = () => {
    const weight = parseFloat(bulkWeight)
    const finalWeight = isNaN(weight)
      ? 1.0
      : Math.max(0.01, Math.min(9999, weight))
    setBulkWeight(finalWeight.toFixed(2))
  }

  // Add this new handler
  const handleWeightChange = (standardId: string, newWeight: number) => {
    setCustomTeaStandards((prev) =>
      prev.map((ts) =>
        ts.id === standardId
          ? { ...ts, net_weight: Math.max(0.01, Math.min(9999, newWeight)) }
          : ts,
      ),
    )
  }

  const handleWeightBlur = (standardId: string, value: string) => {
    const val = parseFloat(value)
    const finalWeight = isNaN(val) ? 1.0 : Math.max(0.01, Math.min(9999, val))
    setCustomTeaStandards((prev) =>
      prev.map((ts) =>
        ts.id === standardId
          ? { ...ts, net_weight: Math.round(finalWeight * 100) / 100 }
          : ts,
      ),
    )
  }
  const handleAddMultipleStandards = async (standards: any[]) => {
    try {
      const createdStandards: any[] = []

      for (const standard of standards) {
        try {
          const standardWithBlendBalance = {
            ...standard,
            blend_balance: '',
          }
          const response = await createTeaStandard({ name: standard.name })
          const createdStandard = {
            ...standardWithBlendBalance,
            id: response.data?.id || `custom-${Date.now()}`,
            product_type: 'custom',
            net_weight: Number(standard.weight) || 1, // Ensure it's a number
            blend_balance: '',
            ...response.data,
          }
          createdStandards.push(createdStandard)
        } catch (error) {
          console.error(`Error creating standard ${standard.name}:`, error)
        }
      }

      if (createdStandards.length > 0) {
        setCustomTeaStandards((prev) => [...prev, ...createdStandards])
        setSelectedSamples((prev) => [
          ...prev,
          ...createdStandards.map((std) => std.id),
        ])

        toast({
          variant: 'success',
          title: 'Tea Standards Added',
          description: `${createdStandards.length} tea standard${createdStandards.length !== 1 ? 's' : ''} created and added to your selection.`,
          duration: 3000,
        })
      }

      setShowMultipleStandardsDialog(false)
    } catch (error) {
      console.error('Error creating multiple tea standards:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to create some tea standards.',
        duration: 3000,
      })
    }
  }

  //   const

  // Calculate counts
  const customerCount = customers.length
  const leadCount = leads.length
  const totalCount = customerCount + leadCount

  return {
    // Form state
    selectedClient,
    selectedClientName,
    clientAddress,
    clientCountry,
    clientType,
    selectedTrader,
    selectedsampleType,
    selectedsampleTypeName,
    selectedSamples,
    selectedBlendBalances, // FIXED: Return multiple blend balances
    syncStandardsFromParams,
    // UI state
    clientSelectionOpen,
    searchQuery,
    selectedClientFilter,
    sampleTypeOpen,
    blendBalanceOpen,
    teaStandardsOpen,
    showNewLeadDialog,
    showNewStandardDialog,
    countrySearch,

    // New item forms
    newLeadName,
    newLeadAddress,
    newLeadCountry,
    newLeadEmail,
    newLeadPhone,
    newStandardName,
    newStandardWeight,
    newStandardReference,

    // Data
    filteredClients,
    sampleTypes,
    customTeaStandards,
    countries,
    isLoadingCustomers,
    blendBalanceOptions,
    customerCount,
    leadCount,
    totalCount,

    // Handlers
    handleClientSelect,
    handleSampleTypeSelect,
    handleBlendBalanceSelect,
    handleRemoveTeaStandard,
    handleClientSelectionOpenChange,
    handleClientFilterChange,
    handleAddNewLead,
    handleAddNewStandard,
    submithandle,
    showMultipleStandardsDialog,
    setShowMultipleStandardsDialog,
    handleAddMultipleStandards,
    handleTeaStandardSelect,
    handleWeightChange,
    handleWeightBlur,
    bulkWeight,
    showBulkWeightInput,
    handleBulkWeightChange,

    editingWeightId,
    tempWeight,

    handleBulkWeightApply,
    handleIndividualWeightEdit,
    handleIndividualWeightChange,
    handleIndividualWeightApply,
    handleIndividualWeightCancel,

    setBulkWeight,
    setShowBulkWeightInput,
    handleBulkWeightBlur,

    // Setters
    setClientSelectionOpen,
    setSearchQuery,
    setSampleTypeOpen,
    setTeaStandardsOpen,
    setBlendBalanceOpen,
    setSelectedBlendBalances, // FIXED: Setter for multiple blend balances
    setShowNewLeadDialog,
    setShowNewStandardDialog,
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

    // Utility functions
    getClientInitials,
    getTypeIcon,
    getTypeColor,
    getTypeLabel,
  }
}
