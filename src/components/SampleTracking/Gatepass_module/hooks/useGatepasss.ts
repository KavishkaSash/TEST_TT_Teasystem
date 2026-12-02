'use client'

import { useCallback } from 'react'
import { useGatepass } from '@/hooks/useGatepass'

export const useGatepasss = () => {
  const { createGatepass, getGatepass, getStoreSamples, geto2es } =
    useGatepass()

  const getLeads = useCallback(async () => {
    try {
      const response = await getGatepass()
      return response
    } catch (error) {
      throw new Error('Error fetching samples. Please try again.')
    }
  }, [getGatepass])

  const fetchPreviousGatepasses = useCallback(async () => {
    try {
      const response = await getGatepass()
      return response
    } catch (error) {
      throw new Error('Error fetching gatepasses. Please try again.')
    }
  }, [getGatepass])

  return {
    geto2es,
    createGatepass,
    getGatepass,
    getStoreSamples,
    getLeads,
    fetchPreviousGatepasses,
  }
}
