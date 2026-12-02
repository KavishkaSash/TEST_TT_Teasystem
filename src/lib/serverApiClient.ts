import 'server-only'

import { createJsonApiClient } from '@/lib/apiClientFactory'

export interface ApiclientConfig {
  url: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  data?: object | string
  headers?: Record<string, string>
  responseType?: any
  params?: object
}

const mainApiInstance = createJsonApiClient({
  baseURL: process.env.SERVER_API_BASE_URL || '',
  headers: {
    ...(process.env.SERVER_API_KEY
      ? {
          Authorization: `Bearer ${process.env.SERVER_API_KEY}`,
        }
      : {}),
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    Pragma: 'no-cache',
    Expires: '0',
  },
})

const dhlApiInstance = createJsonApiClient({
  baseURL: process.env.DHL_API_BASE_URL || 'http://localhost:3002/api/dhl',
})

const fedexApiInstance = createJsonApiClient({
  baseURL:
    process.env.FEDEX_API_BASE_URL ||
    process.env.FEDEX_BASE_URL ||
    'https://apis-sandbox.fedex.com',
  headers: {
    ...(process.env.FEDEX_API_KEY
      ? {
          Authorization: `Bearer ${process.env.FEDEX_API_KEY}`,
        }
      : {}),
  },
})

export const apiClient = (configs: {
  url: string
  method: string | 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  data?: object | string
  headers?: Record<string, string>
  responseType?: any
  params?: object
}) => {
  const validMethods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] as const
  const upperMethod = configs.method.toUpperCase()
  const validMethod = validMethods.includes(upperMethod as any)
    ? (upperMethod as 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH')
    : 'GET'

  return mainApiInstance.request({
    url: configs.url,
    method: validMethod,
    data: configs.data,
    responseType: configs.responseType,
    params: configs.params,
    headers: configs.headers,
  })
}

export const dhlapiClient = (configs: ApiclientConfig) => {
  return dhlApiInstance.request({
    url: configs.url,
    method: configs.method,
    data: configs.data,
    responseType: configs.responseType,
    params: configs.params,
    headers: configs.headers,
  })
}

export const FedexapiClient = (configs: ApiclientConfig) => {
  return fedexApiInstance.request({
    url: configs.url,
    method: configs.method,
    data: configs.data,
    responseType: configs.responseType,
    params: configs.params,
    headers: configs.headers,
  })
}
