import { Outlet } from 'react-router'
import type { Role } from '../../models/clearance.ts'
import { useSession, useTakeRole } from '../hooks/useSession.ts'
import { ChangeProblem } from './ui.tsx'

/** Explains a mismatch early. The server is what actually enforces it. */
export default function RequireRole({ needs }: { needs: Role }) {
  const { data: session, error, isPending } = useSession()
  const takeRole = useTakeRole()

  if (isPending) return <p role="status">Checking who you are acting as…</p>
  if (error)
    return (
      <p role="status">
        Who you are acting as could not be read, so this page is not shown.
      </p>
    )
  if (!session) return null
  if (session.persona?.role === needs)
    return <Outlet key={session.persona.id} />

  const needed = session.personas.find((p) => p.role === needs)
  return (
    <section className="record max-w-prose space-y-3">
      <h1>This page belongs to another role</h1>
      <p>
        {session.persona
          ? `${session.persona.name} does not have access to it.`
          : 'Choose who you are acting as first.'}
      </p>
      {takeRole.error && (
        <ChangeProblem
          error={takeRole.error}
          refused="That role could not be taken"
        />
      )}
      {needed && (
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => takeRole.mutate(needed.id)}
        >
          Continue as {needed.name}, {needed.title.toLowerCase()}
        </button>
      )}
    </section>
  )
}
