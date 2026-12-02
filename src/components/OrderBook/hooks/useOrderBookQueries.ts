import {
  useQuery,
  useQueryClient,
  useInfiniteQuery,
  useMutation,
} from '@tanstack/react-query'
import { useOrderBookApiMethods } from './useOrderBookApiMethods'
import type { Customer } from '@/components/types'

// Query Keys
export const orderBookKeys = {
  all: ['orderBook'] as const,
  shipments: () => [...orderBookKeys.all, 'shipments'] as const,
  shipmentsInfinite: (
    search?: string,
    state?: string,
    type?: string,
    partnerIds?: number[],
  ) =>
    [
      ...orderBookKeys.all,
      'shipments',
      'infinite',
      { search, state, type, partnerIds },
    ] as const,
  finishGood: (id: string | number) =>
    [...orderBookKeys.all, 'finishGood', id] as const,
  materials: (id: string | number) =>
    [...orderBookKeys.all, 'materials', id] as const,
  bottlenecks: (shipmentId: string | number) =>
    [...orderBookKeys.all, 'bottlenecks', shipmentId] as const,
  compliance: (shipmentId: string | number) =>
    [...orderBookKeys.all, 'compliance', shipmentId] as const,
  traderInstruction: (lineId: string | number) =>
    [...orderBookKeys.all, 'traderInstruction', lineId] as const,
}

export function useShipments() {
  const { getShipments } = useOrderBookApiMethods()
  return useQuery({
    queryKey: orderBookKeys.shipments(),
    queryFn: getShipments,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 3,
  })
}

export function useCustomers() {
  const { getCustomers } = useOrderBookApiMethods()
  return useQuery<Customer[]>({
    queryKey: [...orderBookKeys.all, 'customers'],
    queryFn: getCustomers,
    staleTime: 5 * 60 * 1000,
  })
}

// Updated infinite query with state parameter
export function useInfiniteShipments(
  search?: string,
  state?: string,
  type?: string,
  partnerIds?: number[],
) {
  const { getShipmentsWithPagination } = useOrderBookApiMethods()
  // Convert "all" to empty string for the API call
  const apiState = state === 'all' ? '' : state || ''

  const apiType = type === 'all' ? '' : type || ''

  return useInfiniteQuery({
    queryKey: orderBookKeys.shipmentsInfinite(
      search,
      state,
      type,
      partnerIds,
    ),
    queryFn: ({ pageParam = 0 }) =>
      getShipmentsWithPagination({
        offset: pageParam,
        limit: 20,
        search,
        state: apiState,
        type: apiType,
        partnerIds,
      }),
    getNextPageParam: (lastPage, allPages) => {
      // If we got less than the limit, we've reached the end
      if (lastPage.length < 20) return undefined
      // Return the next offset
      return allPages.length * 20
    },
    initialPageParam: 0,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  })
}

// New hooks for on-demand data loading
export function useShipmentBottlenecks(
  shipmentId: string | number | null,
  enabled = false,
) {
  const { getShipmentBottlenecks } = useOrderBookApiMethods()
  return useQuery({
    queryKey: orderBookKeys.bottlenecks(shipmentId!),
    queryFn: () => getShipmentBottlenecks(shipmentId!),
    enabled: !!shipmentId && enabled,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  })
}

export function useShipmentCompliance(
  shipmentId: string | number | null,
  enabled = false,
) {
  const { getShipmentCompliance } = useOrderBookApiMethods()
  return useQuery({
    queryKey: orderBookKeys.compliance(shipmentId!),
    queryFn: () => getShipmentCompliance(shipmentId!),
    enabled: !!shipmentId && enabled,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  })
}

export function useFinishGood(shipmentId: string | number | null) {
  const { getFinishGood } = useOrderBookApiMethods()
  return useQuery({
    queryKey: orderBookKeys.finishGood(shipmentId!),
    queryFn: () => getFinishGood(shipmentId!),
    enabled: !!shipmentId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  })
}

export function useMaterials(productId: string | number | null) {
  const { getMaterials } = useOrderBookApiMethods()
  return useQuery({
    queryKey: orderBookKeys.materials(productId!),
    queryFn: () => getMaterials(productId!),
    enabled: !!productId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  })
}

// New mutation hook for trader instruction
export function useUpdateTraderInstruction() {
  const queryClient = useQueryClient()
  const { updateTraderInstruction } = useOrderBookApiMethods()

  return useMutation({
    mutationFn: (lineId: string | number) => updateTraderInstruction(lineId),
    onSuccess: (data, lineId) => {
      // Invalidate relevant queries to refresh the data
      queryClient.invalidateQueries({ queryKey: orderBookKeys.shipments() })
      queryClient.invalidateQueries({
        queryKey: [...orderBookKeys.all, 'shipments', 'infinite'],
      })

      // Invalidate the specific trader instruction query if you have one
      queryClient.invalidateQueries({
        queryKey: orderBookKeys.traderInstruction(lineId),
      })

      // Also invalidate finish goods to refresh product data
      queryClient.invalidateQueries({
        queryKey: [...orderBookKeys.all, 'finishGood'],
      })
    },
    onError: (error) => {
      console.error('Failed to update trader instruction:', error)
    },
  })
}

export function usePrefetchFinishGood() {
  const queryClient = useQueryClient()
  const { getFinishGood } = useOrderBookApiMethods()
  return (shipmentId: string | number) => {
    queryClient.prefetchQuery({
      queryKey: orderBookKeys.finishGood(shipmentId),
      queryFn: () => getFinishGood(shipmentId),
      staleTime: 5 * 60 * 1000,
    })
  }
}

export function useOrderBookMutations() {
  const queryClient = useQueryClient()
  return {
    invalidateShipments: () => {
      queryClient.invalidateQueries({ queryKey: orderBookKeys.shipments() })
      queryClient.invalidateQueries({
        queryKey: [...orderBookKeys.all, 'shipments', 'infinite'],
      })
    },
    invalidateFinishGood: (shipmentId: string | number) => {
      queryClient.invalidateQueries({
        queryKey: orderBookKeys.finishGood(shipmentId),
      })
    },
    invalidateMaterials: (productId: string | number) => {
      queryClient.invalidateQueries({
        queryKey: orderBookKeys.materials(productId),
      })
    },
    invalidateBottlenecks: (shipmentId: string | number) => {
      queryClient.invalidateQueries({
        queryKey: orderBookKeys.bottlenecks(shipmentId),
      })
    },
    invalidateCompliance: (shipmentId: string | number) => {
      queryClient.invalidateQueries({
        queryKey: orderBookKeys.compliance(shipmentId),
      })
    },
    invalidateTraderInstruction: (lineId: string | number) => {
      queryClient.invalidateQueries({
        queryKey: orderBookKeys.traderInstruction(lineId),
      })
    },
  }
}

export function useExpandedOrderData(expandedOrderId: string | number | null) {
  const finishGoodQuery = useFinishGood(expandedOrderId)
  return {
    data: finishGoodQuery.data,
    isLoading: finishGoodQuery.isLoading,
    error: finishGoodQuery.error,
    isError: finishGoodQuery.isError,
  }
}
