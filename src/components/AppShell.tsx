import { Link, Outlet } from 'react-router-dom'
import { cx } from '../lib/cx.ts'
import { focusRing } from './focus.ts'
import { TabBar } from './TabBar.tsx'

export function AppShell() {
  return (
    <div className="min-h-dvh bg-canvas font-sans text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
        <header className="bg-canvas px-page pt-[max(1rem,env(safe-area-inset-top))]">
          <Link
            to="/"
            className={cx(
              'inline-flex min-h-touch items-center text-lg font-medium tracking-tight text-ink',
              focusRing,
            )}
          >
            Pace
          </Link>
        </header>
        <main className="flex-1 px-page pt-2 pb-tab">
          {/* TODO(animation): transition between tabs */}
          <Outlet />
        </main>
      </div>
      <TabBar />
    </div>
  )
}
