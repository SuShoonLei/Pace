import {
  CATEGORY_IDS,
  CURRENT_SCHEMA_VERSION,
  type Budget,
  type CategoryId,
  type CategoryPercentages,
  type Expense,
  type FixedCost,
  type IncomeSource,
  type PaceSnapshot,
  type Paycheck,
  type PaycheckAllocation,
  type SavingsGoal,
  type User,
} from '../types/index.ts'

export const PACE_STORAGE_KEY = 'pace.snapshot'
export const PACE_BACKUP_KEY = 'pace.snapshot.backup'

export interface KeyValueStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface StorageStatus {
  /** False after the latest write to the real store threw. */
  healthy: boolean
}

export interface SafeKeyValueStore extends KeyValueStore {
  getStorageStatus(): StorageStatus
}

/** Persistence boundary. An HTTP repository can replace this without changing screens. */
export interface PaceRepository {
  load(): Promise<PaceSnapshot | null>
  save(snapshot: PaceSnapshot): Promise<void>
  clear(): Promise<void>
}

export function createMemoryStore(): KeyValueStore {
  const items = new Map<string, string>()
  return {
    getItem(key) {
      return items.get(key) ?? null
    },
    setItem(key, value) {
      items.set(key, value)
    },
    removeItem(key) {
      items.delete(key)
    },
  }
}

/**
 * Uses `fallback` for any call `inner` throws on.
 * A failed write marks storage unhealthy; the next successful write clears that.
 */
export function createSafeStore(inner: KeyValueStore, fallback: KeyValueStore): SafeKeyValueStore {
  let lastWriteSucceeded = true

  return {
    getItem(key) {
      try {
        return inner.getItem(key)
      } catch {
        return readFallback(fallback, key)
      }
    },
    setItem(key, value) {
      try {
        inner.setItem(key, value)
        lastWriteSucceeded = true
      } catch {
        lastWriteSucceeded = false
        writeFallback(() => fallback.setItem(key, value))
      }
    },
    removeItem(key) {
      try {
        inner.removeItem(key)
        lastWriteSucceeded = true
      } catch {
        lastWriteSucceeded = false
        writeFallback(() => fallback.removeItem(key))
      }
    },
    getStorageStatus() {
      return { healthy: lastWriteSucceeded }
    },
  }
}

export function createLocalRepository(store: KeyValueStore): PaceRepository {
  return {
    async load() {
      const raw = store.getItem(PACE_STORAGE_KEY)
      if (raw === null) return null
      const snapshot = readSnapshot(raw)
      if (snapshot) return snapshot
      // Keep the bad payload so it can be inspected, then start from empty.
      store.setItem(PACE_BACKUP_KEY, raw)
      return null
    },
    async save(snapshot) {
      store.setItem(PACE_STORAGE_KEY, JSON.stringify(snapshot))
    },
    async clear() {
      store.removeItem(PACE_STORAGE_KEY)
    },
  }
}

const browserStore: KeyValueStore =
  typeof localStorage !== 'undefined' ? localStorage : createMemoryStore()

const safeBrowserStore = createSafeStore(browserStore, createMemoryStore())

export const localPaceRepository = createLocalRepository(safeBrowserStore)

export function getStorageStatus(): StorageStatus {
  return safeBrowserStore.getStorageStatus()
}

function readFallback(store: KeyValueStore, key: string): string | null {
  try {
    return store.getItem(key)
  } catch {
    return null
  }
}

function writeFallback(write: () => void): void {
  try {
    write()
  } catch {
    // Both stores failed. Swallow so the UI keeps running.
  }
}

function readSnapshot(raw: string): PaceSnapshot | null {
  try {
    const parsed: unknown = JSON.parse(raw)
    return toSnapshot(parsed)
  } catch {
    return null
  }
}

/** A legacy snapshot has no schemaVersion. Anything else must already be current. */
type LegacySnapshot = Omit<PaceSnapshot, 'schemaVersion'> & {
  schemaVersion?: number
}

