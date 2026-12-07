import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'
import { AppShell } from './components/AppShell.tsx'
import { HomeScreen } from './features/dashboard/HomeScreen.tsx'
import { InsightsScreen } from './features/insights/InsightsScreen.tsx'
import { PaycheckScreen } from './features/paycheck/PaycheckScreen.tsx'
import { SettingsScreen } from './features/settings/SettingsScreen.tsx'

export const appRoutes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <HomeScreen /> },
      { path: 'paycheck', element: <PaycheckScreen /> },
      { path: 'insights', element: <InsightsScreen /> },
      { path: 'settings', element: <SettingsScreen /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]

export const router = createBrowserRouter(appRoutes)
