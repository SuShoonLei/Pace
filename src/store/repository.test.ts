import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CURRENT_SCHEMA_VERSION, type PaceSnapshot } from '../types/index.ts'
import {
  createLocalRepository,
  createMemoryStore,
  createSafeStore,
  PACE_BACKUP_KEY,
  PACE_STORAGE_KEY,
  type KeyValueStore,
} from './repository.ts'

function validSnapshot(): PaceSnapshot {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    user: { id: 'user-1', name: 'Sam', currency: 'USD', mealPlan: true },
    income: {
      id: 'income-1',
      amountCents: 60000,
      frequency: 'biweekly',
      startDate: '2026-12-04',
    },
    budget: {
      month: '2026-12',
      mode: 'quick',
      fixedCosts: [{ id: 'rent', name: 'Rent', amountCents: 45000 }],
      percentages: {
        savings: 20,
        rent: 30,
        groceries: 15,
        dailyBasics: 10,
        transport: 10,
        fun: 10,
        buffer: 5,
      },
    },
    expenses: [
      {
        id: 'expense-1',
        amountCents: 450,
        categoryId: 'dailyBasics',
        date: '2026-12-01',
        note: 'Coffee',
      },
    ],
    paychecks: [
      {
        id: 'pay-1',
        payDate: '2026-12-04',
        amountCents: 60000,
        allocations: [{ categoryId: 'savings', amountCents: 12000 }],
        checklistDone: ['savings'],
      },
    ],
    goals: [
      {
        id: 'goal-1',
        name: 'Trip',
        targetCents: 30000,
        currentCents: 5000,
        deadline: '2027-06-01',
      },
    ],
  }
}

function throwingStore(): KeyValueStore {
  const fail = () => {
    throw new Error('storage blocked')
  }
  return {
    getItem: fail,
    setItem: fail,
    removeItem: fail,
  }
}

describe('local repository', () => {
  let memory = createMemoryStore()
  let repository = createLocalRepository(memory)

  beforeEach(() => {
    memory = createMemoryStore()
    repository = createLocalRepository(memory)
  })

  it('returns null when nothing is stored', async () => {
    await expect(repository.load()).resolves.toBeNull()
    expect(memory.getItem(PACE_BACKUP_KEY)).toBeNull()
  })

  it('round-trips a snapshot', async () => {
    const snapshot = validSnapshot()
    await repository.save(snapshot)
    await expect(repository.load()).resolves.toEqual(snapshot)
  })

  it('backs up corrupted JSON and returns null', async () => {
    memory.setItem(PACE_BACKUP_KEY, 'older-backup')
    memory.setItem(PACE_STORAGE_KEY, '{')

    await expect(repository.load()).resolves.toBeNull()
    expect(memory.getItem(PACE_BACKUP_KEY)).toBe('{')
  })

  it('backs up a snapshot with the wrong shape', async () => {
    const missingField = { ...validSnapshot() } as Record<string, unknown>
    delete missingField.expenses
    memory.setItem(PACE_STORAGE_KEY, JSON.stringify(missingField))

    await expect(repository.load()).resolves.toBeNull()
    expect(memory.getItem(PACE_BACKUP_KEY)).toBe(JSON.stringify(missingField))

    const wrongType = validSnapshot()
    memory.setItem(
      PACE_STORAGE_KEY,
      JSON.stringify({
        ...wrongType,
        user: { id: 'user-1', name: 'Sam', currency: 'USD', mealPlan: 'yes' },
      }),
    )

    await expect(repository.load()).resolves.toBeNull()
    expect(memory.getItem(PACE_BACKUP_KEY)).toContain('"mealPlan":"yes"')
  })

  it('rejects a float money value', async () => {
    const snapshot = validSnapshot()
    const expense = snapshot.expenses[0]
    if (!expense) throw new Error('expected an expense on the fixture')
    expense.amountCents = 12.5
    const raw = JSON.stringify(snapshot)
    memory.setItem(PACE_STORAGE_KEY, raw)

    await expect(repository.load()).resolves.toBeNull()
    expect(memory.getItem(PACE_BACKUP_KEY)).toBe(raw)
  })

  it('rejects percentages that do not total 100', async () => {
    const snapshot = validSnapshot()
    const budget = snapshot.budget
    if (!budget) throw new Error('expected a budget on the fixture')
    budget.percentages.buffer = 4
    const raw = JSON.stringify(snapshot)
    memory.setItem(PACE_STORAGE_KEY, raw)

    await expect(repository.load()).resolves.toBeNull()
    expect(memory.getItem(PACE_BACKUP_KEY)).toBe(raw)
  })

  it('upgrades a snapshot that has no schemaVersion', async () => {
    const legacy = { ...validSnapshot() } as Record<string, unknown>
    delete legacy.schemaVersion
    memory.setItem(PACE_STORAGE_KEY, JSON.stringify(legacy))

    await expect(repository.load()).resolves.toEqual({
      ...legacy,
      schemaVersion: CURRENT_SCHEMA_VERSION,
    })
    expect(memory.getItem(PACE_BACKUP_KEY)).toBeNull()
  })

  it('uses the fallback when the real store throws', () => {
    const fallback = createMemoryStore()
    const safe = createSafeStore(throwingStore(), fallback)

    expect(safe.getStorageStatus().healthy).toBe(true)
    expect(() => safe.setItem('pace.snapshot', '{"ok":true}')).not.toThrow()
    expect(fallback.getItem('pace.snapshot')).toBe('{"ok":true}')
    expect(safe.getItem('pace.snapshot')).toBe('{"ok":true}')
    expect(safe.getStorageStatus().healthy).toBe(false)

    expect(() => safe.removeItem('pace.snapshot')).not.toThrow()
    expect(fallback.getItem('pace.snapshot')).toBeNull()
    expect(safe.getItem('pace.snapshot')).toBeNull()
    expect(safe.getStorageStatus().healthy).toBe(false)
  })

  it('marks storage healthy again after a later write succeeds', () => {
    let blockWrites = true
    const inner = createMemoryStore()
    const wrapped: KeyValueStore = {
      getItem: (key) => inner.getItem(key),
      setItem: (key, value) => {
        if (blockWrites) throw new Error('quota')
        inner.setItem(key, value)
      },
      removeItem: (key) => inner.removeItem(key),
    }
    const safe = createSafeStore(wrapped, createMemoryStore())

    safe.setItem('k', 'first')
    expect(safe.getStorageStatus().healthy).toBe(false)

    blockWrites = false
    safe.setItem('k', 'second')
    expect(safe.getStorageStatus().healthy).toBe(true)
    expect(inner.getItem('k')).toBe('second')
  })

  it('imports when localStorage is undefined', async () => {
    vi.resetModules()
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      writable: true,
      value: undefined,
    })

    try {
      const loaded = await import('./repository.ts')
      expect(loaded.localPaceRepository).toBeTypeOf('object')
      await expect(loaded.localPaceRepository.load()).resolves.toBeNull()
    } finally {
      if (descriptor) {
        Object.defineProperty(globalThis, 'localStorage', descriptor)
      }
      vi.resetModules()
    }
  })
})
