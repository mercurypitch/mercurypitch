// ============================================================
// Runs, readings, Index runs and ratings follow the singer's account
// ============================================================
//
// Each phone here is its own app: its own modules (vi.resetModules), its
// own localStorage (swapped in when it is used) and its own sign-in. The
// account is one fake store that answers each singer with their own rows,
// as the worker does. A run sung on one phone has to be in the other
// phone's list after a sign-in, every shape the stores have ever written has
// to survive the trip, and one singer's runs must never reach another's
// account on a shared phone.
//
// Past the 600-line cap in docs/agent/TESTING.md: every case drives the
// one two-phone harness above (fake account, per-phone storage and module
// graph, sign-in and pull), and a split would copy it into each file.

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Settings from '@/db/services/settings-service'
import type * as EarLab from '@/stores/ear-lab-store'
import type * as History from '@/stores/exercise-history-store'

type Row = { id: string; userId: string; key: string; value: string }

const state = vi.hoisted(() => ({
  userId: 'device-1',
  deviceId: 'device-1',
  provider: null as string | null,
  valid: false,
  version: 0,
  token: null as string | null,
  earLab: true,
  offline: false,
  rows: [] as Row[],
  writes: [] as Row[],
  /** Runs just before a write lands: another phone's write in between. */
  beforeWrite: undefined as (() => void) | undefined,
}))

vi.mock('@/lib/defaults', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  API_BASE_URL: 'https://api.test',
}))
// Read when each phone loads its modules: a build with or without the Ear
// Lab with Merc (the web and a test build have it). A getter, because the
// mock's module object outlives vi.resetModules.
vi.mock('@/lib/native-build', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  get EAR_LAB_WITH_MERC() {
    return state.earLab
  },
}))
vi.mock('@/db/services/auth-service', () => ({
  hasValidToken: () => state.valid,
  hasUpgradedAccount: () => state.valid && state.provider === 'password',
  storedTokenProvider: () => state.provider,
  isRegisteredProvider: (provider: string | null | undefined) =>
    provider != null && provider !== 'anonymous',
  currentAccountId: () => (state.token === null ? null : state.userId),
}))
vi.mock('@/db/services/user-service', () => ({
  getUserId: () => state.userId,
  getDeviceId: () => state.deviceId,
  authVersion: () => state.version,
  getAuthToken: () => state.token,
}))
// The account. Only settings rows live here; every other table a run
// touches is someone else's test.
vi.mock('@/db', () => {
  const settings = {
    findAll: async (options?: {
      where?: { key?: string }
      throwOnError?: boolean
    }) => {
      if (state.offline) {
        if (options?.throwOnError === true) throw new Error('offline read')
        return []
      }
      return state.rows
        .filter(
          (row) =>
            row.userId === state.userId &&
            (options?.where?.key === undefined ||
              row.key === options.where.key),
        )
        .map((row) => ({ ...row }))
    },
    update: async (id: string, patch: { value: string }) => {
      if (state.offline) throw new Error('offline write')
      const row = state.rows.find(
        (candidate) => candidate.id === id && candidate.userId === state.userId,
      )
      if (row === undefined) throw new Error('foreign row')
      const landing = state.beforeWrite
      state.beforeWrite = undefined
      landing?.()
      row.value = patch.value
      state.writes.push({ ...row })
    },
    create: async (input: { key: string; value: string }) => {
      if (state.offline) throw new Error('offline write')
      const row = {
        ...input,
        userId: state.userId,
        id: `row-${state.rows.length}`,
      }
      state.rows.push(row)
      state.writes.push({ ...row })
      return row
    },
  }
  const elsewhere = {
    findAll: async () => [],
    findById: async () => null,
    create: async (input: unknown) => input,
    update: async () => undefined,
  }
  return {
    getDb: async () => ({
      getRepository: (name: string) =>
        name === 'userSettings' ? settings : elsewhere,
    }),
  }
})
// What a finished run fans out to besides its list.
vi.mock('@/db/services/session-service', () => ({
  saveSessionRecord: async () => null,
  creditPracticeTime: async () => undefined,
}))
vi.mock('@/db/services/badge-grant-engine', () => ({
  checkAndGrantBadges: async () => undefined,
}))
vi.mock('@/db/services/practice-minutes', () => ({
  addScoredMs: async () => undefined,
}))
vi.mock('@/features/challenges/challenge-attempt', () => ({
  recordChallengeAttempt: async () => false,
}))
vi.mock('@/features/challenges/weekly-attempt', () => ({
  recordWeeklyAttempt: async () => false,
}))
vi.mock('@/features/routines/use-daily-routine', () => ({
  autoAdvanceRoutineSegment: () => undefined,
}))
vi.mock('@/stores/usage-store', () => ({
  recordCompletion: () => undefined,
  recordActivity: () => undefined,
}))
vi.mock('@/stores/free-taste-store', () => ({
  noteTasteRun: () => undefined,
}))

