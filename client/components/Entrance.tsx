import type { Role } from '../../models/clearance.ts'
import { useSession, useTakeRole } from '../hooks/useSession.ts'
import { ChangeProblem, EngineeringNotes } from './ui.tsx'

const entrances: {
  role: Role
  title: string
  detail: string
  action: string
}[] = [
  {
    role: 'employee',
    title: 'Experience an agent',
    detail:
      'Open a customer’s sample enquiry with the company’s Rights Research Agent. Check what it found against the records, then decide what work to save.',
    action: 'Open the case files',
  },
  {
    role: 'developer',
    title: 'Build an agent',
    detail:
      'Compose a new agent from company resources. Test it on worked examples, find out why it falls short, and release a version employees can use.',
    action: 'Open the workbench',
  },
]

export default function Entrance() {
  const { data: session, isPending } = useSession()
  const takeRole = useTakeRole()

  return (
    <>
      <div className="max-w-prose space-y-3 py-4">
        <p className="id text-muted">Rights research register</p>
        <h1 className="text-[1.85rem] sm:text-[2rem]">
          “Can we sample this?” is two questions, and the records rarely answer
          both.
        </h1>
        <p>
          A recording and the composition underneath it can belong to different
          people. Clearance Music Services uses agents to gather what is known,
          show what is not, and prepare the next piece of work for a person to
          approve.
        </p>
      </div>
      {isPending && <p role="status">Loading the company…</p>}
      {takeRole.error && (
        <ChangeProblem
          error={takeRole.error}
          refused="That role could not be taken"
        />
      )}
      <div className="mt-4 grid gap-0 md:grid-cols-2 md:gap-10">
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
                <p
                  className={`id ${
                    persona.environment === 'development'
                      ? 'text-development'
                      : 'text-production'
                  }`}
                >
                  {persona.environment} · {persona.name},{' '}
                  {persona.title.toLowerCase()}
                </p>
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
      <div className="record">
        <EngineeringNotes label="Engineering notes for this demonstration">
          <p>
            Clearance is a local demonstration inspired by Microsoft Power
            Platform: compose a solution from company resources, evaluate it,
            publish a version, and deploy it to a separate operational
            environment. No Microsoft product is included, and no product parity
            is claimed.
          </p>
          <p>
            The employee path shows a case record, evidence-linked findings and
            a confirmed handoff. The developer path shows configuration,
            evaluation and release. Both use the same runtime.
          </p>
        </EngineeringNotes>
      </div>
    </>
  )
}
