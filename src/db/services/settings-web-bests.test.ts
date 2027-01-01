// ============================================================
// Website exercise bests sync: a better best from another device is never lost
// ============================================================
//
// On the website (`WEB_ROOMS: true`, `PREMIUM_EXERCISES: false`), the exercise
// rooms' bests tables and the Warm-up's days all sync under `pitchperfect_`
// keys. Without these keys in MERGE_ON_PULL, the website treated them as
// last-write-wins preferences: whichever device pushed last replaced the whole
// table. Here we run the real settings sync under the web build's constants
// and prove that every exercise merges by its own rule, never makes an
// existing best worse, and stays readable in both directions with older builds.

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  userId: 'singer-a',
  signedIn: true,
  rows: [] as Array<{ id: string; userId: string; key: string; value: string }>,
  updates: [] as Array<{ id: string; value: string }>,
  creates: [] as Array<{ key: string; value: string }>,
}))

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  API_BASE_URL: 'https://api.test',
}))
// The website build: native is false, PREMIUM_EXERCISES is false, WEB_ROOMS is true.
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: false,
  PREMIUM_EXERCISES: false,
  WEB_ROOMS: true,
  EAR_LAB_WITH_MERC: true,
}))
vi.mock('@/db/services/auth-service', () => ({
  hasValidToken: () => state.signedIn,
  hasUpgradedAccount: () => state.signedIn,
  storedTokenProvider: () => (state.signedIn ? 'password' : null),
  isRegisteredProvider: (provider: string | null) => provider === 'password',
  currentAccountId: () => state.userId,
  needsSignIn: () => false,
}))
vi.mock('@/db/services/user-service', () => ({
  authVersion: () => 0,
  getUserId: () => state.userId,
  getAuthToken: () => state.userId,
  getDeviceId: () => 'web-device',
}))
vi.mock('@/db', () => ({
  getDb: async () => ({
    getRepository: () => ({
      findAll: async (opts?: { where?: { key?: string } }) =>
        state.rows
          .filter(
            (r) => opts?.where?.key === undefined || r.key === opts.where.key,
          )
          .map((r) => ({ ...r })),
      update: async (id: string, patch: { value: string }) => {
        state.updates.push({ id, value: patch.value })
        const row = state.rows.find((r) => r.id === id)
        if (row !== undefined) row.value = patch.value
      },
      create: async (row: { key: string; value: string }) => {
        state.creates.push({ key: row.key, value: row.value })
        const created = { ...row, userId: '', id: `srv-${state.rows.length}` }
        state.rows.push(created)
        return created
      },
    }),
  }),
}))

import { activateProgress, MERGE_DEFAULTS, MERGE_ON_PULL, } from '@/db/services/settings-progress'
import { initSettingsSync, pullCloudSettings, } from '@/db/services/settings-service'
import { EAR_ROOM_BESTS, FIRST_NOTE_BESTS_KEY, HARMONY_BESTS_KEY, HOME_NOTE_BESTS_KEY, LEAP_BESTS_KEY, } from '@/lib/ear-room-bests'
import { isLipBestTable, LIP_BESTS_KEY } from '@/lib/glide/lip-bests'
import { isNgBestTable, NG_BESTS_KEY } from '@/lib/glide/ng-bests'
import { isBestTable, LONG_NOTE_BESTS_KEY } from '@/lib/hold/hold-bests'
import { ECHO_BESTS_KEY, isEchoBestTable } from '@/lib/sequence/echo-bests'
import { createPersistedSignal } from '@/lib/storage'
import { isWarmUpDays, WARM_UP_DAYS_KEY } from '@/lib/warm-up-days'
import { isFirstNoteBestTable } from '@/stores/first-note-store'
import { isHarmonyBestTable } from '@/stores/harmony-store'
import { isHomeNoteBestTable } from '@/stores/home-note-store'
import { isLeapBestTable } from '@/stores/leap-store'

const ALL_WEB_BEST_KEYS = [
  LONG_NOTE_BESTS_KEY,
  ECHO_BESTS_KEY,
  NG_BESTS_KEY,
  LIP_BESTS_KEY,
  WARM_UP_DAYS_KEY,
  HOME_NOTE_BESTS_KEY,
  FIRST_NOTE_BESTS_KEY,
  LEAP_BESTS_KEY,
  HARMONY_BESTS_KEY,
] as const

const settle = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0))

let disposeSync: (() => void) | undefined

beforeEach(() => {
  localStorage.clear()
  state.userId = 'singer-a'
  state.signedIn = true
  state.rows = []
  state.updates = []
  state.creates = []
})

afterEach(() => {
  disposeSync?.()
  disposeSync = undefined
})