const RUNS = 'mercurypitch_exercise_history'
const READINGS = 'mercurypitch_ear_readings'
const INDEX_RUNS = 'mercurypitch_ear_calibrations'
const RATINGS = 'mercurypitch_ear_ratings'

const T0 = Date.UTC(2026, 11, 14, 9, 0)
const MINUTE = 60_000

type App = typeof Settings & typeof History & typeof EarLab

interface Auth {
  userId: string
  provider: string | null
  token: string | null
  valid: boolean
  version: number
}

interface Phone {
  deviceId: string
  auth: Auth
  storage: Record<string, string>
  app?: App
  dispose?: () => void
}

const signedOut = (deviceId: string): Auth => ({
  userId: deviceId,
  provider: null,
  token: null,
  valid: false,
  version: 0,
})

let phones: Phone[] = []
let current: Phone | null = null

function phone(deviceId: string, storage: Record<string, string> = {}): Phone {
  const made = { deviceId, auth: signedOut(deviceId), storage }
  phones.push(made)
  return made
}

function snapshot(): Record<string, string> {
  const out: Record<string, string> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)!
    out[key] = localStorage.getItem(key)!
  }
  return out
}

/** Put this phone in the singer's hand: its storage, its sign-in. */
function use(target: Phone): App {
  if (current !== null && current !== target) current.storage = snapshot()
  if (current !== target) {
    localStorage.clear()
    for (const [key, value] of Object.entries(target.storage))
      localStorage.setItem(key, value)
    current = target
  }
  Object.assign(state, {
    userId: target.auth.userId,
    deviceId: target.deviceId,
    provider: target.auth.provider,
    token: target.auth.token,
    valid: target.auth.valid,
    version: target.auth.version,
  })
  return target.app!
}

const settle = async (): Promise<void> => {
  await vi.advanceTimersByTimeAsync(0)
}
/** Past the push debounce, so every write-through has landed. */
const flush = async (): Promise<void> => {
  await vi.advanceTimersByTimeAsync(1500)
  await settle()
}

/** Starts this phone's app, as a launch does, and waits for its pull. */
async function boot(target: Phone): Promise<App> {
  target.dispose?.()
  use(target)
  vi.resetModules()
  const settings = await import('@/db/services/settings-service')
  const history = await import('@/stores/exercise-history-store')
  const ear = await import('@/stores/ear-lab-store')
  createRoot((dispose) => {
    target.dispose = dispose
    settings.initSettingsSync()
  })
  target.app = { ...settings, ...history, ...ear }
  await settle()
  await flush()
  return target.app
}

/** A sign-in on this phone, and the pull it starts. */
async function signIn(target: Phone, account: string): Promise<void> {
  target.auth = {
    userId: account,
    provider: 'password',
    token: `${account}@${target.deviceId}`,
    valid: true,
    version: target.auth.version + 1,
  }
  const app = use(target)
  await app.pullCloudSettings()
  await flush()
}

async function signOut(target: Phone): Promise<void> {
  target.auth = {
    ...signedOut(target.deviceId),
    version: target.auth.version + 1,
  }
  const app = use(target)
  await app.pullCloudSettings()
  await flush()
}

function accountList(owner: string, key: string): unknown[] | undefined {
  const row = state.rows.find((r) => r.userId === owner && r.key === key)
  return row === undefined ? undefined : (JSON.parse(row.value) as unknown[])
}

