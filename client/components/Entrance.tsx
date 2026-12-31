import type { Role } from '../../models/clearance.ts'
import { useSession, useTakeRole } from '../hooks/useSession.ts'
import { ChangeProblem } from './ui.tsx'

const entrances: {
  role: Role
  title: string
  detail: string
  action: string
}[] = [
  {
    role: 'developer',
    title: 'Build an Agent',
    detail:
      'Take on the role of Priya Raman, a solution developer. Configure an agent using company resources, test its performance and release it for employees to use.',
    action: 'Open workbench',
  },
  {
    role: 'employee',
    title: 'Use an Agent',
    detail:
      'Take on the role of Tomás Reid, a rights researcher. Use a company agent to investigate sample enquiries, review its findings and approve internal work.',
    action: 'Open case files',
  },
]

export default function Entrance() {
  const { data: session, isPending } = useSession()
  const takeRole = useTakeRole()

  return (
    <>
      <div className="max-w-prose space-y-4 py-2">
        <h1 className="flex items-start gap-3">
          <span className="crop mt-3" aria-hidden="true" />
          Clearance Music Services
        </h1>
        <p>
          Explore how businesses can build and use AI agents to support everyday
          operations.
        </p>
        <p>
          Inspired by Microsoft Power Platform, Clearance recreates a fictional
          music-rights company where you can configure, evaluate and deploy
          agents, or experience how they support employees in their work.
        </p>
      </div>
      {isPending && <p role="status">Loading the company…</p>}
      {takeRole.error && (
        <ChangeProblem
          error={takeRole.error}
          refused="That role could not be taken"
        />
      )}
      <div className="mt-8 grid gap-0 md:grid-cols-2 md:gap-10">
        {session &&
          entrances.map((entrance) => {
            const persona = session.personas.find(
              (p) => p.role === entrance.role,
            )
            if (!persona) return null
            return (
              <section
                key={entrance.role}
                className="record flex flex-col gap-3"
              >
                <h2 className="text-xl">{entrance.title}</h2>
                <p>{entrance.detail}</p>
                <button
                  type="button"
                  className="btn btn-primary mt-auto self-start"
                  disabled={takeRole.isPending}
                  onClick={() => takeRole.mutate(persona.id)}
                >
                  {entrance.action}
                </button>
              </section>
            )
          })}
      </div>
    </>
  )
}
