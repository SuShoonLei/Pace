import { RouterProvider } from 'react-router-dom'
import { router } from './router.tsx'
import { useHydrated } from './store/useHydrated.ts'

export default function App() {
  const hydrated = useHydrated()

  // Storage is async. Wait before choosing onboarding vs the main app.
  if (!hydrated) return null

  return <RouterProvider router={router} />
}
