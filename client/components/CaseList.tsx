import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import * as api from '../apis/clearance.ts'
import { Problem } from './ui.tsx'

export default function CaseList() {
  const { data: cases, error } = useQuery({
    queryKey: ['cases'],
    queryFn: api.getCases,
  })

  return (
    <>
      <h1>Open sample enquiries</h1>
      {error && (
        <Problem title="Cases could not be loaded" detail={error.message} />
      )}
      {!cases && !error && <p role="status">Loading cases…</p>}
      {cases && !error && (
        <ul className="mt-4 border-t border-line">
          {cases.map((item) => (
            <li key={item.id}>
              <Link className="case-row" to={`/cases/${item.id}`}>
                <span className="min-w-0 flex-1">
                  <span className="case-title block">{item.title}</span>
                  <span className="mt-1 block text-muted">{item.artist}</span>
                  <span className="id mt-1 block text-muted">
                    {item.id} · {item.customer}
                  </span>
                </span>
                <span
                  className={`case-status ${item.savedWork > 0 ? 'text-confirmed' : 'text-muted'}`}
                >
                  {item.savedWork > 0 && (
                    <span className="finding-mark border-confirmed" aria-hidden>
                      <svg viewBox="0 0 16 16">
                        <path
                          d="M3.5 8.4 6.6 11.4 12.5 4.6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                      </svg>
                    </span>
                  )}
                  {item.savedWork === 0
                    ? 'No work saved'
                    : `${item.savedWork} saved ${item.savedWork === 1 ? 'item' : 'items'}`}
                </span>
                <span className="case-chevron" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
