import type { Category } from './index.ts'

/** The seven plan categories. Colors stay neutral until charts need their own series. */
export const CATEGORIES: readonly Category[] = [
  { id: 'savings', name: 'Savings', color: 'var(--ink)', icon: 'savings' },
  { id: 'rent', name: 'Rent & utilities', color: 'var(--ink)', icon: 'rent' },
  { id: 'groceries', name: 'Groceries', color: 'var(--ink)', icon: 'groceries' },
  { id: 'dailyBasics', name: 'Daily basics', color: 'var(--ink)', icon: 'dailyBasics' },
  { id: 'transport', name: 'Transport', color: 'var(--ink)', icon: 'transport' },
  { id: 'fun', name: 'Fun & personal', color: 'var(--ink)', icon: 'fun' },
  { id: 'buffer', name: 'Buffer', color: 'var(--ink)', icon: 'buffer' },
]
