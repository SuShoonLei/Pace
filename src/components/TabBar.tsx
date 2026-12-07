import { NavLink } from 'react-router-dom'
import { cx } from '../lib/cx.ts'
import { focusRing } from './focus.ts'
import { HomeIcon, InsightsIcon, PaycheckIcon, SettingsIcon } from './icons.tsx'

const tabs = [
  { to: '/', label: 'Home', icon: HomeIcon },
  { to: '/paycheck', label: 'Paycheck', icon: PaycheckIcon },
  { to: '/insights', label: 'Insights', icon: InsightsIcon },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
] as const

export function TabBar() {
  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 left-1/2 z-10 w-full max-w-md -translate-x-1/2 border-t border-line bg-canvas pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <li key={tab.to} className="flex flex-1">
              <NavLink
                to={tab.to}
                end
                className={({ isActive }) =>
                  cx(
                    'flex min-h-touch w-full flex-col items-center justify-center gap-1 px-1 py-2 text-xs',
                    focusRing,
                    isActive ? 'font-medium text-ink' : 'text-muted',
                  )
                }
              >
                <Icon />
                {tab.label}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
