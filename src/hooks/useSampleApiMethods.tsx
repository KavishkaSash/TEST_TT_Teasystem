import { useCallback } from 'react'
import { AxiosRequestConfig } from 'axios'
import useApiClient from './useApiClient'

interface CustomConfig extends AxiosRequestConfig {
  url: string
  errorMessage: string
}

export const useSampleApiMethods = () => {
  interface ApiCustomer {
    country: any
    email: any
    county_name: any
    country_name: any
    customer_address: any
    id: number | string
    name: string
    contact_address_complete: string
    zip: number
    country_id: [number, string] | false
  }
  const apiClient = useApiClient()

  // Get samples using id
  const getSampleById = useCallback(
    async (sampleId: number) => {
      const config: CustomConfig = {
        url: `/api/samples/${sampleId}`,
        errorMessage: 'Error fetching sample details. Please try again.',
        method: 'get',
      }
      try {
        const response = await apiClient(config)
        const data = response.data
        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  // Get Samples
  const getLeads = useCallback(async () => {
    const config: CustomConfig = {
      url: '/api/samples/leads',
      errorMessage: 'Error fetching samples. Please try again.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      const data = response.data
      return data
    } catch (error) {
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

  const getSamples = useCallback(async () => {
    const config: CustomConfig = {
      url: '/api/samples',
      errorMessage: 'Error fetching samples. Please try again.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      const data = response.data
      return data
    } catch (error) {
      throw new Error(config.errorMessage)
    }
  }, [apiClient])
  const getCourierServices = useCallback(async () => {
    const config: CustomConfig = {
      url: '/api/samples/courier',
      errorMessage: 'Error fetching Courires. Please try again.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      const data = response.data
      return data
    } catch (error) {
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

  // Create Samples
  const createSample = useCallback(
    async (data: any) => {
      const config: CustomConfig = {
        url: '/api/samples',
        errorMessage: 'Failed to create sample. Please try again.',
        method: 'POST',
        data: data,
      }

      try {
        const response = await apiClient(config)
        const data = response.data

        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  //Create Sample Line
  const createSampleLine = useCallback(
    async (data: any) => {
      const config: CustomConfig = {
        url: '/api/samples/line',
        errorMessage: 'Failed to create sample. Please try again.',
        method: 'POST',
        data: data,
      }

      try {
        const response = await apiClient(config)
        const data = response.data

        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  // Update Sample
  const updateSample = useCallback(
    async (sampleId: number, data: any) => {
      console.log('i find it 01')
      console.log(sampleId, '   :  ', data)
      const config: CustomConfig = {
        url: `/api/samples/${sampleId}`,
        errorMessage: 'Failed to update Sample. Please try again.',
        method: 'PUT',
        data: data,
      }

      try {
        const response = await apiClient(config)
        const data = response.data
        return data
      } catch (error) {
        console.error('Detailed error:', error)
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  // Delete Sample
  const deleteSample = useCallback(
    async (sampleId: number) => {
      const config: CustomConfig = {
        url: `/api/samples/${sampleId}`,
        errorMessage: 'Failed to delete samples. Please try again.',
        method: 'delete',
      }
      try {
        const response = await apiClient(config)
        const data = response.data
        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  //    ------------------------------------------------------------------------------------------------------------Store-sample

  // Get Store - Samples
  const getStoreSamples = useCallback(
    async (location: string) => {
      const config: CustomConfig = {
        url: `/api/store-samples?location=${location}`,
        errorMessage: 'Error fetching store samples. Please try again.',
        method: 'get',
      }

      try {
        const response = await apiClient(config)
        return response.data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  // Create Store - Samples
  const createStoreSample = useCallback(
    async (data: any) => {
      const config: CustomConfig = {
        url: '/api/store-samples',
        errorMessage: 'Failed to create sample. Please try again.',
        method: 'POST',
        data: data,
      }
      console.log(data)

      try {
        const response = await apiClient(config)
        const data = response.data
        console.log(data)
        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  // Update store -  Sample
  const updateStoreSample = useCallback(
    async (storeSampleId: number, data: any) => {
      const config: CustomConfig = {
        url: `/api/store-samples/${storeSampleId}`,
        errorMessage: 'Failed to update Sample. Please try again.',
        method: 'PUT',
        data: data,
      }
      console.log(data)
      try {
        const response = await apiClient(config)
        const data = response.data
        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  // Get Store - samples using id
  const getStoreSampleById = useCallback(
    async (storeSampleId: number) => {
      const config: CustomConfig = {
        url: `/api/store-samples/${storeSampleId}`,
        errorMessage: 'Error fetching sample details. Please try again.',
        method: 'get',
      }
      try {
        const response = await apiClient(config)
        const data = response.data
        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  //Get Blend Samp
  // Get Blend Samples
  const getBlendSamples = useCallback(async () => {
    const config: CustomConfig = {
      url: '/api/store-samples/blend-samples',
      errorMessage: 'Error fetching blend samples. Please try again.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      const data = response.data
      return data
    } catch (error) {
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

  //create Blend Sample
  // Create Store - Samples
  const createBlendStoreSample = useCallback(
    async (data: any) => {
      const config: CustomConfig = {
        url: '/api/store-samples/create-blend-sample',
        errorMessage: 'Failed to create sample. Please try again.',
        method: 'POST',
        data: data,
      }
      console.log(data)

      try {
        const response = await apiClient(config)
        const data = response.data
        console.log(data)
        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  //get Blend Sample by Blend No
  const getBlendSampleByNo = useCallback(
    async (blendNo: string) => {
      const config: CustomConfig = {
        url: `/api/store-samples/blendSamplesByNo/${blendNo}`,
        errorMessage: 'Error fetching blend sample details. Please try again.',
        method: 'get',
      }
      try {
        const response = await apiClient(config)
        const data = response.data
        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  //update Blend Sample By Id
  const updateBlendSampleById = useCallback(
    async (blendNo: string, data: any) => {
      console.log('i find it ')
      console.log(blendNo, ' : ', data)
      const config: CustomConfig = {
        url: `/api/store-samples/blendSampleUpdateByID/${blendNo}`,
        errorMessage: 'Error fetching blend sample details. Please try again.',
        method: 'put',
        data: data,
      }
      try {
        const response = await apiClient(config)
        const data = response.data
        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  // --------------------------------------------------------------------------------------------------------------------
  // Get Custoers
  const getCustomers = useCallback(
    async (searchTerm = '') => {
      const config: CustomConfig = {
        url: `/api/samples/customers${searchTerm ? `?name=${encodeURIComponent(searchTerm)}` : ''}`,
        errorMessage: 'An error occurred while fetching Customers.',
        method: 'get',
      }
      try {
        const response = await apiClient(config)
        const customers = response?.data.data.map((item: ApiCustomer) => ({
          id: item.id,
          name: item.name,
          address: item.customer_address,
          country: item.county_name ? item.county_name : item.country,
          zip: item.zip ? item.zip : '',
        }))
        console.log(customers)
        return customers
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  // Get Traders
  const getTraders = useCallback(async () => {
    const config: CustomConfig = {
      url: `/api/samples/traders`,
      errorMessage: 'An error occurred while fetching Customers.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      console.log(response)
      const traders = response?.data.data.map((item: ApiCustomer) => ({
        id: item.id,
        name: item.name,
        email: item.email,
        address: item.contact_address_complete,
        country: item.country_id ? item.country_id[1] : '',
      }))
      console.log(traders)
      return traders
    } catch (error) {
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

  //Get Sample Types
  const getSampleTypes = useCallback(async () => {
    const config: CustomConfig = {
      url: '/api/samples/sample-types',
      errorMessage: 'Error fetching sample types. Please try again.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      const sampleTypes = response?.data.data.map((item: any) => ({
        key: item.key,
        label: item.label,
      }))
      return sampleTypes
    } catch (error) {
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

  const getTeaStandards = useCallback(
    async (searchQuery?: string): Promise<any[]> => {
      try {
        const params = new URLSearchParams()
        if (searchQuery && searchQuery.trim()) {
          params.append('search', searchQuery.trim())
        }

        const url = `/api/samples/tea-standards${params.toString() ? `?${params.toString()}` : ''}`

        const config: CustomConfig = {
          url: url,
          errorMessage: 'Error fetching tea standards. Please try again.',
          method: 'get',
        }

        console.log(` KavishkaSashmitha: Fetching standards from:`, url)
        const response = await apiClient(config)

        // Extract data from the response
        const dataArray = response?.data?.data || []

        return dataArray
      } catch (error) {
        console.error(` KavishkaSashmitha: getTeaStandards error:`, error)
        return []
      }
    },
    [apiClient],
  )

  const getTeaLots = useCallback(
    async (searchQuery?: string) => {
      try {
        const params = new URLSearchParams()
        if (searchQuery && searchQuery.trim()) {
          params.append('search', searchQuery.trim())
        }

        const url = `/api/samples/tea-lots${params.toString() ? `?${params.toString()}` : ''}`

        const config: CustomConfig = {
          url: url,
          errorMessage: 'Error fetching tea lots. Please try again.',
          method: 'get',
        }

        const response = await apiClient(config)
        const dataArray = response?.data?.data || []

        console.log('[Hook] Lots received:', dataArray.length, 'items')
        return dataArray
      } catch (error) {
        console.error('[Hook] getTeaLots error:', error)
        return []
      }
    },
    [apiClient],
  )

  const getBlendBalance = useCallback(async () => {
    const config: CustomConfig = {
      url: '/api/samples/blend-balance',
      errorMessage: 'Error fetching blend balance. Please try again.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      const blendBalance = response?.data.map((item: any) => ({
        id: item.lot_id,
        name: item.lot_name,
        standard: item.standard,
        product_id: item.product_id,
      }))
      return blendBalance
    } catch (error) {
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

  // const getCourierServices = useCallback(async () => {
  //   const config: CustomConfig = {
  //     url: '/api/samples/courier-services',
  //     errorMessage: 'Error fetching courier services. Please try again.',
  //     method: 'get',
  //   }
  //   try {
  //     const response = await apiClient(config)

  //     return response.data
  //   } catch (error) {
  //     throw new Error(config.errorMessage)
  //   }
  // }, [apiClient])

  const getTeaRegulars = useCallback(
    async (searchQuery?: string) => {
      try {
        const params = new URLSearchParams()
        if (searchQuery && searchQuery.trim()) {
          params.append('search', searchQuery.trim())
        }

        const url = `/api/samples/tea-standards${params.toString() ? `?${params.toString()}` : ''}`

        const config: CustomConfig = {
          url: url,
          errorMessage:
            'Error fetching regular tea products. Please try again.',
          method: 'get',
        }

        const response = await apiClient(config)
        const dataArray = response?.data?.data || []

        console.log('[Hook] Regulars received:', dataArray.length, 'items')
        return dataArray
      } catch (error) {
        console.error('[Hook] getTeaRegulars error:', error)
        return []
      }
    },
    [apiClient],
  )

  //Create Tea-Standard
  const createTeaStandard = useCallback(
    async (data: any) => {
      const config: CustomConfig = {
        url: '/api/samples/tea-standards',
        errorMessage: 'Failed to create tea standard. Please try again.',
        method: 'POST',
        data: data,
      }

      try {
        const response = await apiClient(config)
        const createdStandard = response.data
        return createdStandard
      } catch (error) {
        console.error('Error creating tea standard:', error)
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  //Get Countries
  const getCountries = useCallback(async () => {
    const config: CustomConfig = {
      url: '/api/samples/countries',
      errorMessage: 'Error fetching countries. Please try again.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      const countries = response?.data.data.map((item: any) => ({
        id: item.id,
        name: item.name,
      }))
      return countries
    } catch (error) {
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

  const createNewClient = useCallback(
    async (data: any) => {
      const config: CustomConfig = {
        url: '/api/samples/create-client',
        errorMessage: 'Failed to create client. Please try again.',
        method: 'POST',
        data: data,
      }
      try {
        const response = await apiClient(config)
        const createdClient = response.data
        return createdClient
      } catch (error) {
        console.error('Error creating client:', error)
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  const login = useCallback(
    async (data: any) => {
      const config: CustomConfig = {
        url: '/api/auth/login',
        errorMessage: 'Failed to create client. Please try again.',
        method: 'POST',
        data: data,
      }
      try {
        const response = await apiClient(config)
        const createdClient = response.data
        return createdClient
      } catch (error) {
        console.error('Error creating client:', error)
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )
  const verifyOtp = useCallback(
    async (data: any) => {
      const config: CustomConfig = {
        url: '/api/auth/login',
        errorMessage: 'Failed to create client. Please try again.',
        method: 'POST',
        data: data,
      }
      try {
        const response = await apiClient(config)
        const createdClient = response.data
        return createdClient
      } catch (error) {
        console.error('Error creating client:', error)
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  const resendOtp = useCallback(
    async (data: any) => {
      const config: CustomConfig = {
        url: '/api/auth/login',
        errorMessage: 'Failed to create client. Please try again.',
        method: 'POST',
        data: data,
      }
      try {
        const response = await apiClient(config)
        const createdClient = response.data
        return createdClient
      } catch (error) {
        console.error('Error creating client:', error)
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )
  function simplifyBlendData(data: any) {
    return {
      id: data.id,
      customer: data.summary.customer,
      standard: data.summary.standard,
      blendNo: data.summary.blendNo,
      boxNo: data.summary.boxNo,
      salesQuotationNo: data.summary.salesQuotationNo,
      storeLocation: data.summary.storeLocation,
    }
  }

  const getBlendsById = useCallback(
    async (type_id: any) => {
      const config: CustomConfig = {
        url: `/api/sticker_sample_req/blend?type_id=${type_id}`,
        errorMessage: 'Error fetching blend sample details. Please try again.',
        method: 'get',
      }
      try {
        const response = await apiClient(config)
        const data = response.data

        const simplified = simplifyBlendData(data)
        console.log('Simplified Blend => ', simplified)

        return simplified
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  const getLineById = useCallback(
    async (type_id: any) => {
      console.log(type_id)
      const config: CustomConfig = {
        url: `/api/sticker_sample_req/straightLine?type_id=${type_id}`,
        errorMessage: 'Error fetching Line details. Please try again.',
        method: 'get',
      }
      try {
        const response = await apiClient(config)
        const data = response.data
        console.log('successfully pass ', data)
        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )
  const getBlendLineById = useCallback(
    async (type_id: any) => {
      console.log(type_id)
      const config: CustomConfig = {
        url: `/api/sticker_sample_req/blend_straightLine?type_id=${type_id}`,
        errorMessage: 'Error fetching Line details. Please try again.',
        method: 'get',
      }
      try {
        const response = await apiClient(config)
        const data = response.data
        console.log('successfully pass ', data)
        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  const getBlendBalanceById = useCallback(
    async (type_id: any) => {
      console.log(type_id)
      const config: CustomConfig = {
        url: `/api/sticker_sample_req/blendBalance?type_id=${type_id}`,
        errorMessage: 'Error fetching Line details. Please try again.',
        method: 'get',
      }
      try {
        const response = await apiClient(config)
        const data = response.data
        console.log('successfully pass ', data)
        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  const getStandardById = useCallback(
    async (type_id: any) => {
      console.log('come in the route caller', type_id)
      const config: CustomConfig = {
        url: `/api/sticker_sample_req/standard?type_id=${type_id}`,
        errorMessage:
          'Error fetching standards sample details. Please try again.',
        method: 'get',
      }
      try {
        const response = await apiClient(config)
        const data = response.data
        console.log('data awa')
        console.log(data.data)
        return data.data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )
  const cancelSampleRequest = useCallback(
    async (sampleId: number) => {
      const config: CustomConfig = {
        url: `/api/samples/sample-request`,
        errorMessage: 'Failed to Cancel Sample. Please try again.',
        method: 'POST',
        data: { id: sampleId },
      }

      try {
        const response = await apiClient(config)
        const data = response.data
        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  //Create Cancel
  const createCancel = useCallback(
    async (data: any) => {
      const config: CustomConfig = {
        url: '/api/sample_req_cancel',
        errorMessage: 'Failed to update sample. Please try again.',
        method: 'POST',
        data: data,
      }

      try {
        const response = await apiClient(config)
        const createdStandard = response.data
        return createdStandard
      } catch (error) {
        console.error('Error creating tea standard:', error)
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )
  const getBlends = useCallback(async () => {
    const config: CustomConfig = {
      url: '/api/samples/getBlends',
      errorMessage: 'Error fetching blend balance. Please try again.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      const data = response.data
      return data
    } catch (error) {
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

  const updateBulkSampleLines = useCallback(
    async (data: any, id: number) => {
      const config: CustomConfig = {
        url: `/api/samples/update-status/${id}`,
        errorMessage: 'Failed to update Bulk. Please try again.',
        method: 'PUT',
        data: data,
      }

      try {
        const response = await apiClient(config)
        const data = response.data
        return data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    }
    , [apiClient],
  )

  return {
    getBlends,
    getSampleById,
    getSamples,
    createSample,
    updateSample,
    deleteSample,
    getCustomers,
    getStoreSamples,
    createStoreSample,
    updateStoreSample,
    getStoreSampleById,
    getTraders,
    getTeaStandards,
    getBlendSamples,
    createBlendStoreSample,
    getBlendSampleByNo,
    updateBlendSampleById,
    getSampleTypes,
    getCountries,
    createNewClient,
    createSampleLine,
    createTeaStandard,
    login,
    verifyOtp,
    resendOtp,
    getLeads,
    getBlendBalance,
    getTeaLots,
    getTeaRegulars,
    getCourierServices,
    cancelSampleRequest,
    getBlendsById,
    getLineById,
    getBlendLineById,
    getBlendBalanceById,
    getStandardById,
    createCancel,
    updateBulkSampleLines,
  }
}
