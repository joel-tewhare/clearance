import { Link } from 'react-router'

export default function NotFound() {
  return (
    <>
      <h1>There is no page here</h1>
      <Link className="underline" to="/">
        Go to the entrance
      </Link>
    </>
  )
}
