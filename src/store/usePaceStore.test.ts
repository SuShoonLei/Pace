import { renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { emptySnapshot, type PaceSnapshot, type User } from '../types/index.ts'
import { useHydrated } from './useHydrated.ts'
import { createPaceStore, type PaceState } from './usePaceStore.ts'
import {
  createLocalRepository,
  createMemoryStore,
  PACE_STORAGE_KEY,
  type PaceRepository,
} from './repository.ts'

const user: User = { id: 'user-1', name: 'Sam', currency: 'USD', mealPlan: false }

function snapshotOf(state: PaceState): PaceSnapshot {
  return {
    schemaVersion: state.schemaVersion,
    user: state.user,
    income: state.income,
    budget: state.budget,
    expenses: state.expenses,
    paychecks: state.paychecks,
    goals: state.goals,
  }
}

describe('pace store', () => {
  it('useHydrated goes from false to true when hydration finishes', async () => {
    let finish: (snapshot: PaceSnapshot | null) => void = () => {}
    const repository: PaceRepository = {
      load: () =>
        new Promise((resolve) => {
          finish = resolve
        }),
      async save() {},
      async clear() {},
    }
    const useStore = createPaceStore(repository)

    const { result } = renderHook(() => useHydrated(useStore))
    expect(result.current).toBe(false)

    finish(null)
    await waitFor(() => {
      expect(result.current).toBe(true)
    })
  })

  it('restores saved state into a fresh store', async () => {
    const repository = createLocalRepository(createMemoryStore())
    const first = createPaceStore(repository)
    await first.persist.rehydrate()
    await Promise.resolve(first.setState({ user }))

    const second = createPaceStore(repository)
    await second.persist.rehydrate()

    expect(second.getState().user).toEqual(user)
  })

  it('does not write actions into storage', async () => {
    const memory = createMemoryStore()
    const repository = createLocalRepository(memory)
    const useStore = createPaceStore(repository)
    await useStore.persist.rehydrate()
    await Promise.resolve(useStore.setState({ user }))

    const raw = memory.getItem(PACE_STORAGE_KEY)
    expect(raw).not.toBeNull()
    const parsed: unknown = JSON.parse(raw ?? '')
    expect(parsed).toEqual(expect.objectContaining({ user }))
    expect(parsed).not.toHaveProperty('resetAll')
  })

  it('resetAll clears state and storage', async () => {
    const memory = createMemoryStore()
    const repository = createLocalRepository(memory)
    const useStore = createPaceStore(repository)
    await useStore.persist.rehydrate()
    await Promise.resolve(useStore.setState({ user }))

    await useStore.getState().resetAll()

    expect(snapshotOf(useStore.getState())).toEqual(emptySnapshot())
    expect(memory.getItem(PACE_STORAGE_KEY)).toBeNull()
    expect(typeof useStore.getState().resetAll).toBe('function')
  })
})
