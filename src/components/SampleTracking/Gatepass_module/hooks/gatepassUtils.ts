import type { AxiosRequestConfig } from 'axios'

interface CustomConfig extends AxiosRequestConfig {
  url: string
  errorMessage: string
}

// These are placeholder exports that will be overridden by the actual API calls
// The real implementation uses the apiClient in useGatepass hook
export const createGatepass = async () => {
  throw new Error('Use createGatepass from useGatepass hook instead')
}

export const getGatepass = async () => {
  throw new Error('Use getGatepass from useGatepass hook instead')
}

export const getStoreSamples = async () => {
  throw new Error('Use getStoreSamples from useGatepass hook instead')
}
