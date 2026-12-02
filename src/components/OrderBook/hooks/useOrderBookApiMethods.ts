// apiClient.ts
import {
  type Shipment,
  type FinishGood,
  type ManufacturingData,
  type Bottleneck,
  type Compliance,
  OrderBookApiError,
} from '../types'
import type { Customer } from '@/components/types'
import {
  fallbackShipments,
  fallbackFinishGoods,
  fallbackManufacturingData,
} from './useFallbackData'

const API_BASE_URL = '/api' // Points to your backend server

interface PaginationParams {
  offset?: number
  limit?: number
  search?: string
  state?: string
  type?: string
  partnerIds?: number[]
}

interface ManufacturingResponse {
  success: boolean
  message?: string
  // Add other response fields as needed
}

interface TraderInstructionResponse {
  success: boolean
  data: {
    line_id: number
    trader_instructions_rcd: boolean
    previous_status?: boolean
    line_name: string
    product_name: string | null
    shipment_name: string | null
    updated_by?: string
    updated_at?: string
    last_updated?: string
  }
  message: string
  changed?: boolean
}

class ApiClient {
  private baseURL: string

  constructor(baseURL: string) {
    this.baseURL = baseURL
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit,
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      })

      if (!response.ok) {
        throw new OrderBookApiError(
          `API request failed: ${response.statusText}`,
          response.status,
          endpoint,
        )
      }

      return await response.json()
    } catch (error) {
      if (error instanceof OrderBookApiError) {
        throw error
      }
      throw new OrderBookApiError(
        `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        undefined,
        endpoint,
      )
    }
  }

  async getShipments(): Promise<Shipment[]> {
    return this.request<Shipment[]>('/pre_shipments')
  }

  async getCustomers(): Promise<Customer[]> {
    return this.request<Customer[]>('/customers')
  }

  async getShipmentsWithPagination(
    params: PaginationParams,
  ): Promise<Shipment[]> {
    const searchParams = new URLSearchParams()
    if (params.offset !== undefined)
      searchParams.append('offset', params.offset.toString())
    if (params.limit !== undefined)
      searchParams.append('limit', params.limit.toString())
    if (params.search) searchParams.append('search', params.search)
    // FIX: Add state parameter to URL search params
    if (params.state) searchParams.append('state', params.state)

    if (params.type) searchParams.append('type', params.type)
    if (params.partnerIds?.length) {
      searchParams.append('partner_id', params.partnerIds.join(','))
    }

    const endpoint = `/pre_shipments?${searchParams.toString()}`
    return this.request<Shipment[]>(endpoint)
  }

  async getShipmentBottlenecks(
    shipmentId: string | number,
  ): Promise<Bottleneck[]> {
    return this.request<Bottleneck[]>(`/shipments/${shipmentId}/bottlenecks`)
  }

  async getShipmentCompliance(
    shipmentId: string | number,
  ): Promise<Compliance[]> {
    return this.request<Compliance[]>(`/shipments/${shipmentId}/compliance`)
  }

  async getFinishGood(shipmentId: string | number): Promise<FinishGood> {
    return this.request<FinishGood>(`/pre_shipments/${shipmentId}/lines`)
  }

  async getMaterials(productId: string | number): Promise<ManufacturingData> {
    return this.request<ManufacturingData>(
      `/pre_shipments_lines/${productId}/manufacturing`,
    )
  }

  async updateTraderInstruction(
    lineId: string | number,
  ): Promise<TraderInstructionResponse> {
    return this.request<TraderInstructionResponse>(
      `/pre_shipments_lines/${lineId}/rcd_trader`,
      {
        method: 'POST',
      },
    )
  }

  async createBottleneck(data: any) {
    return this.request('/bottlenecks', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async resolveBottleneck(bottleneckId: string | number, data: any = {}) {
    return this.request(`/bottlenecks/${bottleneckId}/resolve`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async createComplianceAssignment(data: any) {
    return this.request('/compliance/assignments', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateComplianceAssignment(assignmentId: string | number, data: any) {
    return this.request(`/compliance/assignments/${assignmentId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }
}

const apiClient = new ApiClient(API_BASE_URL)

export function useOrderBookApiMethods() {
  return {
    getShipments: async (): Promise<Shipment[]> => {
      try {
        return await apiClient.getShipments()
      } catch (error) {
        console.warn('API request failed, using fallback data:', error)
        return fallbackShipments
      }
    },
    getCustomers: async (): Promise<Customer[]> => apiClient.getCustomers(),
    getShipmentsWithPagination: async (
      params: PaginationParams,
    ): Promise<Shipment[]> => {
      try {
        return await apiClient.getShipmentsWithPagination(params)
      } catch (error) {
        if (params.partnerIds?.length) {
          throw error
        }

        console.warn('API request failed, using fallback data:', error)
        let filteredData = [...fallbackShipments]

        // Apply search filter
        if (params.search) {
          const searchLower = params.search.toLowerCase()
          filteredData = filteredData.filter(
            (shipment) =>
              shipment.shipmentNo.toLowerCase().includes(searchLower) ||
              shipment.customer.toLowerCase().includes(searchLower) ||
              shipment.trader.toLowerCase().includes(searchLower) ||
              shipment.country.toLowerCase().includes(searchLower),
          )
        }

        // FIX: Apply state filter to fallback data
        if (params.state && params.state !== '') {
          filteredData = filteredData.filter(
            (shipment) =>
              shipment.state?.toLowerCase() === params.state?.toLowerCase(),
          )
        }

        if (params.partnerIds?.length) {
          filteredData = filteredData.filter(
            (shipment) =>
              shipment.customerId !== undefined &&
              params.partnerIds?.includes(shipment.customerId),
          )
        }

        // Apply pagination
        const offset = params.offset || 0
        const limit = params.limit || 20
        return filteredData.slice(offset, offset + limit)
      }
    },
    getShipmentBottlenecks: async (
      shipmentId: string | number,
    ): Promise<Bottleneck[]> => {
      try {
        return await apiClient.getShipmentBottlenecks(shipmentId)
      } catch (error) {
        console.warn('API request failed, using fallback data:', error)
        const fallbackShipment = fallbackShipments.find(
          (s) => s.id.toString() === shipmentId.toString(),
        )
        return fallbackShipment?.bottleNeck || []
      }
    },
    getShipmentCompliance: async (
      shipmentId: string | number,
    ): Promise<Compliance[]> => {
      try {
        return await apiClient.getShipmentCompliance(shipmentId)
      } catch (error) {
        console.warn('API request failed, using fallback data:', error)
        const fallbackShipment = fallbackShipments.find(
          (s) => s.id.toString() === shipmentId.toString(),
        )
        return fallbackShipment?.compliances || []
      }
    },
    getFinishGood: async (shipmentId: string | number): Promise<FinishGood> => {
      try {
        return await apiClient.getFinishGood(shipmentId)
      } catch (error) {
        console.warn('API request failed, using fallback data:', error)
        const fallbackData = fallbackFinishGoods[shipmentId.toString()]
        if (fallbackData) {
          return fallbackData
        }
        throw new OrderBookApiError(
          `No fallback data available for shipment ${shipmentId}`,
        )
      }
    },
    getMaterials: async (
      productId: string | number,
    ): Promise<ManufacturingData> => {
      try {
        return await apiClient.getMaterials(productId)
      } catch (error) {
        console.warn('API request failed, using fallback data:', error)
        const fallbackData = fallbackManufacturingData[productId.toString()]
        if (fallbackData) {
          return fallbackData
        }
        throw new OrderBookApiError(
          `No fallback data available for product ${productId}`,
        )
      }
    },
    updateTraderInstruction: async (
      lineId: string | number,
    ): Promise<ManufacturingResponse> => {
      try {
        return await apiClient.updateTraderInstruction(lineId)
      } catch (error) {
        console.error('Failed to update trader instruction:', error)
        throw error
      }
    },
    createBottleneck: async (data: any) => {
      try {
        return await apiClient.createBottleneck(data)
      } catch (error) {
        console.error('Failed to create bottleneck:', error)
        throw error
      }
    },
    resolveBottleneck: async (
      bottleneckId: string | number,
      data: any = {},
    ) => {
      try {
        return await apiClient.resolveBottleneck(bottleneckId, data)
      } catch (error) {
        console.error('Failed to resolve bottleneck:', error)
        throw error
      }
    },
    createComplianceAssignment: async (data: any) => {
      try {
        return await apiClient.createComplianceAssignment(data)
      } catch (error) {
        console.error('Failed to create compliance assignment:', error)
        throw error
      }
    },
    updateComplianceAssignment: async (
      assignmentId: string | number,
      data: any,
    ) => {
      try {
        return await apiClient.updateComplianceAssignment(assignmentId, data)
      } catch (error) {
        console.error('Failed to update compliance assignment:', error)
        throw error
      }
    },
  }
}
