import { createFileRoute, redirect } from '@tanstack/react-router'

// The subscription page was removed; credits are bought on the top-up page.
export const Route = createFileRoute('/_authenticated/subscription-premium')({
  beforeLoad: () => {
    throw redirect({ to: '/credits', replace: true })
  },
})
