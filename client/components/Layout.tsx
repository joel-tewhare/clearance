import { useRef } from 'react'
import { Link, Outlet } from 'react-router'
import {
  homeFor,
  useReset,
  useSession,
  useTakeRole,
} from '../hooks/useSession.ts'
import { ChangeProblem, Problem } from './ui.tsx'

export default function Layout() {
  const { data: session, error } = useSession()
  const takeRole = useTakeRole()
  const reset = useReset()
  const dialog = useRef<HTMLDialogElement>(null)

  // A session that cannot be read is not the role last seen.
  const persona = error ? undefined : session?.persona
  const other =
    persona && session?.personas.find((p) => p.role !== persona.role)
  const band =
    persona?.environment === 'development'
      ? 'bg-development'
      : persona?.environment === 'production'
        ? 'bg-production'
        : 'bg-ink'
  const changeError = takeRole.error ?? reset.error

  return (
    <>
      <header className={`${band} text-white`}>
        <div className="mx-auto max-w-6xl px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <Link
              to="/"
              className="font-semibold tracking-tight focus-visible:outline-white"
            >
              Clearance Music Services
            </Link>
            {persona && (
              <nav className="flex flex-wrap items-center gap-1">
                <Link
                  className="nav-link focus-visible:outline-white"
                  to={homeFor[persona.role]}
                >
                  {persona.role === 'developer' ? 'Workbench' : 'Cases'}
                </Link>
                {other && (
                  <button
                    type="button"
                    className="nav-link focus-visible:outline-white"
                    disabled={takeRole.isPending}
                    onClick={() => takeRole.mutate(other.id)}
                  >
                    Switch to {other.name}
                  </button>
                )}
              </nav>
            )}
          </div>
          {persona && (
            <p className="mt-1 text-sm text-white/90">
              <span className="font-semibold capitalize">
                {persona.environment}
              </span>{' '}
              environment, as {persona.name}, {persona.title.toLowerCase()}
            </p>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        {error ? (
          <Problem title="That did not work" detail={error.message} />
        ) : (
          changeError && (
            <ChangeProblem error={changeError} refused="That did not work" />
          )
        )}
        <Outlet />
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-5 text-sm text-muted">
        <p className="max-w-prose">
          A local demonstration. The company, its records and its “Production”
          environment are fictional. AI responses, the rights-holder directory
          and sign-in are simulated.
        </p>
        <button
          type="button"
          className="btn"
          onClick={() => dialog.current?.showModal()}
        >
          Reset demonstration
        </button>
      </footer>

      <dialog
        ref={dialog}
        aria-labelledby="reset-title"
        className="max-w-md rounded-lg p-6 backdrop:bg-ink/60"
      >
        <h2 id="reset-title">Reset the demonstration?</h2>
        <p className="mt-2">
          This permanently removes your agent, its evaluations and releases, and
          all saved case work. The company’s starting records and its default
          agent are restored.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            className="btn"
            onClick={() => dialog.current?.close()}
          >
            Keep my work
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={reset.isPending}
            onClick={() => {
              dialog.current?.close()
              reset.mutate()
            }}
          >
            Reset everything
          </button>
        </div>
      </dialog>
    </>
  )
}
