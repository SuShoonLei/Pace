export const CATEGORY_IDS = [
  'savings',
  'rent',
  'groceries',
  'dailyBasics',
  'transport',
  'fun',
  'buffer',
] as const

export type CategoryId = (typeof CATEGORY_IDS)[number]

export type PayFrequency = 'monthly' | 'biweekly'

export type BudgetMode = 'quick' | 'smart'

export interface User {
  id: string
  name: string
  currency: string
  mealPlan: boolean
}

export interface IncomeSource {
  id: string
  amountCents: number
  frequency: PayFrequency
  /** ISO date (YYYY-MM-DD). First payday, used later to find 3-paycheck months. */
  startDate: string
}

export interface FixedCost {
  id: string
  name: string
  amountCents: number
}

export type CategoryPercentages = Record<CategoryId, number>

export interface Budget {
  /** Calendar month, YYYY-MM. */
  month: string
  percentages: CategoryPercentages
  fixedCosts: FixedCost[]
  mode: BudgetMode
}

export interface Category {
  id: CategoryId
  name: string
  color: string
  icon: string
}

export interface Expense {
  id: string
  amountCents: number
  categoryId: CategoryId
  /** ISO date (YYYY-MM-DD). */
  date: string
  note: string
}

export interface PaycheckAllocation {
  categoryId: CategoryId
  amountCents: number
}

export interface Paycheck {
  id: string
  /** ISO date (YYYY-MM-DD). */
  payDate: string
  amountCents: number
  allocations: PaycheckAllocation[]
  /** Ids of checklist rows the user has checked. */
  checklistDone: string[]
}

export interface SavingsGoal {
  id: string
  name: string
  targetCents: number
  currentCents: number
  /** ISO date (YYYY-MM-DD). */
  deadline: string
}

/** Bump this when PaceSnapshot changes shape, then handle the old number in migrate. */
export const CURRENT_SCHEMA_VERSION = 1

export interface PaceSnapshot {
  schemaVersion: number
  user: User | null
  income: IncomeSource | null
  budget: Budget | null
  expenses: Expense[]
  paychecks: Paycheck[]
  goals: SavingsGoal[]
}

export function emptySnapshot(): PaceSnapshot {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    user: null,
    income: null,
    budget: null,
    expenses: [],
    paychecks: [],
    goals: [],
  }
}
