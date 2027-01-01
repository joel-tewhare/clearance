import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from './apis/clearance.ts'

export function createQueryClient(): QueryClient {
  /** A refusal can mean the role changed in another tab, so ask who is active. */
  function recheckSession(error: Error) {
    if (error instanceof ApiError && [401, 403].includes(error.status))
      queryClient.invalidateQueries({ queryKey: ['session'] })
  }

  const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError: recheckSession }),
    mutationCache: new MutationCache({ onError: recheckSession }),
    defaultOptions: {
      queries: {
        retry: (failures, error) =>
          !(error instanceof ApiError) && failures < 2,
      },
    },
  })
  return queryClient
}