describe('exercise bests sync on the website (WEB_ROOMS without PREMIUM_EXERCISES)', () => {
  it('registers every exercise best table and warm-up days in MERGE_ON_PULL', () => {
    for (const key of ALL_WEB_BEST_KEYS) {
      expect(MERGE_ON_PULL[key], `${key} merge`).toBeTypeOf('function')
      expect(MERGE_DEFAULTS[key], `${key} default`).toBe(
        key === WARM_UP_DAYS_KEY ? '[]' : '{}',
      )
    }
    for (const { key, merge } of EAR_ROOM_BESTS) {
      expect(MERGE_ON_PULL[key]).toBe(merge)
    }
  })

  const twoDevices = [
    {
      name: 'Long note (longer hold, then steadier, per note)',
      key: LONG_NOTE_BESTS_KEY,
      validate: isBestTable,
      // Older phone beat the web on A3 (57); newer web beat the phone on C4 (60)
      // and tied on D4 (62) with better steadiness; each has a unique note.
      local: {
        57: { inBandSeconds: 12.0, steadiness: 95, at: 200 },
        60: { inBandSeconds: 18.5, steadiness: 70, at: 210 },
        62: { inBandSeconds: 10.02, steadiness: 91, at: 220 },
        64: { inBandSeconds: 7.0, steadiness: 80, at: 230 },
      },
      cloud: {
        57: { inBandSeconds: 20.0, steadiness: 80, at: 100 },
        60: { inBandSeconds: 14.0, steadiness: 99, at: 110 },
        62: { inBandSeconds: 10.04, steadiness: 84, at: 120 },
        65: { inBandSeconds: 9.0, steadiness: 75, at: 130 },
      },
      expected: {
        57: { inBandSeconds: 20.0, steadiness: 80, at: 100 },
        60: { inBandSeconds: 18.5, steadiness: 70, at: 210 },
        62: { inBandSeconds: 10.02, steadiness: 91, at: 220 },
        64: { inBandSeconds: 7.0, steadiness: 80, at: 230 },
        65: { inBandSeconds: 9.0, steadiness: 75, at: 130 },
      },
    },
    {
      name: 'Echo (more notes landed, then >= 1 point accuracy, per level)',
      key: ECHO_BESTS_KEY,
      validate: isEchoBestTable,
      local: {
        learning: { landed: 14, notes: 15, accuracy: 82, at: 200 },
        singer: { landed: 18, notes: 20, accuracy: 93, at: 210 },
      },
      cloud: {
        learning: { landed: 15, notes: 15, accuracy: 70, at: 100 },
        singer: { landed: 18, notes: 20, accuracy: 85, at: 110 },
        professional: { landed: 21, notes: 25, accuracy: 88, at: 120 },
      },
      expected: {
        learning: { landed: 15, notes: 15, accuracy: 70, at: 100 },
        singer: { landed: 18, notes: 20, accuracy: 93, at: 210 },
        professional: { landed: 21, notes: 25, accuracy: 88, at: 120 },
      },
    },
    {
      name: 'Ng slides (higher lit %, then fewer jumps, per level)',
      key: NG_BESTS_KEY,
      validate: isNgBestTable,
      local: {
        learning: { lit: 90, arches: 5, jumps: 2, at: 200 },
        singer: { lit: 88, arches: 4, jumps: 0, at: 210 },
      },
      cloud: {
        learning: { lit: 94, arches: 5, jumps: 3, at: 100 },
        singer: { lit: 88, arches: 4, jumps: 1, at: 110 },
        professional: { lit: 72, arches: 3, jumps: 2, at: 120 },
      },
      expected: {
        learning: { lit: 94, arches: 5, jumps: 3, at: 100 },
        singer: { lit: 88, arches: 4, jumps: 0, at: 210 },
        professional: { lit: 72, arches: 3, jumps: 2, at: 120 },
      },
    },
    {
      name: 'Lip roll (higher lit %, then fewer jumps, per level)',
      key: LIP_BESTS_KEY,
      validate: isLipBestTable,
      local: {
        learning: { lit: 85, arches: 3, jumps: 1, at: 200 },
        singer: { lit: 91, arches: 3, jumps: 1, at: 210 },
      },
      cloud: {
        learning: { lit: 85, arches: 3, jumps: 0, at: 100 },
        singer: { lit: 80, arches: 2, jumps: 0, at: 110 },
      },
      expected: {
        learning: { lit: 85, arches: 3, jumps: 0, at: 100 },
        singer: { lit: 91, arches: 3, jumps: 1, at: 210 },
      },
    },
    {
      name: 'Home note (more found, then faster seconds, per level)',
      key: HOME_NOTE_BESTS_KEY,
      validate: isHomeNoteBestTable,
      local: {
        learning: { found: 5, rounds: 6, seconds: 1.1, at: 200 },
        singer: { found: 6, rounds: 6, seconds: 1.4, at: 210 },
      },
      cloud: {
        learning: { found: 6, rounds: 6, seconds: 2.5, at: 100 },
        singer: { found: 6, rounds: 6, seconds: 1.9, at: 110 },
      },
      expected: {
        learning: { found: 6, rounds: 6, seconds: 2.5, at: 100 },
        singer: { found: 6, rounds: 6, seconds: 1.4, at: 210 },
      },
    },
    {
      name: 'First note (more onNote, then found, then closer cents, per level)',
      key: FIRST_NOTE_BESTS_KEY,
      validate: isFirstNoteBestTable,
      local: {
        learning: { onNote: 3, found: 6, rounds: 6, cents: 15, at: 200 },
        singer: { onNote: 4, found: 5, rounds: 6, cents: 12, at: 210 },
      },
      cloud: {
        learning: { onNote: 5, found: 5, rounds: 6, cents: 30, at: 100 },
        singer: { onNote: 4, found: 5, rounds: 6, cents: 24, at: 110 },
      },
      expected: {
        learning: { onNote: 5, found: 5, rounds: 6, cents: 30, at: 100 },
        singer: { onNote: 4, found: 5, rounds: 6, cents: 12, at: 210 },
      },
    },
    {
      name: 'Leap (more landed, then faster seconds, per level)',
      key: LEAP_BESTS_KEY,
      validate: isLeapBestTable,
      local: {
        learning: { landed: 6, rounds: 8, seconds: 1.0, at: 200 },
        professional: { landed: 7, rounds: 8, seconds: 1.2, at: 210 },
      },
      cloud: {
        learning: { landed: 7, rounds: 8, seconds: 2.0, at: 100 },
        professional: { landed: 7, rounds: 8, seconds: 1.5, at: 110 },
      },
      expected: {
        learning: { landed: 7, rounds: 8, seconds: 2.0, at: 100 },
        professional: { landed: 7, rounds: 8, seconds: 1.2, at: 210 },
      },
    },
    {
      name: 'Harmony (more lines inHarmony, then more notesLanded, per level)',
      key: HARMONY_BESTS_KEY,
      validate: isHarmonyBestTable,
      local: {
        learning: {
          inHarmony: 4,
          lines: 6,
          notesLanded: 28,
          notes: 30,
          at: 200,
        },
        singer: {
          inHarmony: 5,
          lines: 6,
          notesLanded: 27,
          notes: 30,
          at: 210,
        },
      },
      cloud: {
        learning: {
          inHarmony: 5,
          lines: 6,
          notesLanded: 25,
          notes: 30,
          at: 100,
        },
        singer: {
          inHarmony: 5,
          lines: 6,
          notesLanded: 26,
          notes: 30,
          at: 110,
        },
      },
      expected: {
        learning: {
          inHarmony: 5,
          lines: 6,
          notesLanded: 25,
          notes: 30,
          at: 100,
        },
        singer: {
          inHarmony: 5,
          lines: 6,
          notesLanded: 27,
          notes: 30,
          at: 210,
        },
      },
    },
    {
      name: 'Warm-up days (union of dates from both devices)',
      key: WARM_UP_DAYS_KEY,
      validate: isWarmUpDays,
      local: ['2026-12-24', '2026-12-26'],
      cloud: ['2026-12-23', '2026-12-25'],
      expected: ['2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26'],
    },
  ]

  it.each(twoDevices)(
    'merges $name on pull with what the singer has here, and stays readable',
    async ({ key, validate, local, cloud, expected }) => {
      // Arrange: this browser has the account's own table, and another device
      // wrote one of its own to the cloud.
      localStorage.setItem(
        `mp_sync_progress:${key}`,
        JSON.stringify({
          owner: 'singer-a',
          values: { 'account:singer-a': JSON.stringify(local) },
        }),
      )
      localStorage.setItem(key, JSON.stringify(local))
      state.rows = [
        { id: `r-${key}`, userId: 'u', key, value: JSON.stringify(cloud) },
      ]

      // Act
      await pullCloudSettings()
      await settle()

      // Assert: local and cloud both hold the merged table, no best regressed,
      // and the persisted JSON passes the existing validator (older builds can read it).
      const storedLocal = JSON.parse(localStorage.getItem(key) ?? 'null')
      expect(storedLocal).toEqual(expected)
      expect(validate(storedLocal)).toBe(true)

      const storedCloud = JSON.parse(state.rows[0]!.value)
      expect(storedCloud).toEqual(expected)
      expect(validate(storedCloud)).toBe(true)
    },
  )

  it.each(twoDevices)(
    'keeps $name of an older website out of an account with its own',
    async ({ key, local, cloud }) => {
      localStorage.setItem(key, JSON.stringify(local))
      state.rows = [
        { id: `r-${key}`, userId: 'u', key, value: JSON.stringify(cloud) },
      ]

      await pullCloudSettings()
      await settle()

      expect(JSON.parse(localStorage.getItem(key)!)).toEqual(cloud)
      expect(JSON.parse(state.rows[0]!.value)).toEqual(cloud)
    },
  )

  it('shows the days of an older website next to the account’s own, which alone are sent', async () => {
    localStorage.setItem(
      `mp_sync_progress:${WARM_UP_DAYS_KEY}`,
      JSON.stringify({
        owner: 'singer-a',
        values: { 'account:singer-a': '["2026-12-26"]' },
        unclaimed: {
          value: '["2026-12-24"]',
          hadOwn: { 'account:singer-a': false },
        },
      }),
    )

    await pullCloudSettings()
    await settle()

    const shown = JSON.parse(localStorage.getItem(WARM_UP_DAYS_KEY)!) as unknown
    expect(shown).toEqual(['2026-12-24', '2026-12-26'])
    expect(state.creates.at(-1)).toMatchObject({ value: '["2026-12-26"]' })
  })

  it('keeps another device best when the website pushes a newer run on another level', async () => {
    // Arrange: the phone already pushed a stronger Singer best to cloud while
    // this browser tab was open with an empty table.
    const phoneSinger = { landed: 19, notes: 20, accuracy: 94, at: 100 }
    const webLearning = { landed: 13, notes: 15, accuracy: 80, at: 200 }
    const webWorseSinger = { landed: 12, notes: 20, accuracy: 60, at: 201 }

    const [, setEcho] = createPersistedSignal<Record<string, unknown>>(
      ECHO_BESTS_KEY,
      {},
    )
    createRoot((dispose) => {
      disposeSync = dispose
      initSettingsSync()
    })
    await settle()

    // Phone uploads its best while this tab has not pulled again yet.
    state.rows = [
      {
        id: 'r-echo',
        userId: 'u',
        key: ECHO_BESTS_KEY,
        value: JSON.stringify({ singer: phoneSinger }),
      },
    ]

    // Act: website writes a newer table with a learning best and a worse singer entry.
    setEcho({ learning: webLearning, singer: webWorseSinger })
    // Trigger flush via pagehide (same path as closing/reloading the tab).
    window.dispatchEvent(new Event('pagehide'))
    await vi.waitFor(() => expect(state.updates.length).toBeGreaterThan(0))

    // Assert: the phone's better Singer best survives AND the web's Learning best lands.
    const merged = JSON.parse(state.rows[0]!.value) as Record<string, unknown>
    expect(merged).toEqual({
      learning: webLearning,
      singer: phoneSinger,
    })
    expect(JSON.parse(localStorage.getItem(ECHO_BESTS_KEY) ?? '{}')).toEqual({
      learning: webLearning,
      singer: phoneSinger,
    })
  })
})

