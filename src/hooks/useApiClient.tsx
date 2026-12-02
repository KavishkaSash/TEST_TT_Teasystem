import { useMemo } from 'react'
import type { AxiosInstance } from 'axios'
import { createJsonApiClient } from '@/lib/apiClientFactory'

const useApiClient = (): AxiosInstance => {
  return useMemo(() => createJsonApiClient(), [])
}

export default useApiClient
