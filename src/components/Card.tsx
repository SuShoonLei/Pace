import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from '../lib/cx.ts'

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div className={cx('rounded-xl border border-line bg-canvas p-4', className)} {...props}>
      {children}
    </div>
  )
}
