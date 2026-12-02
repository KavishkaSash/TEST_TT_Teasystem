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

const useApiClient = (): AxiosInstance => {
  const apiClient = useMemo(() => {
    const client = axios.create({
      headers: {
        'Content-Type': 'application/json',
        // caching Machenism
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      },
    })

    // Request interceptor to add timestamp for cache-busting
    client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        // Add timestamp to prevent caching
        if (config.url) {
          const separator = config.url.includes('?') ? '&' : '?'
          config.url += `${separator}_t=${Date.now()}`
        }
        return config
      },
      (error) => Promise.reject(error),
    )

    // Response interceptor
    client.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error: AxiosError) => {
        const config = error.config as CustomRequestConfig

        if (error.response) {
          const status = error.response.status
          if (status === 401) {
            // router.replace('/login');
          }
        } else {
          console.log(config.errorMessage)
        }
        return Promise.reject(error)
      },
    )

    return client
  }, [])

  return apiClient
}

export default useApiClient

export const useHook = () => {
  const apiClient = useApiClient()

  // Get Blend data by id
  const getSupplyData = useCallback(
    async (id: string) => {
      const config: CustomConfig = {
        url: `/api/supplier_analysis?id=${id}`,
        errorMessage: 'Error fetching data. Please try again.',
        method: 'get',
      }
      try {
        const response = await apiClient(config)
        const data = response.data
        console.log(data.data)
        // Use the separate transformation function
        return data.data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  const getQty = useCallback(
    async (id: string) => {
      const config: CustomConfig = {
        url: `/api/supplier_analysis?id=${id}`,
        errorMessage: 'Error fetching data. Please try again.',
        method: 'get',
      }
      try {
        const response = await apiClient(config)
        const data = response.data
        console.log(data.material_on_hand_qty)
        // Use the separate transformation function
        return data.material_on_hand_qty
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  const getmMaterialData = useCallback(
    async (id: string) => {
      const config: CustomConfig = {
        url: `/api/supplier_analysis/material?id=${id}`,
        errorMessage: 'Error fetching data. Please try again.',
        method: 'get',
      }
      try {
        const response = await apiClient(config)
        const data = response.data
        console.log(data?.data)
        // Use the separate transformation function
        return data?.data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  return {
    getSupplyData,
    getmMaterialData,
    getQty,
  }
}