function runAt(minute: number, type = 'pitch-hold') {
  return {
    type: type as never,
    score: 70 + (minute % 30),
    metrics: { avgAccuracy: 70, holdTime: 3.5, zonePercent: 64 },
    completedAt: T0 + minute * MINUTE,
  }
}

const times = (entries: readonly unknown[] | undefined): number[] =>
  (entries ?? []).map((e) => (e as { completedAt: number }).completedAt)

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(T0)
  localStorage.clear()
  phones = []
  current = null
  Object.assign(state, {
    userId: 'device-1',
    deviceId: 'device-1',
    provider: null,
    valid: false,
    version: 0,
    token: null,
    earLab: true,
    offline: false,
    rows: [],
    writes: [],
    beforeWrite: undefined,
  })
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(async () => {
  for (const one of phones) one.dispose?.()
  await settle()
  localStorage.clear()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

// ── Two phones, one account ────────────────────────────────────────

describe('a second phone', () => {
  it('a run on one phone is in the list on a second phone after sign-in', async () => {
    // Arrange: Ana sings a run on her phone.
    const first = phone('phone-1')
    await boot(first)
    await signIn(first, 'ana')
    use(first).recordExerciseResult(runAt(1))
    await flush()
    const tablet = phone('tablet')
    await boot(tablet)

    // Act
    await signIn(tablet, 'ana')

    // Assert
    expect(times(use(tablet).exerciseHistory())).toEqual([T0 + 1 * MINUTE])
  })

  it('readings and Index runs come back on a second phone', async () => {
    const first = phone('phone-1')
    await boot(first)
    await signIn(first, 'ana')
    const app = use(first)
    app.recordThresholdReading({
      drillId: 'the-grid',
      value: 22.5,
      spread: 4,
      tracks: 1,
      source: 'practice',
      provisional: false,
    })
    vi.setSystemTime(T0 + MINUTE)
    app.completeCalibrationRun([{ drillId: 'hairline', value: 9.5, spread: 1 }])
    await flush()
    const readings = app.thresholdHistory('the-grid')
    const index = app.calibrationHistory()

    const tablet = phone('tablet')
    await boot(tablet)
    await signIn(tablet, 'ana')

    expect(use(tablet).thresholdHistory('the-grid')).toEqual(readings)
    expect(use(tablet).thresholdHistory('hairline')).toHaveLength(1)
    expect(use(tablet).calibrationHistory()).toEqual(index)
  })

  it('two phones that both practised end with the same list, and the account learns it', async () => {
    // Arrange: the tablet sang offline; the phone sang online.
    const tablet = phone('tablet')
    await boot(tablet)
    await signIn(tablet, 'ana')
    state.offline = true
    use(tablet).recordExerciseResult(runAt(2, 'siren'))
    await flush()
    state.offline = false
    const first = phone('phone-1')
    await boot(first)
    await signIn(first, 'ana')
    use(first).recordExerciseResult(runAt(3))
    await flush()

    // Act: each opens the app again.
    await boot(tablet)
    await boot(first)

    // Assert
    const both = [T0 + 3 * MINUTE, T0 + 2 * MINUTE]
    expect(times(use(first).exerciseHistory())).toEqual(both)
    expect(times(use(tablet).exerciseHistory())).toEqual(both)
    expect(times(accountList('ana', RUNS))).toEqual(both)
  })

  it('a push merges with the account row before it writes', async () => {
    const first = phone('phone-1')
    await boot(first)
    await signIn(first, 'ana')
    use(first).recordExerciseResult(runAt(1))
    await flush()
    // The tablet's run lands on the account while this phone holds its own.
    const row = state.rows.find((r) => r.key === RUNS)!
    row.value = JSON.stringify([
      { ...runAt(4, 'vibrato'), scoringVersion: 1 },
      ...(JSON.parse(row.value) as unknown[]),
    ])

    use(first).recordExerciseResult(runAt(6))
    await flush()

    const want = [T0 + 6 * MINUTE, T0 + 4 * MINUTE, T0 + 1 * MINUTE]
    expect(times(accountList('ana', RUNS))).toEqual(want)
    expect(times(use(first).exerciseHistory())).toEqual(want)
  })

  it('the ratings come back, per drill the one with more answers behind it', async () => {
    const answer = (app: App, drillId: string, correct: boolean) =>
      app.recordIdentificationAnswer({
        drillId,
        itemId: `${drillId}:1`,
        itemDifficulty: { rating: 1200, attempts: 200 },
        correct,
        guessRate: 0.25,
        expected: '1',
        answered: correct ? '1' : '2',
      })
    const first = phone('phone-1')
    await boot(first)
    await signIn(first, 'ana')
    for (let i = 0; i < 12; i++) answer(use(first), 'home', true)
    answer(use(first), 'leap', false)
    await flush()
    const tablet = phone('tablet')
    await boot(tablet)
    // Signed out on the tablet: answers of its own, kept as a guest's.
    for (let i = 0; i < 3; i++) answer(use(tablet), 'home', false)
    for (let i = 0; i < 5; i++) answer(use(tablet), 'leap', true)

    await signIn(tablet, 'ana')

    const ratings = use(tablet).earPlayerRating
    expect(ratings('home').attempts).toBe(12)
    expect(ratings('leap').attempts).toBe(5)
    const account = JSON.parse(
      state.rows.find((r) => r.key === RATINGS)!.value,
    ) as Record<string, { attempts: number }>
    expect(account.home.attempts).toBe(12)
    expect(account.leap.attempts).toBe(5)
  })
})

// ── A shared phone ─────────────────────────────────────────────────

describe('a phone more than one singer uses', () => {
  it('guest runs join the first account that signs in on this phone, once', async () => {
    const shared = phone('shared')
    await boot(shared)
    use(shared).recordExerciseResult(runAt(1))
    await flush()

    await signIn(shared, 'ana')
    await signOut(shared)
    await signIn(shared, 'bea')

    expect(times(accountList('ana', RUNS))).toEqual([T0 + 1 * MINUTE])
    expect(accountList('bea', RUNS)).toBeUndefined()
    expect(times(use(shared).exerciseHistory())).toEqual([])
  })

  it("never folds another singer's runs into this account", async () => {
    const shared = phone('shared')
    await boot(shared)
    await signIn(shared, 'ana')
    use(shared).recordExerciseResult(runAt(1))
    await flush()

    await signIn(shared, 'bea')
    use(shared).recordExerciseResult(runAt(2, 'siren'))
    await flush()

    expect(times(use(shared).exerciseHistory())).toEqual([T0 + 2 * MINUTE])
    expect(times(accountList('bea', RUNS))).toEqual([T0 + 2 * MINUTE])
    await signIn(shared, 'ana')
    expect(times(use(shared).exerciseHistory())).toEqual([T0 + 1 * MINUTE])
    expect(times(accountList('ana', RUNS))).toEqual([T0 + 1 * MINUTE])
  })

  it("signing out shows the guest list, not the account's", async () => {
    const shared = phone('shared')
    await boot(shared)
    await signIn(shared, 'ana')
    use(shared).recordExerciseResult(runAt(1))
    await flush()

    await signOut(shared)
    use(shared).recordExerciseResult(runAt(3, 'siren'))

    expect(times(use(shared).exerciseHistory())).toEqual([T0 + 3 * MINUTE])
    expect(times(accountList('ana', RUNS))).toEqual([T0 + 1 * MINUTE])
  })
})

// ── The first launch with sync, on a phone that already holds lists ────

/** A run as a phone kept one before sync, with eight metrics. */
function keptRun(i: number, metrics = 8) {
  return {
    type: i % 2 === 0 ? 'pitch-hold' : 'scale-runner',
    score: 60 + (i % 40),
    metrics: Object.fromEntries(
      Array.from({ length: metrics }, (_, m) => [`metric${m}`, m * 3.25 + i]),
    ),
    completedAt: T0 - (i + 1) * 3_600_000,
    // The older half predates the scoring version: the first stored shape.
    ...(i < 50 ? { scoringVersion: 1 } : {}),
  }
}

describe('the first launch with sync, on a phone that already holds lists', () => {
  it('a 60-run list still goes up; one over 64 KiB does not', async () => {
    const sixty = JSON.stringify(
      Array.from({ length: 60 }, (_, i) => keptRun(i)),
    )
    const huge = JSON.stringify(
      Array.from({ length: 100 }, (_, i) => keptRun(i, 40)),
    )
    expect(sixty.length).toBeGreaterThan(8 * 1024)
    expect(huge.length).toBeGreaterThan(64 * 1024)
    const small = phone('phone-1', { [RUNS]: sixty })
    small.auth = {
      ...small.auth,
      userId: 'ana',
      provider: 'password',
      token: 'ana@1',
      valid: true,
    }
    const big = phone('phone-2', { [RUNS]: huge })
    big.auth = {
      ...big.auth,
      userId: 'bea',
      provider: 'password',
      token: 'bea@2',
      valid: true,
    }

    await boot(small)
    await boot(big)

    expect(accountList('ana', RUNS)).toHaveLength(60)
    expect(accountList('bea', RUNS)).toBeUndefined()
    expect(use(big).exerciseHistory()).toHaveLength(100)
  })

  it('a list saved before sync stays with the singer signed in now, whatever an old owner stamp says', async () => {
    // Zoe signed in on this phone months ago and left the old global stamp;
    // the hundred runs here are the phone's, sung before sync existed.
    const hundred = JSON.stringify(
      Array.from({ length: 100 }, (_, i) => keptRun(i)),
    )
    const shared = phone('shared', { [RUNS]: hundred, mp_sync_owner: 'zoe' })
    shared.auth = {
      ...shared.auth,
      userId: 'ana',
      provider: 'password',
      token: 'ana@s',
      valid: true,
    }

    await boot(shared)

    expect(use(shared).exerciseHistory()).toEqual(JSON.parse(hundred))
    expect(accountList('ana', RUNS)).toEqual(JSON.parse(hundred))
    expect(accountList('zoe', RUNS)).toBeUndefined()
  })

  it('a guest keeps a list saved before sync, whatever an old owner stamp says', async () => {
    const readings = JSON.stringify([
      {
        drillId: 'hairline',
        value: 14,
        spread: 3,
        tracks: 1,
        source: 'practice',
        at: T0 - MINUTE,
      },
    ])
    const shared = phone('shared', {
      [READINGS]: readings,
      mp_sync_owner: 'zoe',
    })

    await boot(shared)

    expect(use(shared).thresholdHistory('hairline')).toHaveLength(1)
    await signIn(shared, 'ana')
    expect(accountList('ana', READINGS)).toHaveLength(1)
  })

  it('a build without the Ear Lab syncs only the run list', async () => {
    state.earLab = false
    const first = phone('phone-1')
    await boot(first)
    await signIn(first, 'ana')
    state.rows.push({
      id: 'tablet-readings',
      userId: 'ana',
      key: READINGS,
      value: JSON.stringify([
        {
          drillId: 'drift',
          value: 3,
          spread: 1,
          tracks: 1,
          source: 'practice',
          at: T0 - MINUTE,
        },
      ]),
    })
    const app = use(first)
    app.recordExerciseResult(runAt(1))
    app.recordThresholdReading({
      drillId: 'hairline',
      value: 12,
      spread: 2,
      tracks: 1,
      source: 'practice',
    })
    await flush()

    await boot(first)

    expect(state.rows.map((r) => r.key).sort()).toEqual([READINGS, RUNS])
    expect(accountList('ana', READINGS)).toHaveLength(1)
    expect(use(first).thresholdHistory('drift')).toEqual([])
    expect(use(first).thresholdHistory('hairline')).toHaveLength(1)
  })
})

// ── Every shape the stores have written, through two phones ──────────

describe('every stored shape, through the account and back', () => {
  it('reaches a second phone field for field, and stays on the first', async () => {
    // Shapes from the stores' git history: see src/lib/practice-lists.test.ts.
    const runs = [
      {
        type: 'long-note-lantern',
        score: 77,
        metrics: { inBandSeconds: 6.5 },
        completedAt: T0 - 1 * MINUTE,
        scoringVersion: 1,
      },
      {
        type: 'note-reading',
        score: 70,
        metrics: {},
        completedAt: T0 - 2 * MINUTE,
        scoringVersion: 1,
      },
      {
        type: 'vibrato',
        score: null,
        metrics: {},
        completedAt: T0 - 3 * MINUTE,
        scoringVersion: 1,
      },
      {
        type: 'siren',
        score: 0,
        metrics: { glideAccuracy: null, jumps: 3 },
        completedAt: T0 - 4 * MINUTE,
        scoringVersion: 2,
      },
      {
        type: 'scale-runner',
        score: 40,
        metrics: { stoppedEarly: 1, avgAccuracy: 40 },
        completedAt: T0 - 5 * MINUTE,
        scoringVersion: 2,
      },
      {
        type: 'arpeggio-jumper',
        score: 91,
        metrics: { avgAccuracy: 91 },
        completedAt: T0 - 6 * MINUTE,
        scoringVersion: 2,
      },
      {
        type: 'pitch-hold',
        score: 82,
        metrics: { avgAccuracy: 82, holdTime: 4.2 },
        completedAt: T0 - 7 * MINUTE,
      },
    ]
    const readings = [
      {
        drillId: 'colour',
        value: null,
        spread: null,
        tracks: 1,
        source: 'practice',
        provisional: true,
        at: T0 - 1 * MINUTE,
      },
      {
        drillId: 'hairline',
        value: 9.5,
        spread: 1.2,
        tracks: 3,
        source: 'calibration',
        at: T0 - 2 * MINUTE,
      },
      {
        drillId: 'drift',
        value: 3.1,
        spread: 0.6,
        tracks: 1,
        source: 'practice',
        provisional: false,
        at: T0 - 3 * MINUTE,
      },
      {
        drillId: 'the-grid',
        value: 22.5,
        spread: 4,
        tracks: 1,
        source: 'practice',
        provisional: true,
        at: T0 - 4 * MINUTE,
      },
      {
        drillId: 'hairline',
        value: 14,
        spread: 3,
        tracks: 1,
        source: 'practice',
        at: T0 - 5 * MINUTE,
      },
    ]
    const indexRuns = [
      {
        at: T0 - 1 * MINUTE,
        index: 433,
        parts: { resolution: null, shape: 520 },
        readings: [{ drillId: 'span', value: 6, spread: 0.5 }],
      },
      { at: T0 - 2 * MINUTE, index: 0, parts: {}, readings: [] },
      {
        at: T0 - 3 * MINUTE,
        index: 512,
        parts: { resolution: 610, time: 480 },
        readings: [{ drillId: 'hairline', value: 9.5, spread: 1.2 }],
      },
    ]
    const ratings = {
      home: { rating: 1312.5, attempts: 42 },
      leap: { rating: 1150, attempts: 8 },
    }
    const first = phone('phone-1', {
      [RUNS]: JSON.stringify(runs),
      [READINGS]: JSON.stringify(readings),
      [INDEX_RUNS]: JSON.stringify(indexRuns),
      [RATINGS]: JSON.stringify(ratings),
    })
    first.auth = {
      ...first.auth,
      userId: 'ana',
      provider: 'password',
      token: 'ana@1',
      valid: true,
    }
    await boot(first)
    const tablet = phone('tablet')
    await boot(tablet)
    await signIn(tablet, 'ana')

    // Act: the tablet sings, and the first phone opens again.
    use(tablet).recordExerciseResult(runAt(1))
    await flush()
    await boot(first)

    // Assert: every entry, field for field, on both phones and the account.
    for (const target of [first, tablet]) {
      const app = use(target)
      expect(app.exerciseHistory().slice(1)).toEqual(runs)
      expect(JSON.parse(localStorage.getItem(READINGS)!)).toEqual(readings)
      expect(app.calibrationHistory()).toEqual(indexRuns)
      expect(app.earPlayerRating('home')).toEqual(ratings.home)
    }
    expect(accountList('ana', RUNS)?.slice(1)).toEqual(runs)
    expect(accountList('ana', READINGS)).toEqual(readings)
    expect(accountList('ana', INDEX_RUNS)).toEqual(indexRuns)
  })
})

// ── The same-second gap ────────────────────────────────────────────

describe('two phones pushing in the same second', () => {
  /** Two phones with Ana's account, each with a run the other lacks. */
  async function race() {
    const first = phone('phone-1')
    await boot(first)
    await signIn(first, 'ana')
    const tablet = phone('tablet')
    await boot(tablet)
    await signIn(tablet, 'ana')
    // The tablet's push reads the row and writes its run...
    use(tablet).recordExerciseResult(runAt(1, 'siren'))
    await flush()
    const row = state.rows.find((r) => r.key === RUNS)!
    const tabletWrote = row.value
    // ...while the phone had read the row as it stood before that write,
    // so the tablet's write lands between the phone's read and its write.
    row.value = '[]'
    state.beforeWrite = () => {
      row.value = tabletWrote
    }
    use(first).recordExerciseResult(runAt(1))
    await flush()
    return { first, tablet }
  }

  it("can leave one phone's run off the account for now", async () => {
    const { tablet } = await race()

    expect(accountList('ana', RUNS)).toEqual([
      expect.objectContaining({ type: 'pitch-hold', completedAt: T0 + MINUTE }),
    ])
    expect(use(tablet).exerciseHistory()).toEqual([
      expect.objectContaining({ type: 'siren', completedAt: T0 + MINUTE }),
    ])
  })

  it('puts that run on the account with its phone’s next push', async () => {
    const { tablet } = await race()

    use(tablet).recordExerciseResult(runAt(2))
    await flush()

    expect(
      accountList('ana', RUNS)?.map((e) => {
        const r = e as { type: string; completedAt: number }
        return `${r.type}@${(r.completedAt - T0) / MINUTE}`
      }),
    ).toEqual(['pitch-hold@2', 'pitch-hold@1', 'siren@1'])
  })
})

// ── A rated run the singer ends with Close ─────────────────────────

describe('a rated Ear Lab run', () => {
  const answer = (app: App) =>
    app.recordIdentificationAnswer({
      drillId: 'home',
      itemId: 'home:1',
      itemDifficulty: { rating: 1200, attempts: 200 },
      correct: true,
      guessRate: 0.25,
      expected: '1',
      answered: '1',
    })

  it('ended with Close keeps its answers off the account', async () => {
    const first = phone('phone-1')
    await boot(first)
    await signIn(first, 'ana')
    answer(use(first))
    await flush()
    const before = use(first).earPlayerRating('home')
    const app = use(first)
    const mark = app.markRatedRun('home')
    // Answers come seconds apart, so each write's push would be due.
    for (let i = 0; i < 4; i++) {
      answer(app)
      await flush()
    }

    app.rollBackRatedRun(mark)
    app.settleRatedRun(mark)
    await flush()

    expect(app.earPlayerRating('home')).toEqual(before)
    const account = JSON.parse(
      state.rows.find((r) => r.key === RATINGS)!.value,
    ) as Record<string, unknown>
    expect(account.home).toEqual(before)
  })

  it('ended with Close lets go first and still keeps the answers off', async () => {
    // The rooms' Close runs dispose(), which lets go of the hold, and puts
    // the answers back right after, in the same call. Letting go only
    // schedules the push, so the answers are back before it goes.
    const first = phone('phone-1')
    await boot(first)
    await signIn(first, 'ana')
    answer(use(first))
    await flush()
    const before = use(first).earPlayerRating('home')
    const app = use(first)
    const mark = app.markRatedRun('home')
    for (let i = 0; i < 4; i++) {
      answer(app)
      await flush()
    }

    app.settleRatedRun(mark)
    app.rollBackRatedRun(mark)
    await flush()

    const account = JSON.parse(
      state.rows.find((r) => r.key === RATINGS)!.value,
    ) as Record<string, unknown>
    expect(account.home).toEqual(before)
  })

  it('run to its end puts its rating on the account', async () => {
    const first = phone('phone-1')
    await boot(first)
    await signIn(first, 'ana')
    const app = use(first)
    const mark = app.markRatedRun('home')
    for (let i = 0; i < 4; i++) {
      answer(app)
      await flush()
    }

    app.settleRatedRun(mark)
    await flush()

    const account = JSON.parse(
      state.rows.find((r) => r.key === RATINGS)!.value,
    ) as Record<string, { attempts: number }>
    expect(account.home.attempts).toBe(4)
  })
})
