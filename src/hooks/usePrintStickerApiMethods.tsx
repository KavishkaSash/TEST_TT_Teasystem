import { useCallback } from 'react'
import { AxiosRequestConfig } from 'axios'
import { useMemo } from 'react'
import axios, {
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosError,
  AxiosResponse,
} from 'axios'

interface CustomConfig extends AxiosRequestConfig {
  url: string
  errorMessage: string
}

interface CustomRequestConfig extends InternalAxiosRequestConfig {
  errorMessage?: string
}

export const useApiClient = (): AxiosInstance => {
  const apiClient = useMemo(() => {
    const client = axios.create({
      headers: {
        'Content-Type': 'application/json',
        // Prevent caching
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      },
      // Add timeout to prevent hanging requests
      timeout: 30000, // 30 seconds
    })

    // Request interceptor to add cache-busting and fresh headers
    client.interceptors.request.use(
      (config: any) => {
        // Add timestamp to prevent caching
        const separator = config.url?.includes('?') ? '&' : '?'
        config.url = `${config.url}${separator}_t=${Date.now()}`

        // Ensure fresh headers on every request
        config.headers = {
          ...config.headers,
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
          'If-None-Match': '',
        }

        return config
      },
      (error) => {
        return Promise.reject(error)
      },
    )

    // Response interceptor with better error handling
    client.interceptors.response.use(
      (response: AxiosResponse) => {
        // Log successful responses for debugging
        console.log(`API Success: ${response.config.url}`, {
          status: response.status,
          dataLength: Array.isArray(response.data)
            ? response.data.length
            : 'not array',
        })
        return response
      },
      (error: AxiosError) => {
        const config = error.config as CustomRequestConfig

        // Enhanced error logging
        console.error(`API Error: ${config?.url}`, {
          status: error.response?.status,
          message: error.message,
          customErrorMessage: config?.errorMessage,
        })

        if (error.response) {
          const status = error.response.status

          if (status === 401) {
            // router.replace('/login');
            console.error('Unauthorized access - redirecting to login')
          } else if (status === 404) {
            console.error('Resource not found')
          } else if (status === 500) {
            console.error('Internal server error')
          } else if (status === 504) {
            console.error('Gateway timeout - server may be slow')
          }
        } else if (error.request) {
          console.error('Network error - no response received')
        } else {
          console.error('Request setup error:', error.message)
        }

        // Log custom error message if available
        if (config?.errorMessage) {
          console.error(config.errorMessage)
        }

        return Promise.reject(error)
      },
    )

    return client
  }, [])

  return apiClient
}

