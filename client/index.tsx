import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { RouterProvider } from 'react-router/dom'
import { createBrowserRouter } from 'react-router'
import { createQueryClient } from './queryClient.ts'
import routes from './routes.tsx'
import { Auth0Provider } from '@auth0/auth0-react'

const router = createBrowserRouter(routes)

const queryClient = createQueryClient()

/**
 * Authentication scaffolding is retained for a later architecture decision.
 * Leave these empty for local development; the app shell boots without them.
 * TODO: replace domain, clientId, and audience if Auth0 is later accepted.
 */
const auth0Domain = ''
const auth0ClientId = ''
const auth0Audience = ''
const auth0Configured = Boolean(auth0Domain && auth0ClientId)

const app = (
  <QueryClientProvider client={queryClient}>
    <RouterProvider router={router} />
    <ReactQueryDevtools />
  </QueryClientProvider>
)

document.addEventListener('DOMContentLoaded', () => {
  createRoot(document.getElementById('app') as HTMLElement).render(
    auth0Configured ? (
      <Auth0Provider
        domain={auth0Domain}
        clientId={auth0ClientId}
        authorizationParams={{
          redirect_uri: window.location.origin,
          audience: auth0Audience,
        }}
      >
        {app}
      </Auth0Provider>
    ) : (
      app
    ),
  )
})
