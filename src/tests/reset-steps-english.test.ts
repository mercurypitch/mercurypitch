// ============================================================
// What a reset says it is doing, step by step, word for word
// ============================================================
//
// The danger zone of Settings draws each step's name as the step begins, with
// its number and how many there are.
//
// Written before this English moved into messages, and left as it was by the
// move.

import { describe, expect, it, vi } from 'vitest'
import type { ResetEnv, ResetScope } from '@/lib/reset-app-data'
import { resetAppData } from '@/lib/reset-app-data'

/** A device that has nothing to lose. */
const NOWHERE: ResetEnv = {
  closeConnections: () => Promise.resolve(),
  deleteIdb: () => Promise.resolve(),
  localStorage: {
    length: 0,
    key: () => null,
    removeItem: vi.fn(),
    clear: vi.fn(),
  },
  sessionStorage: { clear: vi.fn() },
  caches: undefined,
  swContainer: undefined,
  clearIdentity: () => Promise.resolve(),
  markReset: () => undefined,
}

async function saidBy(scope: ResetScope): Promise<string[]> {
  const said: string[] = []
  await resetAppData(
    scope,
    {
      onStep: (step, index, total) =>
        said.push(`${index + 1} of ${total}: ${step.label}`),
    },
    NOWHERE,
  )
  return said
}

describe('the steps of a reset', () => {
  it('of the settings', async () => {
    expect(await saidBy('settings')).toEqual([
      '1 of 1: Clearing settings and practice history…',
    ])
  })

  it('of the recordings', async () => {
    expect(await saidBy('database')).toEqual([
      '1 of 3: Closing the database…',
      '2 of 3: Deleting stored songs, stems, projects, and takes…',
      '3 of 3: Deleting cached models…',
    ])
  })

  it('of everything', async () => {
    expect(await saidBy('factory')).toEqual([
      '1 of 6: Closing the database…',
      '2 of 6: Deleting stored songs, stems, projects, and takes…',
      '3 of 6: Deleting cached models…',
      '4 of 6: Clearing settings and sign-in…',
      '5 of 6: Clearing cached app files…',
      '6 of 6: Removing the offline worker…',
    ])
  })
})
