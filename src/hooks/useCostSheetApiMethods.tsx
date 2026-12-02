import { useCallback } from 'react'

import { AxiosRequestConfig } from 'axios'
import useApiClient from './useApiClient'

interface CustomConfig extends AxiosRequestConfig {
  url: string
  errorMessage: string
}

export const useCostSheetApiMethods = (data?: any) => {
  const apiClient = useApiClient()
  //   interface ApiCustomer {
  //     id: number | string
  //     name: string
  //     contact_address_complete: string
  //     country_id: [number, string] | false
  //   }

  //   // Get samples using id
  //   const getSampleById = useCallback(
  //     async (sampleId: number) => {
  //       const config: CustomConfig = {
  //         url: `/api/samples/${sampleId}`,
  //         errorMessage: 'Error fetching sample details. Please try again.',
  //         method: 'get',
  //       }
  //       try {
  //         const response = await apiClient(config)
  //         const data = response.data
  //         return data
  //       } catch (error) {
  //         throw new Error(config.errorMessage)
  //       }
  //     },
  //     [apiClient],
  //   )

  //   // Get Samples
  //   const getSamples = useCallback(async () => {
  //     const config: CustomConfig = {
  //       url: 'api/samples',
  //       errorMessage: 'Error fetching samples. Please try again.',
  //       method: 'get',
  //     }
  //     try {
  //       const response = await apiClient(config)
  //       const data = response.data
  //       return data
  //     } catch (error) {
  //       throw new Error(config.errorMessage)
  //     }
  //   }, [apiClient])

  //   // Create Samples
  //   const createSample = useCallback(
  //     async (data: any) => {
  //       const config: CustomConfig = {
  //         url: '/api/samples',
  //         errorMessage: 'Failed to create sample. Please try again.',
  //         method: 'POST',
  //         data: data,
  //       }

  //       try {
  //         const response = await apiClient(config)
  //         const data = response.data

  //         return data
  //       } catch (error) {
  //         throw new Error(config.errorMessage)
  //       }
  //     },
  //     [apiClient],
  //   )

  //   // Update Sample
  //   const updateSample = useCallback(
  //     async (sampleId: number, data: any) => {
  //       const config: CustomConfig = {
  //         url: `/api/samples/${sampleId}`,
  //         errorMessage: 'Failed to update Sample. Please try again.',
  //         method: 'PUT',
  //         data: data,
  //       }

  //       try {
  //         const response = await apiClient(config)
  //         const data = response.data
  //         return data
  //       } catch (error) {
  //         console.error('Detailed error:', error)
  //         throw new Error(config.errorMessage)
  //       }
  //     },
  //     [apiClient],
  //   )

  //   // Delete Sample
  //   const deleteSample = useCallback(
  //     async (sampleId: number) => {
  //       const config: CustomConfig = {
  //         url: `/api/samples${sampleId}`,
  //         errorMessage: 'Failed to delete samples. Please try again.',
  //         method: 'delete',
  //       }
  //       try {
  //         const response = await apiClient(config)
  //         const data = response.data
  //         return data
  //       } catch (error) {
  //         throw new Error(config.errorMessage)
  //       }
  //     },
  //     [apiClient],
  //   )

  //   //    ------------------------------------------------------------------------------------------------------------Store-sample

  //   // Get Store - Samples
  //   const getStoreSamples = useCallback(async () => {
  //     const config: CustomConfig = {
  //       url: '/api/store-samples',
  //       errorMessage: 'Error fetching store samples. Please try again.',
  //       method: 'get',
  //     }
  //     try {
  //       const response = await apiClient(config)

  //       const data = response.data
  //       console.log(data)
  //       return data
  //     } catch (error) {
  //       throw new Error(config.errorMessage)
  //     }
  //   }, [apiClient])

  //   // Create Store - Samples
  //   const createStoreSample = useCallback(
  //     async (data: any) => {
  //       const config: CustomConfig = {
  //         url: '/api/store-samples',
  //         errorMessage: 'Failed to create sample. Please try again.',
  //         method: 'POST',
  //         data: data,
  //       }
  //       console.log(data)

  //       try {
  //         const response = await apiClient(config)
  //         const data = response.data
  //         console.log(data)
  //         return data
  //       } catch (error) {
  //         throw new Error(config.errorMessage)
  //       }
  //     },
  //     [apiClient],
  //   )

  //   // Update store -  Sample
  //   const updateStoreSample = useCallback(
  //     async (storeSampleId: number, data: any) => {
  //       const config: CustomConfig = {
  //         url: `/api/store-samples/${storeSampleId}`,
  //         errorMessage: 'Failed to update Sample. Please try again.',
  //         method: 'PUT',
  //         data: data,
  //       }
  //       console.log(data)
  //       try {
  //         const response = await apiClient(config)
  //         const data = response.data
  //         return data
  //       } catch (error) {
  //         throw new Error(config.errorMessage)
  //       }
  //     },
  //     [apiClient],
  //   )

  //   // Get Store - samples using id
  //   const getStoreSampleById = useCallback(
  //     async (storeSampleId: number) => {
  //       const config: CustomConfig = {
  //         url: `/api/store-samples/${storeSampleId}`,
  //         errorMessage: 'Error fetching sample details. Please try again.',
  //         method: 'get',
  //       }
  //       try {
  //         const response = await apiClient(config)
  //         const data = response.data
  //         return data
  //       } catch (error) {
  //         throw new Error(config.errorMessage)
  //       }
  //     },
  //     [apiClient],
  //   )
  //   // --------------------------------------------------------------------------------------------------------------------
  //   // Get Custoers
  //   const getCustomers = useCallback(async () => {
  //     const config: CustomConfig = {
  //       url: `/api/samples/customers`,
  //       errorMessage: 'An error occurred while fetching Customers.',
  //       method: 'get',
  //     }
  //     try {
  //       const response = await apiClient(config)

  //       const customers = response?.data.map((item: ApiCustomer) => ({
  //         id: item.id,
  //         name: item.name,
  //         address: item.contact_address_complete,
  //         country: item.country_id ? item.country_id[1] : '',
  //       }))
  //       console.log(customers)
  //       return customers
  //     } catch (error) {
  //       throw new Error(config.errorMessage)
  //     }
  //   }, [apiClient])

  //   // Get Traders
  //   const getTraders = useCallback(async () => {
  //     const config: CustomConfig = {
  //       url: `/api/traders`,
  //       errorMessage: 'An error occurred while fetching Customers.',
  //       method: 'get',
  //     }
  //     try {
  //       const response = await apiClient(config)
  //       console.log(response)
  //       const traders = response?.data.data.map((item: ApiCustomer) => ({
  //         id: item.id,
  //         name: item.name,
  //         address: item.contact_address_complete,
  //         country: item.country_id ? item.country_id[1] : '',
  //       }))
  //       console.log(traders)
  //       return traders
  //     } catch (error) {
  //       throw new Error(config.errorMessage)
  //     }
  //   }, [apiClient])

  //   // Get tea-standard
  //   const getTeaStandards = useCallback(async () => {
  //     const config: CustomConfig = {
  //       url: '/api/tea-standards',
  //       errorMessage: 'Error fetching store samples. Please try again.',
  //       method: 'get',
  //     }
  //     try {
  //       const response = await apiClient(config)
  //       const standerds = response?.data.data.map((item: any) => ({
  //         id: item.id,
  //         name: item.name,
  //         standerd_code: item.default_code,
  //       }))
  //       return standerds
  //     } catch (error) {
  //       throw new Error(config.errorMessage)
  //     }
  //   }, [apiClient])
  //   ------------------------------------------------------------------------------------- Cost Sheet

  const transformCostSheetData = (inputData: any) => {
    const { tableData, headerData } = inputData

    return {
      date:
        headerData.date ||
        tableData.date ||
        new Date().toISOString().split('T')[0],
      description: headerData.description || '',
      product_id: false,
      sale_line_id: false,
      client: tableData.client || headerData.client || '',
      trader: tableData.trader || headerData.trader || '',
      sales_contract_number: headerData.salesContrackNumber || false,
      amount: parseFloat(tableData.amount) || 0,
      currency: headerData.currency || 'LKR',
      credit_period: parseInt(headerData.creditPeriod) || 0,
      exch_rate_buying: parseFloat(headerData.exchRateBuying) || 0,
      exch_rate_freight: parseFloat(headerData.exchRateFreight) || 0,
      second_exch_rate: parseFloat(headerData.secondExchRate) || 0,
      port: headerData.port || '',
      cases_per_fcl: parseFloat(headerData.casesPerFCL) || 0,
      pallet_per_fcl: parseFloat(headerData.palletPerFCL) || 0,
      quantity_per_case: parseFloat(headerData.quantityPerCase) || 0,
      total_quantity_per_fcl: parseFloat(headerData.totalQuantityPerFCL) || 0,
      qty_per_pallet: 0, // Default as not in input
      qty_per_fcl_unpalletised: 0, // Default as not in input
      std: parseFloat(headerData.std) || 0,
      remark: 'Created from transformed data', // Default remark
      is_template: false,
      status: (tableData.status || 'draft').toLowerCase(),
      cost_line_ids: [],
      material_line_ids: [],
      total_cost: 0.0,
      total_other_cost: 0.0,
      final_cost: 0.0,
    }
  }
  // Create Cost Sheet
  const createCostsheet = useCallback(
    async (data: any) => {
      // Transform data to new format
      const transformedData = transformCostSheetData(data)
      console.log(transformedData)
      const config: CustomConfig = {
        url: '/api/cost-sheets',
        errorMessage: 'Failed to create costSheet. Please try again.',
        method: 'POST',
        data: transformedData, // Use transformed data
      }

      try {
        const response = await apiClient(config)
        return response.data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    },
    [apiClient],
  )

  //Get Cost Sheets
  const getCostSheets = useCallback(async () => {
    const config: CustomConfig = {
      url: '/api/cost-sheets',
      errorMessage: 'Error fetching cost sheets. Please try again.',
      method: 'get',
    }
    try {
      const response = await apiClient(config)
      return response.data
    } catch (error) {
      throw new Error(config.errorMessage)
    }
  }
    , [apiClient])

  const getCostSheetById = useCallback(
    async (costSheetId: number) => {
      const config: CustomConfig = {
        url: `/api/cost-sheets/${costSheetId}`,
        errorMessage: 'Error fetching cost sheet details. Please try again.',
        method: 'get',
      }
      try {
        const response = await apiClient(config)
        return response.data
      } catch (error) {
        throw new Error(config.errorMessage)
      }
    }
    , [apiClient])

  const updateCostSheet = useCallback(
    async (data: any) => {
      const config: CustomConfig = {
        url: `/api/cost-sheets/${data.sheet_id}`,
        errorMessage: 'Failed to update cost sheet. Please try again.',
        method: 'PUT',
        data: data,
      }

      try {
        const response = await apiClient(config)
        return response.data
      } catch (error) {
        console.error('Update error:', error)
        throw new Error(config.errorMessage)
      }
    }
    , [apiClient],
  )

  return {
    // getSampleById,
    // getSamples,
    // createSample,
    // updateSample,
    // deleteSample,
    // getCustomers,
    // getStoreSamples,
    // createStoreSample,
    // updateStoreSample,
    // getStoreSampleById,
    // getTraders,
    // getTeaStandards,
    createCostsheet,
    getCostSheets,
    getCostSheetById,
    updateCostSheet
  }
}
