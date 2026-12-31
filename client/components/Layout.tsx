import { useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import {
  homeFor,
  useReset,
  useSession,
  useTakeRole,
} from '../hooks/useSession.ts'
import { ChangeProblem, Problem } from './ui.tsx'

export default function Layout() {
  const { pathname } = useLocation()
  const entrance = pathname === '/'
  const { data: session, error } = useSession()
  const takeRole = useTakeRole()
  const reset = useReset()
  const dialog = useRef<HTMLDialogElement>(null)

  // A session that cannot be read is not the role last seen.
  const persona = error ? undefined : session?.persona
  const other =
    persona && session?.personas.find((p) => p.role !== persona.role)
  const stamp =
    persona?.environment === 'development'
      ? 'text-development'
      : persona?.environment === 'production'
        ? 'text-production'
        : 'text-ink'
  const changeError = takeRole.error ?? reset.error

  return (
    <>
      {!entrance && (
        <header className="border-b-[3px] border-ink bg-page">
          <div className="mx-auto max-w-register px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <Link
                to="/"
                className="flex items-center gap-2 font-semibold tracking-tight"
              >
                <span className="crop" aria-hidden="true" />
                Clearance Music Services
              </Link>
              {persona && (
                <nav className="flex flex-wrap items-center gap-1">
                  <Link className="nav-link" to={homeFor[persona.role]}>
                    {persona.role === 'developer' ? 'Workbench' : 'Cases'}
                  </Link>
                  {other && (
                    <button
                      type="button"
                      className="nav-link"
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
              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
                <span className={`stamp ${stamp}`}>{persona.environment}</span>
                <span>
                  environment, as {persona.name}, {persona.title.toLowerCase()}
                </span>
              </p>
            )}
          </div>
        </header>
      )}

      <main
        className={`mx-auto max-w-register px-4 ${entrance ? 'py-10' : 'py-6'}`}
      >
        {error ? (
          <Problem title="That did not work" detail={error.message} />
        ) : (
          changeError && (
            <ChangeProblem error={changeError} refused="That did not work" />
          )
        )}
        <Outlet />
      </main>

      <footer className="mx-auto flex max-w-register flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-5 text-sm text-muted">
        <p className="max-w-prose">
          {entrance
            ? 'An independent portfolio project. Company data, AI responses, external services and sign-in are simulated. No Microsoft connection is required.'
            : 'A local demonstration. The company, its records and its “Production” environment are fictional. AI responses, the rights-holder directory and sign-in are simulated.'}
        </p>
        {!entrance && (
          <button
            type="button"
            className="btn"
            onClick={() => dialog.current?.showModal()}
          >
            Reset demonstration
          </button>
        )}
      </footer>

      {!entrance && (
        <dialog
          ref={dialog}
          aria-labelledby="reset-title"
          className="max-w-md bg-surface p-6 backdrop:bg-ink/60"
        >
          <h2 id="reset-title">Reset the demonstration?</h2>
          <p className="mt-2">
            This permanently removes your agent, its evaluations and releases,
            and all saved case work. The company’s starting records and its
            default agent are restored.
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
      )}
    </>
  )
}