function toSnapshot(value: unknown): PaceSnapshot | null {
  if (!isLegacySnapshot(value)) return null
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    user: value.user,
    income: value.income,
    budget: value.budget,
    expenses: value.expenses,
    paychecks: value.paychecks,
    goals: value.goals,
  }
}

function isLegacySnapshot(value: unknown): value is LegacySnapshot {
  if (!isRecord(value) || !isAcceptedSchemaVersion(value.schemaVersion)) return false
  if (!(value.user === null || isUser(value.user))) return false
  if (!(value.income === null || isIncomeSource(value.income))) return false
  if (!(value.budget === null || isBudget(value.budget))) return false
  if (!isArrayOf(value.expenses, isExpense)) return false
  if (!isArrayOf(value.paychecks, isPaycheck)) return false
  if (!isArrayOf(value.goals, isSavingsGoal)) return false
  return true
}

function isAcceptedSchemaVersion(value: unknown): boolean {
  return value === undefined || value === 0 || value === CURRENT_SCHEMA_VERSION
}

function isUser(value: unknown): value is User {
  if (!isRecord(value)) return false
  return isString(value.id) && isString(value.name) && isString(value.currency) && isBoolean(value.mealPlan)
}

function isIncomeSource(value: unknown): value is IncomeSource {
  if (!isRecord(value)) return false
  return (
    isString(value.id) &&
    isCents(value.amountCents) &&
    isFrequency(value.frequency) &&
    isIsoDate(value.startDate)
  )
}

function isBudget(value: unknown): value is Budget {
  if (!isRecord(value)) return false
  return (
    isYearMonth(value.month) &&
    isPercentages(value.percentages) &&
    isArrayOf(value.fixedCosts, isFixedCost) &&
    isBudgetMode(value.mode)
  )
}

function isFixedCost(value: unknown): value is FixedCost {
  if (!isRecord(value)) return false
  return isString(value.id) && isString(value.name) && isCents(value.amountCents)
}

function isExpense(value: unknown): value is Expense {
  if (!isRecord(value)) return false
  return (
    isString(value.id) &&
    isCents(value.amountCents) &&
    isCategoryId(value.categoryId) &&
    isIsoDate(value.date) &&
    isString(value.note)
  )
}

function isPaycheck(value: unknown): value is Paycheck {
  if (!isRecord(value)) return false
  return (
    isString(value.id) &&
    isCents(value.amountCents) &&
    isIsoDate(value.payDate) &&
    isArrayOf(value.allocations, isAllocation) &&
    isArrayOf(value.checklistDone, isString)
  )
}

function isAllocation(value: unknown): value is PaycheckAllocation {
  if (!isRecord(value)) return false
  return isCategoryId(value.categoryId) && isCents(value.amountCents)
}

function isSavingsGoal(value: unknown): value is SavingsGoal {
  if (!isRecord(value)) return false
  return (
    isString(value.id) &&
    isString(value.name) &&
    isCents(value.targetCents) &&
    isCents(value.currentCents) &&
    isIsoDate(value.deadline)
  )
}

function isPercentages(value: unknown): value is CategoryPercentages {
  if (!isRecord(value)) return false
  let total = 0
  for (const id of CATEGORY_IDS) {
    const percent = value[id]
    if (typeof percent !== 'number' || !Number.isFinite(percent)) return false
    total += percent
  }
  return total === 100
}

function isArrayOf<T>(value: unknown, guard: (item: unknown) => item is T): value is T[] {
  return Array.isArray(value) && value.every(guard)
}

function isCategoryId(value: unknown): value is CategoryId {
  return CATEGORY_IDS.some((id) => id === value)
}

function isFrequency(value: unknown): value is IncomeSource['frequency'] {
  return value === 'monthly' || value === 'biweekly'
}

function isBudgetMode(value: unknown): value is Budget['mode'] {
  return value === 'quick' || value === 'smart'
}

function isCents(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value)
}

function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

function isYearMonth(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const match = /^(\d{4})-(\d{2})$/.exec(value)
  if (!match) return false
  const month = Number(match[2])
  return month >= 1 && month <= 12
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean'
}
