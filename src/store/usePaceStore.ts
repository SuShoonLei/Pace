import { create } from 'zustand'
import { persist, type PersistStorage } from 'zustand/middleware'
import { CURRENT_SCHEMA_VERSION, emptySnapshot, type PaceSnapshot } from '../types/index.ts'
import { localPaceRepository, type PaceRepository } from './repository.ts'

export interface PaceActions {
  resetAll: () => Promise<void>
}

export type PaceState = PaceSnapshot & PaceActions

function createSnapshotStorage(repository: PaceRepository): PersistStorage<PaceSnapshot> {
  return {
    async getItem() {
      const snapshot = await repository.load()
      if (!snapshot) return null
      return { state: snapshot, version: CURRENT_SCHEMA_VERSION }
    },
    async setItem(_name, value) {
      await repository.save(value.state)
    },
    async removeItem() {
      await repository.clear()
    },
  }
}

function migrateSnapshot(persistedState: unknown, version: number): PaceSnapshot {
  switch (version) {
    case 0:
      // TODO: add migrations here
      return persistedState as PaceSnapshot
    default:
      // TODO: add migrations here
      return persistedState as PaceSnapshot
  }
}

export function createPaceStore(repository: PaceRepository) {
  return create<PaceState>()(
    persist(
      (set) => ({
        ...emptySnapshot(),
        async resetAll() {
          // set() also writes the empty snapshot. Clear after that write finishes.
          await Promise.resolve(set(emptySnapshot()))
          await repository.clear()
        },
      }),
      {
        // The adapter ignores `name`. The stored key is PACE_STORAGE_KEY.
        name: 'pace',
        version: CURRENT_SCHEMA_VERSION,
        storage: createSnapshotStorage(repository),
        partialize: (state): PaceSnapshot => ({
          schemaVersion: state.schemaVersion,
          user: state.user,
          income: state.income,
          budget: state.budget,
          expenses: state.expenses,
          paychecks: state.paychecks,
          goals: state.goals,
        }),
        migrate: migrateSnapshot,
      },
    ),
  )
}

export const usePaceStore = createPaceStore(localPaceRepository)