describe('bests this browser already holds, next to an old owner stamp', () => {
  // The website stamped a device with the account that last merged the Ascent,
  // and never any exercise's bests: a stamp of somebody who once signed in
  // here says nothing about them.
  const best = { 60: { inBandSeconds: 9, steadiness: 80, at: 100 } }

  beforeEach(() => {
    localStorage.setItem('mp_sync_owner', 'somebody-earlier')
    localStorage.setItem(LONG_NOTE_BESTS_KEY, JSON.stringify(best))
  })

  it('stay with a visitor who is signed out', () => {
    state.signedIn = false
    activateProgress()

    expect(JSON.parse(localStorage.getItem(LONG_NOTE_BESTS_KEY)!)).toEqual(best)
  })

  it('stay with the account that is signed in now', async () => {
    createPersistedSignal<Record<string, unknown>>(LONG_NOTE_BESTS_KEY, {})
    await pullCloudSettings()

    expect(JSON.parse(localStorage.getItem(LONG_NOTE_BESTS_KEY)!)).toEqual(best)
  })
})

describe('native build without premium exercises keeps the fold intact', () => {
  it('leaves all nine keys out of MERGE_ON_PULL when PREMIUM_EXERCISES and WEB_ROOMS are both false', async () => {
    vi.resetModules()
    vi.doMock('@/lib/native-build', () => ({
      IS_NATIVE_BUILD: true,
      PREMIUM_EXERCISES: false,
      WEB_ROOMS: false,
      EAR_LAB_WITH_MERC: false,
    }))
    const progress = await import('@/db/services/settings-progress')
    for (const key of ALL_WEB_BEST_KEYS) {
      expect(progress.MERGE_ON_PULL[key]).toBeUndefined()
      expect(progress.MERGE_DEFAULTS[key]).toBeUndefined()
    }
    vi.doUnmock('@/lib/native-build')
  })
})
