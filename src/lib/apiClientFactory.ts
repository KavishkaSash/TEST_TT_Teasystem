import axios, { AxiosError, AxiosInstance, CreateAxiosDefaults } from 'axios'

type CreateJsonApiClientOptions = CreateAxiosDefaults & {
  onUnauthorized?: () => void
  verbose?: boolean
}

function shouldLogApiErrors(verbose?: boolean) {
  if (typeof verbose === 'boolean') {
    return verbose
  }

  return process.env.NEXT_PUBLIC_DEBUG_API === '1'
}

export function createJsonApiClient(
  options: CreateJsonApiClientOptions = {},
): AxiosInstance {
  const { onUnauthorized, verbose, headers, ...config } = options
  const logErrors = shouldLogApiErrors(verbose)

  const client = axios.create({
    timeout: 120000,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    ...config,
  })

  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (error.response?.status === 401) {
        onUnauthorized?.()
      }

      if (logErrors || !error.response) {
        console.error('API request failed', {
          status: error.response?.status,
          message: error.message,
          url: error.config?.url,
        })
      }

      return Promise.reject(error)
    },
  )

  return client
}
