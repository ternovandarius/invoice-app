import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './apiError'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 30_000,
      retry: (failureCount, error) =>
        failureCount < 2 && error instanceof ApiError && error.isRetryable,
    },
  },
})