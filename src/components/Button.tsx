import type { ButtonHTMLAttributes } from 'react'
import { cx } from '../lib/cx.ts'
import { focusRing } from './focus.ts'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary'
}

const variantClass = {
  primary: 'bg-accent text-on-accent',
  secondary: 'border border-line bg-canvas text-ink',
} as const

export function Button({
  variant = 'primary',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex min-h-touch cursor-pointer items-center justify-center rounded-xl px-4 text-base font-medium disabled:cursor-not-allowed disabled:opacity-40',
        focusRing,
        variantClass[variant],
        className,
      )}
      {...props}
    />
  )
}
