import type { ReactNode } from 'react'

type MoneyTextProps = {
  children: ReactNode
}

export function MoneyText({ children }: MoneyTextProps) {
  return (
    <p className="text-money font-medium tracking-tight text-ink tabular-nums">
      {/* TODO(animation): count when the amount changes */}
      {children}
    </p>
  )
}
