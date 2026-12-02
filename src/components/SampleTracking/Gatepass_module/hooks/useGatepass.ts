'use client'

import { useCallback } from 'react'
import useApiClient from '@/hooks/useApiClient'

interface GatepassPayload {
  quantity: string
  line_number: string
  blend_no?: string
  box_no?: string
  garden_mark?: string
  additional_note?: string
}

export const useGatepass = () => {
  const apiClient = useApiClient()

  // Create single or bulk gatepasses
  const createGatepass = useCallback(
    async (payload: GatepassPayload | GatepassPayload[]) => {
      const config = {
        url: '/api/gatepass/create',
        method: 'post' as const,
        data: payload,
        errorMessage: 'Error creating gatepass. Please try again.',
      }

      try {
        const response = await apiClient(config)
        return response
      } catch (error) {
        console.error('Create gatepass error:', error)
        throw error
      }
    },
    [apiClient],
  )

  // Get gatepasses (grouped by batch)
  const getGatepass = useCallback(
    async (filters?: Record<string, string>) => {
      const queryParams = filters
        ? '?' + new URLSearchParams(filters).toString()
        : ''

      const config = {
        url: `/api/gatepass/get${queryParams}`,
        method: 'get' as const,
        errorMessage: 'Error fetching gatepasses. Please try again.',
      }

      try {
        const response = await apiClient(config)
        return response
      } catch (error) {
        console.error('Get gatepass error:', error)
        throw error
      }
    },
    [apiClient],
  )

  // Get store samples (your existing function)
  const getStoreSamples = useCallback(
    async (location: string) => {
      const config = {
        url: `/api/samples/${location}`,
        method: 'get' as const,
        errorMessage: 'Error fetching store samples. Please try again.',
      }

      try {
        const response = await apiClient(config)
        return response
      } catch (error) {
        console.error('Get store samples error:', error)
        throw error
      }
    },
    [apiClient],
  )

  return {
    createGatepass,
    getGatepass,
    getStoreSamples,
  }
}
