// ============================================================
// After a reset, the settings stay at their defaults
// ============================================================
//
// REQ-SET-023. With an account, the reset lasted until the page had loaded
// again: the first pull found the theme gone from this device and the old one
// still on the account, and put it back, with every other setting. The two
// resets are run here as the buttons run them, and the page after them is a
// new one with the same storage.

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

interface Row {
  id: string
  userId: string
  key: string
  value: string
  updatedAt: string
}
const state = vi.hoisted(() => ({
  account: 'singer-a' as string | null,
  version: 0,
  rows: [] as Row[],
  writes: 0,
  offline: false,
  now: '2026-12-20T10:00:00.000Z',
}))
vi.mock('@/lib/defaults', async (original) => ({
  ...(await original<object>()),
  API_BASE_URL: 'https://api.test',
}))
vi.mock('@/db/services/user-activity-service', () => ({
  recordActivity: vi.fn(),
}))
vi.mock('@/db/services/auth-service', async (original) => ({
  ...(await original<object>()),
  hasValidToken: () => state.account !== null,
  storedTokenProvider: () => (state.account === null ? null : 'password'),
  currentAccountId: () => state.account,
}))
vi.mock('@/db/services/user-service', async (original) => ({
  ...(await original<object>()),
  authVersion: () => state.version,
  getUserId: () => state.account ?? 'device-1',
  getDeviceId: () => 'device-1',
  getAuthToken: () => state.account,
}))
vi.mock('@/db', async (original) => ({
  ...(await original<object>()),
  getDb: async () => ({
    getRepository: () => ({
      findAll: async (options?: { where?: { key?: string } }) => {
        if (state.offline) throw new Error('offline')
        return state.rows
          .filter(
            (row) =>
              row.userId === state.account &&
              (options?.where?.key === undefined ||
                row.key === options.where.key),
          )
          .map((row) => ({ ...row }))
      },
      // The server stamps the time, on both.
      update: async (id: string, patch: { value: string }) => {
        state.writes++
        const row = state.rows.find((r) => r.id === id)!
        Object.assign(row, patch, { updatedAt: state.now })
      },
      create: async (row: { key: string; value: string }) => {
        state.writes++
        onAccount(state.account!, row.key, row.value, state.now)
      },
    }),
  }),
}))

const THEME = 'pitchperfect_theme'
const BPM = 'pitchperfect_bpm'
const SCALES = 'pitchperfect_custom_scales'
const PATH = 'mp_path_progress'
const SOUND = 'pitchperfect_adsr'
const DEFAULT_SOUND = { attack: 10, release: 200 }

function onAccount(
  userId: string,
  key: string,
  value: string,
  updatedAt = '2026-12-01T10:00:00.000Z',
): void {
  const row = state.rows.find((r) => r.userId === userId && r.key === key)
  if (row !== undefined) Object.assign(row, { value, updatedAt })
  else
    state.rows.push({ id: `${userId}-${key}`, userId, key, value, updatedAt })
}

let leave: (() => void) | undefined

/** A page that loads, on the storage the last one left. */
async function load() {
  leave?.()
  vi.resetModules()
  const sync = await import('@/db/services/settings-service')
  const { createPersistedSignal } = await import('@/lib/storage')
  return createRoot((dispose) => {
    leave = dispose
    const [theme, setTheme] = createPersistedSignal<string>(THEME, 'dark')
    const [sound, setSound] = createPersistedSignal(SOUND, DEFAULT_SOUND)
    sync.initSettingsSync()
    return { theme, setTheme, sound, setSound, pull: sync.pullCloudSettings }
  })
}
/** Another account signs in, or none, on the same page. */
const signIn = (account: string | null): void => {
  state.account = account
  state.version++
}

const RESETS = {
  'Clear Settings & Practice': async () => {
    const { resetAppData } = await import('@/lib/reset-app-data')
    await resetAppData('settings')
  },
  'Reset App Data on the crash screen': async () => {
    const { hardResetAppData } = await import('@/components/CrashModal')
    await hardResetAppData({ reload: () => undefined })
  },
}

