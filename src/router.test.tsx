import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { appRoutes } from './router.tsx'

function renderAt(path: string) {
  const memoryRouter = createMemoryRouter(appRoutes, { initialEntries: [path] })
  render(<RouterProvider router={memoryRouter} />)
}

describe('app shell', () => {
  it('shows the wordmark and four tabs on Home', () => {
    renderAt('/')

    expect(screen.getByRole('link', { name: 'Pace' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Home' })).toBeInTheDocument()
    expect(screen.getByText('Your plan will show up here.')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Paycheck' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Insights' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Settings' })).toBeInTheDocument()
  })

  it('opens each empty screen from the tab bar', async () => {
    const user = userEvent.setup()
    renderAt('/')

    await user.click(screen.getByRole('link', { name: 'Paycheck' }))
    expect(screen.getByRole('heading', { name: 'Paycheck' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Paycheck' })).toHaveAttribute('aria-current', 'page')

    await user.click(screen.getByRole('link', { name: 'Insights' }))
    expect(screen.getByRole('heading', { name: 'Insights' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Settings' }))
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Home' }))
    expect(screen.getByRole('heading', { name: 'Home' })).toBeInTheDocument()
  })
})
