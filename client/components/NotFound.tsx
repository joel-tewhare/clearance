import { Link } from 'react-router'

export default function NotFound() {
  return (
    <>
      <p className="id text-muted">Sheet</p>
      <h1>There is no page here</h1>
      <Link className="link" to="/">
        Go to the entrance
      </Link>
    </>
  )
}
