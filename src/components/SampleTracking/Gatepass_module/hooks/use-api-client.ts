'use client'

import { useMemo } from 'react'
import axios, { type AxiosResponse, type AxiosError } from 'axios'

interface CustomRequestConfig {
  errorMessage?: string
}

interface CustomConfig {
  url: string
  method: 'get' | 'post' | 'put' | 'delete'
  data?: any
  errorMessage?: string
}

export const useApiClient = (): ((config: CustomConfig) => Promise<any>) => {
  const apiClient = useMemo(() => {
    const client = axios.create({
      headers: {
        'Content-Type': 'application/json',
      },
    })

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
          console.log(config?.errorMessage)
        }
        return Promise.reject(error)
      },
    )

    // Return a function that makes API requests
    return async (config: CustomConfig) => {
      const { url, method, data, errorMessage } = config

      try {
        const response = await client({
          url,
          method,
          data,
        })
        return response.data
      } catch (error) {
        if (errorMessage) {
          console.error(errorMessage)
        }
        throw error
      }
    }
  }, [])

  return apiClient
}
