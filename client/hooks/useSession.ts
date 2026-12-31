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

/**
 * After a change whose outcome is unknown, the session is read again and the
 * page follows what the server says, not what the change hoped for.
 */
function useRereadSession() {
  const queryClient = useQueryClient()
  const replaceSession = useReplaceSession()
  return async () => {
    try {
      const session = await api.getSession()
      await replaceSession(session)
      return session
    } catch {
      await queryClient.invalidateQueries({ queryKey: ['session'] })
      return null
    }
  }
}

export function useTakeRole() {
  const replaceSession = useReplaceSession()
  const rereadSession = useRereadSession()
  const navigate = useNavigate()
  const role = useMutation({
    mutationFn: api.takeRole,
    onSuccess: async (session) => {
      await replaceSession(session)
      if (session.persona) navigate(homeFor[session.persona.role])
    },
    onError: async (error, personaId) => {
      if (api.wasRefused(error)) return
      const session = await rereadSession()
      // The role is active after all, so the unknown outcome is resolved.
      if (session?.persona?.id === personaId) {
        role.reset()
        navigate(homeFor[session.persona.role])
      }
    },
  })
  return role
}

export function useReset() {
  const queryClient = useQueryClient()
  const replaceSession = useReplaceSession()
  const rereadSession = useRereadSession()
  const navigate = useNavigate()
  const leave = async (session: SessionView) => {
    await replaceSession(session)
    navigate('/')
  }
  const reset = useMutation({
    mutationFn: api.resetDemonstration,
    onMutate: () =>
      queryClient.getQueryData<SessionView>(['session'])?.demonstration,
    onSuccess: leave,
    onError: async (error, _input, demonstration) => {
      if (api.wasRefused(error)) return
      // Only a changed demonstration shows that the reset happened. No active
      // role does not: reset needs no role, and a request that never arrived
      // leaves the demonstration as it was.
      const session = await rereadSession()
      if (session && demonstration && session.demonstration !== demonstration) {
        reset.reset()
        await leave(session)
      }
    },
  })
  return reset
}
