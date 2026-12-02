import { useCallback } from 'react'
import { AxiosRequestConfig } from 'axios'
import useApiClient from './useApiClient'

interface CustomConfig extends AxiosRequestConfig {
  url: string
  errorMessage: string
}

export const useGatepass = () => {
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

  // Create Samples
  const createGatepass = useCallback(
    async (data: any) => {
      console.log(data)
      const config: CustomConfig = {
        url: '/api/gatepass',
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

  // Get Store - Samples
  const getGatepass = useCallback(async () => {
    const config: CustomConfig = {
      url: `/api/gatepass/get`,
      errorMessage: 'Error fetching store samples. Please try again.',
      method: 'get',
    }

    try {
      const response = await apiClient(config)
      console.log(response.data)
      return response.data
    } catch (error) {
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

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
        console.log(response.data)
        return response.data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  const withOnlyOneLotNumber = (responseData: any) => {
    if (!responseData || !responseData.data) return responseData

    const updatedData = responseData.data.map((item: any) => ({
      ...item,
      lot_number: item.lot_number ? item.lot_number.split(',')[0].trim() : '',
    }))

    return {
      ...responseData,
      data: updatedData,
    }
  }

  const geto2es = useCallback(async () => {
    const config: CustomConfig = {
      url: `/api/gatepass/o2esData`,
      errorMessage: 'Error fetching O2ES samples. Please try again.',
      method: 'get',
    }

    try {
      const response = await apiClient(config)
      console.log(response.data)
      const update = withOnlyOneLotNumber(response.data)

      return update
    } catch (error) {
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

  return {
    createGatepass,
    getGatepass,
    geto2es,
    getStoreSamples,
  }
}
