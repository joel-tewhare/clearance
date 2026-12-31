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
        <ul className="panel divide-y divide-line !py-0">
          {cases.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-4"
            >
              <Link className="font-medium underline" to={`/cases/${item.id}`}>
                {item.title} by {item.artist}
              </Link>
              <span className="text-sm text-muted">
                {item.id}, for {item.customer}
              </span>
              <span className="text-sm sm:ml-auto">
                {item.savedWork === 0
                  ? 'No work saved yet'
                  : `${item.savedWork} saved ${item.savedWork === 1 ? 'item' : 'items'}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
