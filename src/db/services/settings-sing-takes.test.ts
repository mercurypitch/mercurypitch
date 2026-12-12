// ============================================================
// Settings sync — a kept Sing take stays on the phone that kept it
// ============================================================
//
// The phone app says so more than once: "Keep stores it on this phone" under
// the end card and in the Keep alert, and "Takes stay on the device that
// kept them" after a sign-in. The takes are a persisted signal under the
// synced prefix,
// so before they were excluded every Keep was written to the account's
// settings rows, an anonymous identity's included, and every pull copied
// whatever the account held back into the phone.
//
// These run the real service and the real takes store over a fake account,
// as settings-push-ceiling.test.ts does.

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SingTake } from '@/stores/sing-takes-store'

type Row = { id: string; userId: string; key: string; value: string }
const state = vi.hoisted(() => ({
  rows: [] as Row[],
  provider: 'anonymous' as 'anonymous' | 'password',
}))
vi.mock('@/lib/defaults', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  API_BASE_URL: 'https://api.test',
}))
vi.mock('@/db/services/auth-service', () => ({
  hasValidToken: () => true,
  hasUpgradedAccount: () => state.provider !== 'anonymous',
  storedTokenProvider: () => state.provider,
  isRegisteredProvider: (provider: string | null | undefined) =>
    provider != null && provider !== 'anonymous',
  currentAccountId: () => (state.provider === 'anonymous' ? null : 'a'),
}))
vi.mock('@/db/services/user-service', () => ({
  getUserId: () => 'a',
  getDeviceId: () => 'device',
  authVersion: () => 0,
  getAuthToken: () => 'a:0',
}))
vi.mock('@/db', () => ({
  getDb: async () => ({
    getRepository: () => ({
      findAll: async (options?: { where?: { key?: string } }) =>
        state.rows
          .filter(
            (row) =>
              options?.where?.key === undefined ||
              row.key === options.where.key,
          )
          .map((row) => ({ ...row })),
      update: async (id: string, patch: { value: string }) => {
        const row = state.rows.find((candidate) => candidate.id === id)
        if (row !== undefined) row.value = patch.value
      },
      create: async (input: { key: string; value: string }) => {
        const row = { ...input, userId: 'a', id: `row-${state.rows.length}` }
        state.rows.push(row)
        return row
      },
    }),
  }),
}))

const TAKES = 'pitchperfect_sing_takes'
const THEME = 'pitchperfect_theme'
const PENDING = 'mp_sync_pending'

function take(id: string): SingTake {
  return {
    id,
    startedAt: 1_765_000_000_000,
    endedAt: 1_765_000_042_000,
    durationMs: 42_000,
    takeNumber: 1,
    lowNote: 'A3',
    highNote: 'E4',
    heldWithinCents: 18,
  }
}

const accountKeys = (): string[] => state.rows.map((row) => row.key)

let dispose: (() => void) | undefined

/** A launch: the takes store and a preference read this phone, then the sync pulls. */
async function boot() {
  vi.resetModules()
  const takes = await import('@/stores/sing-takes-store')
  const storage = await import('@/lib/storage')
  const sync = await import('./settings-service')
  const [, setTheme] = storage.createPersistedSignal(THEME, 'midnight')
  createRoot((cleanup) => {
    dispose = cleanup
    sync.initSettingsSync()
  })
  await vi.advanceTimersByTimeAsync(0)
  return { takes, setTheme }
}

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  state.rows = []
  state.provider = 'anonymous'
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(async () => {
  dispose?.()
  dispose = undefined
  await vi.advanceTimersByTimeAsync(0)
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('a kept Sing take', () => {
  it.each(['anonymous', 'password'] as const)(
    'a kept take is never pushed to the account (%s identity)',
    async (provider) => {
      state.provider = provider
      const { takes, setTheme } = await boot()

      takes.keepSingTake(take('t1'))
      // The control: a preference written in the same launch does reach the
      // account, so an absent takes row is the exclusion and not a dead push.
      setTheme('dawn')
      await vi.advanceTimersByTimeAsync(2_000)

      expect(accountKeys()).not.toContain(TAKES)
      expect(accountKeys()).toContain(THEME)
      expect(takes.singTakes().map((kept) => kept.id)).toEqual(['t1'])
    },
  )

  it('a kept take already stored on the account is never written into this phone', async () => {
    // A build without the exclusion pushed this row, from this phone or
    // another one. The pull must not hand it to the takes list.
    state.rows.push(
      {
        id: 'r-takes',
        userId: 'a',
        key: TAKES,
        value: JSON.stringify([take('from-the-account')]),
      },
      { id: 'r-theme', userId: 'a', key: THEME, value: 'dawn' },
    )

    const { takes } = await boot()

    expect(localStorage.getItem(TAKES)).toBeNull()
    expect(takes.singTakes()).toEqual([])
    expect(localStorage.getItem(THEME)).toBe('dawn')
  })

  it("keeps this phone's takes when the account holds different ones", async () => {
    const mine = JSON.stringify([take('kept-here')])
    localStorage.setItem(TAKES, mine)
    state.rows.push({
      id: 'r-takes',
      userId: 'a',
      key: TAKES,
      value: JSON.stringify([take('from-the-account')]),
    })

    const { takes } = await boot()

    expect(localStorage.getItem(TAKES)).toBe(mine)
    expect(takes.singTakes().map((kept) => kept.id)).toEqual(['kept-here'])
  })

  it('a take an earlier build left unsent is not uploaded on the next launch', async () => {
    // The ledger an earlier build wrote before its debounce fired: a Keep
    // made offline, or just before the app was closed.
    localStorage.setItem(
      PENDING,
      JSON.stringify({
        owner: 'a',
        values: { [TAKES]: JSON.stringify([take('t1')]) },
      }),
    )

    await boot()
    await vi.advanceTimersByTimeAsync(2_000)

    expect(accountKeys()).not.toContain(TAKES)
  })
})
