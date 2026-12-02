'use client'
import React from 'react'
import { useSampleApiMethods } from '@/hooks/useSampleApiMethods'
import SampleTable from './SampleTable'
import { useQuery } from '@tanstack/react-query'

export default function SampleTracking() {
  const { getSamples, getTraders } = useSampleApiMethods()

  // Use React Query for samples
  const {
    data: samplesData,
    isLoading: samplesLoading,
    refetch: refetchSamples,
    isFetching: samplesIsFetching,
  } = useQuery({
    queryKey: ['samples'],
    queryFn: getSamples,
    staleTime: 60 * 1000, // 1 min cache
    refetchOnWindowFocus: false,
  })

  // Use React Query for traders
  const {
    data: tradersData,
    isLoading: tradersLoading,
    refetch: refetchTraders,
  } = useQuery({
    queryKey: ['traders'],
    queryFn: getTraders,
    staleTime: 5 * 60 * 1000, // 5 min cache
    refetchOnWindowFocus: false,
  })

  const samples = Array.isArray(samplesData)
    ? samplesData
    : samplesData?.data || []

  // You can now call refetchSamples or refetchTraders when you want to refresh data

  return (
    <div>
      <SampleTable
        data={samples}
        refreshData={refetchSamples}
        traders={tradersData || []}
        loading={samplesLoading || tradersLoading || samplesIsFetching}
      />
    </div>
  )
}