beforeEach(() => {
  // This device's clock, which the reset is dated by.
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(state.now) })
  localStorage.clear()
  Object.assign(state, {
    account: 'singer-a',
    version: 0,
    rows: [],
    writes: 0,
    offline: false,
  })
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  onAccount('singer-a', THEME, 'light', '2026-12-10T10:00:00.000Z')
  onAccount('singer-a', BPM, '144')
})
afterEach(() => {
  leave?.()
  leave = undefined
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe.each(Object.entries(RESETS))('after %s', (_name, reset) => {
  it('the account does not bring the old settings back', async () => {
    const before = await load()
    await before.pull()
    expect(before.theme()).toBe('light')

    await reset()
    const after = await load()
    await after.pull()
    await after.pull()

    expect(after.theme()).toBe('dark')
    expect(localStorage.getItem(THEME)).toBeNull()
    expect(localStorage.getItem(BPM)).toBeNull()
    // And no later visit does either.
    const later = await load()
    await later.pull()
    expect(later.theme()).toBe('dark')
  })

  it('the account itself keeps them, for the other devices', async () => {
    await reset()
    await (await load()).pull()
    expect(state.writes).toBe(0)
    expect(state.rows.map((row) => row.value)).toEqual(['light', '144'])
  })

  it('a setting changed later, on any device, arrives', async () => {
    await reset()
    await (await load()).pull()

    onAccount('singer-a', THEME, 'light', '2026-12-21T10:00:00.000Z')
    const page = await load()
    await page.pull()

    expect(page.theme()).toBe('light')
    expect(localStorage.getItem(BPM)).toBeNull()
  })

  it('counts from the first sync that succeeds', async () => {
    await reset()
    state.offline = true
    await (await load()).pull()
    state.offline = false
    const page = await load()
    await page.pull()
    expect(page.theme()).toBe('dark')
  })

  it('a setting changed elsewhere before that first sync arrives', async () => {
    // This device was offline for a day after its reset.
    await reset()
    onAccount('singer-a', THEME, 'light', '2026-12-21T10:00:00.000Z')
    const page = await load()
    await page.pull()
    expect(page.theme()).toBe('light')
    expect(localStorage.getItem(BPM)).toBeNull()
  })

  it('a setting on its way at the reset, or a clock a little behind, brings nothing back', async () => {
    await reset()
    onAccount('singer-a', THEME, 'light', '2026-12-20T10:04:00.000Z')
    const page = await load()
    await page.pull()
    await page.pull()
    expect(page.theme()).toBe('dark')
  })

  it('a clock that is a day ahead costs nothing after the first sync', async () => {
    vi.setSystemTime('2026-12-21T10:00:00.000Z')
    await reset()
    await (await load()).pull()
    onAccount('singer-a', THEME, 'light', '2026-12-20T11:00:00.000Z')
    const page = await load()
    await page.pull()
    expect(page.theme()).toBe('light')
    expect(localStorage.getItem(BPM)).toBeNull()
  })

  it('settings stored as one go to the account together, as they are here', async () => {
    onAccount('singer-a', SOUND, JSON.stringify({ attack: 99, release: 99 }))
    await reset()
    const page = await load()
    await page.pull()
    expect(page.sound()).toEqual(DEFAULT_SOUND)

    page.setSound((now) => ({ ...now, attack: 20 }))
    await vi.waitFor(() => expect(state.writes).toBe(1), { timeout: 4000 })
    const row = state.rows.find(({ key }) => key === SOUND)!
    expect(JSON.parse(row.value)).toEqual({ attack: 20, release: 200 })
    await page.pull()
    expect(page.sound()).toEqual({ attack: 20, release: 200 })
  })

  it('what the singer made or earned comes back', async () => {
    // A scale, for the first new one would replace the account's list with
    // itself, and a path, which merges.
    const scales = JSON.stringify([{ id: 'mine', name: 'Mine' }])
    onAccount('singer-a', SCALES, scales)
    const path = {
      pathId: 'ascent-foundations',
      startedAt: '2026-08-01T00:00:00.000Z',
      currentWeek: 1,
      weekDays: { 1: ['a-day'] },
      completedWeeks: [],
    }
    onAccount('singer-a', PATH, JSON.stringify(path))
    // Bests, which this build writes and has no merge for, as the website.
    const bests = JSON.stringify({ '1': { stars: 15, outOf: 15 } })
    onAccount('singer-a', 'pitchperfect_echo_stars_bests', bests)
    await reset()
    await (await load()).pull()
    expect(localStorage.getItem('pitchperfect_echo_stars_bests')).toBe(bests)
    expect(localStorage.getItem(SCALES)).toBe(scales)
    expect(JSON.parse(localStorage.getItem(PATH)!)).toMatchObject(path)
  })

  it('another account that signs in brings its own settings', async () => {
    onAccount('singer-b', THEME, 'light')
    await reset()
    signIn('singer-b')
    const page = await load()
    await page.pull()
    expect(page.theme()).toBe('light')

    // And from then on this device is no longer a reset one.
    signIn('singer-a')
    await page.pull()
    expect(localStorage.getItem(BPM)).toBe('144')
  })

  it('without an account, signing in brings the account’s settings', async () => {
    signIn(null)
    await reset()
    await (await load()).pull()
    signIn('singer-a')
    const page = await load()
    await page.pull()
    expect(page.theme()).toBe('light')
  })
})