export const usePrintStickersApiMethods = () => {
  const apiClient = useApiClient()

  const setSuitable = (data: any[]) => {
    // Filter out objects where boxNo starts with "B"
    const demoData = data.filter((item) => {
      return !item.boxNo?.startsWith('B')
    })
    console.log(`Filtered data: ${data.length} -> ${demoData.length} records`)
    return demoData
  }

  // Separate transformation function
  const transformBlendData = (data: any[]) => {
    const allAllocations = data.flatMap((blend: any) => {
      return blend.manufacturing_allocations.map((allocation: any) => {
        const rawBoxNumber = allocation.box_number || ''

        // Remove leading zeros from the part before the slash
        const cleanedBoxNumber = rawBoxNumber.replace(
          /^(\d+)\/(\d+)$/,
          (_: any, num: any, rest: any) => {
            const cleaned = `${parseInt(num, 10)}/${rest}`
            return cleaned.padStart(7, '0')
          },
        )

        // Calculate weight based on packing type
        let weight = 0
        if (blend.packing_type === 'strightline') {
          weight = blend.prop_sample_grams || 0
        } else {
          const totalBlendQty = blend.allocated_quantity || 1
          const sampleGrams = blend.prop_sample_grams || 1
          const allocQty = allocation.quantity_kgs || 0
          weight = (allocQty / totalBlendQty) * sampleGrams
        }

        return {
          blend_id: blend.id,
          id: allocation.component_id,
          invoiceNo: allocation.invoice_no || '',
          lotNo: cleanedBoxNumber,
          grade: allocation.grade || '',
          standard: allocation.component_name || allocation.name || '',
          boxNo: cleanedBoxNumber,
          gardenMark: allocation.garden_mark || '',
          storeLocation: allocation.storeLocation,
          weight: Math.round(weight * 100) / 100,
          freeBags: allocation.free_packages || 0,
          blendNo: blend.name || '',
        }
      })
    })

    console.log(
      `Transformed ${data.length} blends into ${allAllocations.length} allocations`,
    )
    return allAllocations
  }

  // Get Blends with enhanced error handling and logging
  const getBlends = useCallback(async () => {
    console.log('Fetching blends...')
    const config: CustomConfig = {
      url: '/api/tea_blends_simple',
      errorMessage: 'Error fetching blends. Please try again.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      const data = response.data
      console.log(
        `Received ${Array.isArray(data) ? data.length : 'non-array'} blend records`,)
      return data
    } catch (error) {
      console.error('getBlends failed:', error)
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

  // Search blends by blend number
  const searchBlendsByNumber = useCallback(async (blendNumber: string) => {
    console.log(`Searching blends by blend_number: ${blendNumber}`)
    const config: CustomConfig = {
      url: `/api/tea_blends_simple?blend_number=${encodeURIComponent(blendNumber)}`,
      errorMessage: 'Error searching blends. Please try again.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      const data = response.data
      console.log(
        `Received ${Array.isArray(data) ? data.length : 'non-array'} blend search results`,
      )
      return data
    } catch (error) {
      console.error('searchBlendsByNumber failed:', error)
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

  // Get Lines with enhanced logging
  const getLines = useCallback(async () => {
    console.log('Fetching lines...')
    const config: CustomConfig = {
      url: '/api/tea/lot/packages',
      errorMessage: 'Error fetching lines. Please try again.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      const data = response.data
      console.log(
        `Received ${Array.isArray(data) ? data.length : 'non-array'} line records before filtering`,
      )
      const filteredData = setSuitable(data)
      return filteredData
    } catch (error) {
      console.error('getLines failed:', error)
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

  // get blend_balance with enhanced logging
  const getBlendBalance = useCallback(async () => {
    console.log('Fetching blend balance...')
    const config: CustomConfig = {
      url: '/api/tea/blend_balance',
      errorMessage: 'Error fetching blend_balances. Please try again.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      const data = response.data
      console.log(
        `Received ${Array.isArray(data) ? data.length : 'non-array'} blend balance records`,
      )
      return data
    } catch (error) {
      console.error('getBlendBalance failed:', error)
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

  // Get Traders with enhanced logging
  const getTraders = useCallback(async () => {
    console.log('Fetching traders...')
    const config: CustomConfig = {
      url: `/api/lable-printing/traders`,
      errorMessage: 'An error occurred while fetching Customers.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      const traders = response?.data?.data
      console.log(
        `Received ${Array.isArray(traders) ? traders.length : 'non-array'} trader records`,
      )
      return traders
    } catch (error) {
      console.error('getTraders failed:', error)
      throw new Error(config.errorMessage)
    }
  }, [apiClient])

  // post straitLine with enhanced logging
  const saveStraightLine = useCallback(
    async (data: any) => {
      console.log('Saving straight line data:', data)
      const config: CustomConfig = {
        url: '/api/sample-requests',
        errorMessage: 'An error occurred while saving samples.',
        method: 'post',
        data: data,
      }
      try {
        const response = await apiClient(config)
        const responseData = response.data
        console.log('Straight line saved successfully:', responseData)
        return responseData
      } catch (error) {
        console.error('saveStraightLine failed:', error)
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  // Get Blend data by id with enhanced logging
  const getBlendById = useCallback(
    async (id: string) => {
      console.log(`Fetching blend by ID: ${id}`)
      const config: CustomConfig = {
        url: `/api/store-samples/blendByBlendNo?blendNo=${id}`,
        errorMessage: 'Error fetching blend data. Please try again.',
        method: 'get',
      }
      try {
        const response = await apiClient(config)
        const data = response.data
        console.log(`Received blend data for ID ${id}:`, {
          blendsCount: Array.isArray(data) ? data.length : 'not array',
          firstBlendAllocations:
            data[0]?.manufacturing_allocations?.length || 0,
        })

        const transformedData = transformBlendData(data)
        return transformedData
      } catch (error) {
        console.error(`getBlendById failed for ID ${id}:`, error)
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  return {
    getBlendById,
    getBlendBalance,
    getTraders,
    getBlends,
    getLines,
    saveStraightLine,
    searchBlendsByNumber,
  }
}
