import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import type { Role, SessionView } from '../../models/clearance.ts'
import * as api from '../apis/clearance.ts'

export const homeFor: Record<Role, string> = {
  developer: '/build',
  employee: '/cases',
}

export function useSession() {
  return useQuery({ queryKey: ['session'], queryFn: api.getSession })
}

/** Nothing fetched under one persona may stay visible under the next. */
function useReplaceSession() {
  const queryClient = useQueryClient()
  return async (session: SessionView) => {
    await queryClient.cancelQueries()
    queryClient.setQueryData(['session'], session)
    queryClient.removeQueries({
      predicate: (query) => query.queryKey[0] !== 'session',
    })
  }
}

export function useTakeRole() {
  const replaceSession = useReplaceSession()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: api.takeRole,
    onSuccess: async (session) => {
      await replaceSession(session)
      if (session.persona) navigate(homeFor[session.persona.role])
    },
  })
}

export function useReset() {
  const replaceSession = useReplaceSession()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: api.resetDemonstration,
    onSuccess: async (session) => {
      await replaceSession(session)
      navigate('/')
    },
  })
}
