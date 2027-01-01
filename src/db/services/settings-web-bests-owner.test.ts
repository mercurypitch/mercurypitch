// ============================================================
// Whose bests: a browser that more than one singer has used
// ============================================================
//
// Until January 2027 the website kept the exercises' bests as preferences,
// with no note of whose they were, and signing out left them in the browser.
// They are merged between devices now, and a merge can't be taken back: one
// singer's bests must never run into another's account on the way. Two real
// stores of one browser, the real settings sync and a small cloud with a row
// per account.

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  userId: 'device-1',
  provider: null as string | null,
  offline: false,
  rows: [] as Array<{ id: string; owner: string; key: string; value: string }>,
}))

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  API_BASE_URL: 'https://api.test',
}))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: false,
  PREMIUM_EXERCISES: false,
  WEB_ROOMS: true,
  EAR_LAB_WITH_MERC: true,
}))
vi.mock('@/db/services/auth-service', () => ({
  hasValidToken: () => state.provider !== null,
  hasUpgradedAccount: () => state.provider === 'password',
  storedTokenProvider: () => state.provider,
  isRegisteredProvider: (provider: string | null) => provider === 'password',
  currentAccountId: () => state.userId,
}))
vi.mock('@/db/services/user-service', () => ({
  authVersion: () => 0,
  getUserId: () => state.userId,
  getAuthToken: () => (state.provider === null ? null : state.userId),
  getDeviceId: () => 'device-1',
}))
vi.mock('@/db', () => ({
  getDb: async () => ({
    getRepository: () => ({
      findAll: async (opts?: { where?: { key?: string } }) => {
        if (state.offline) throw new Error('offline')
        return state.rows
          .filter(
            (r) =>
              r.owner === state.userId &&
              (opts?.where?.key === undefined || r.key === opts.where.key),
          )
          .map((r) => ({ ...r }))
      },
      update: async (id: string, patch: { value: string }) => {
        const row = state.rows.find((r) => r.id === id)
        if (row !== undefined) row.value = patch.value
      },
      create: async (row: { key: string; value: string }) => {
        const created = {
          key: row.key,
          value: row.value,
          owner: state.userId,
          id: `srv-${state.rows.length}`,
        }
        state.rows.push(created)
        return created
      },
    }),
  }),
}))

const KEY = 'pitchperfect_echo_stars_bests'
const strong = { landed: 20, notes: 20, accuracy: 99, at: 1 }
const weak = { landed: 9, notes: 20, accuracy: 60, at: 2 }
const middling = { landed: 14, notes: 20, accuracy: 80, at: 3 }

const settle = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 20))

const as = (userId: string, provider: string | null): void => {
  state.userId = userId
  state.provider = provider
}
const signedOut = (): void => as('device-1', null)

const closers: Array<() => void> = []

/** Load the website in this browser: fresh modules over the same storage. */
async function openPage() {
  vi.resetModules()
  const sync = await import('@/db/services/settings-service')
  const echo = await import('@/stores/echo-store')
  closers.push(
    createRoot((dispose) => {
      sync.initSettingsSync()
      return dispose
    }),
  )
  await settle()
  return {
    best: (level: 'singer' | 'learning' = 'singer') => echo.echoBest(level),
    sing: (run: typeof strong, level: 'singer' | 'learning' = 'singer') =>
      echo.recordEchoBest(level, run),
    /** What a sign-in or a sign-out sets off, and its uploads. */
    followAccount: async () => {
      await sync.pullCloudSettings()
      window.dispatchEvent(new Event('pagehide'))
      await settle()
    },
  }
}

/** A browser so full that the copies of this table don't fit. */
function noRoomForCopies() {
  const store = localStorage.setItem.bind(localStorage)
  return vi.spyOn(localStorage, 'setItem').mockImplementation((key, value) => {
    if (key === `mp_sync_progress:${KEY}`) throw new Error('full')
    store(key, value)
  })
}

const cloudOf = (owner: string): unknown =>
  JSON.parse(
    state.rows.find((r) => r.owner === owner && r.key === KEY)?.value ?? 'null',
  )
const giveCloud = (owner: string, run: typeof strong): void => {
  state.rows.push({
    id: `row-${owner}`,
    owner,
    key: KEY,
    value: JSON.stringify({ singer: run }),
  })
}

/** What the website of 2026 leaves in a browser: a table, and not whose. */
function olderWebsiteLeft(run: typeof strong): void {
  localStorage.setItem(KEY, JSON.stringify({ singer: run }))
}

beforeEach(() => {
  localStorage.clear()
  state.rows = []
  state.offline = false
  signedOut()
})

afterEach(() => {
  for (const close of closers.splice(0)) close()
})

describe('bests an older website left in the browser', () => {
  it('stay out of the account of whoever signs in next', async () => {
    olderWebsiteLeft(strong)
    giveCloud('singer-b', weak)

    const page = await openPage()
    expect(page.best()).toEqual(strong)

    as('singer-b', 'password')
    await page.followAccount()

    expect(page.best()).toEqual(weak)
    expect(cloudOf('singer-b')).toEqual({ singer: weak })
  })

  it('stay out of it when the page opens signed in already', async () => {
    olderWebsiteLeft(strong)
    giveCloud('singer-b', weak)
    as('singer-b', 'password')

    const page = await openPage()
    await page.followAccount()

    expect(page.best()).toEqual(weak)
    expect(cloudOf('singer-b')).toEqual({ singer: weak })
  })

  it('show in an account that has none yet, and only what is sung there is sent', async () => {
    olderWebsiteLeft(strong)
    const page = await openPage()

    as('singer-b', 'password')
    await page.followAccount()
    expect(page.best()).toEqual(strong)
    expect(cloudOf('singer-b')).toBeNull()

    page.sing(weak, 'learning')
    await page.followAccount()
    await page.followAccount()
    expect(cloudOf('singer-b')).toEqual({ learning: weak })
    expect(page.best()).toEqual(strong)
    expect((await openPage()).best()).toEqual(strong)
  })

  it('stay out of an account that could not be read at first', async () => {
    olderWebsiteLeft(strong)
    giveCloud('singer-b', weak)
    const page = await openPage()
    as('singer-b', 'password')
    state.offline = true
    await page.followAccount()

    page.sing(weak, 'learning')
    state.offline = false
    await page.followAccount()

    expect(cloudOf('singer-b')).toEqual({ singer: weak, learning: weak })
  })

  it('give way, level by level, to what the account sings elsewhere and here', async () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ singer: strong, learning: strong }),
    )
    as('singer-b', 'password')
    const page = await openPage()
    await page.followAccount()

    giveCloud('singer-b', weak)
    await page.followAccount()
    expect(page.best()).toEqual(weak)
    expect(page.best('learning')).toEqual(strong)

    page.sing(middling)
    await page.followAccount()
    expect(page.best()).toEqual(middling)
    expect(cloudOf('singer-b')).toEqual({ singer: middling })
    expect((await openPage()).best()).toEqual(middling)
  })

  it('show a visitor the better of the two', async () => {
    olderWebsiteLeft(strong)
    as('device-1', 'anonymous')
    const page = await openPage()
    await page.followAccount()

    giveCloud('device-1', weak)
    await page.followAccount()

    expect(page.best()).toEqual(strong)
    expect(cloudOf('device-1')).toEqual({ singer: weak })
  })

  it('still show when the first best is sent before the account was read', async () => {
    olderWebsiteLeft(strong)
    as('singer-b', 'password')
    state.offline = true
    const page = await openPage()
    page.sing(weak, 'learning')
    state.offline = false
    page.sing(strong, 'learning')
    window.dispatchEvent(new Event('pagehide'))
    await settle()
    expect(cloudOf('singer-b')).toEqual({ learning: strong })

    await page.followAccount()
    expect(page.best()).toEqual(strong)
    expect(cloudOf('singer-b')).toEqual({ learning: strong })
  })

  it('go along to the account of a visitor whose own row has them', async () => {
    olderWebsiteLeft(strong)
    giveCloud('device-1', strong)
    giveCloud('singer-new', weak)
    as('device-1', 'anonymous')
    const page = await openPage()
    await page.followAccount()

    as('singer-new', 'password')
    await page.followAccount()

    expect(page.best()).toEqual(strong)
    expect(cloudOf('singer-new')).toEqual({ singer: strong })
  })

  it('are sent when they were waiting to be', async () => {
    olderWebsiteLeft(strong)
    giveCloud('singer-b', weak)
    localStorage.setItem(
      'mp_sync_pending',
      JSON.stringify({
        owner: 'singer-b',
        values: { [KEY]: JSON.stringify({ singer: strong }) },
        scopes: { [KEY]: 'account' },
      }),
    )
    as('singer-b', 'password')

    const page = await openPage()
    await page.followAccount()

    expect(cloudOf('singer-b')).toEqual({ singer: strong })
  })

  it('are sent when a visitor’s were waiting and the account was made in place', async () => {
    olderWebsiteLeft(strong)
    giveCloud('device-1', weak)
    localStorage.setItem(
      'mp_sync_pending',
      JSON.stringify({
        owner: 'device-1',
        values: { [KEY]: JSON.stringify({ singer: strong }) },
        scopes: { [KEY]: 'guest' },
      }),
    )
    as('device-1', 'password')

    const page = await openPage()
    await page.followAccount()

    expect(page.best()).toEqual(strong)
    expect(cloudOf('device-1')).toEqual({ singer: strong })
  })

  it('do not stand in the way when the text is no table', async () => {
    localStorage.setItem(KEY, 'not a table')
    as('singer-a', 'password')

    const page = await openPage()
    page.sing(weak)
    await page.followAccount()

    expect(page.best()).toEqual(weak)
    expect(cloudOf('singer-a')).toEqual({ singer: weak })
  })

  it('hold no other setting back when the browser is full', async () => {
    olderWebsiteLeft(strong)
    giveCloud('singer-a', weak)
    state.rows.push({
      id: 'row-other',
      owner: 'singer-a',
      key: 'pitchperfect_zz_setting',
      value: '"from the account"',
    })
    as('singer-a', 'password')
    const full = noRoomForCopies()

    const page = await openPage()
    await page.followAccount()
    full.mockRestore()

    expect(localStorage.getItem('pitchperfect_zz_setting')).toBe(
      '"from the account"',
    )
    expect(cloudOf('singer-a')).toEqual({ singer: weak })
  })

  it('take a better one when the browser is full, and do not send it', async () => {
    olderWebsiteLeft(weak)
    as('singer-a', 'password')
    const full = noRoomForCopies()

    const page = await openPage()
    page.sing(strong)
    await page.followAccount()
    expect(page.best()).toEqual(strong)
    full.mockRestore()
    await page.followAccount()
    expect(page.best()).toEqual(strong)
    expect(cloudOf('singer-a')).toBeNull()

    const later = await openPage()
    await later.followAccount()
    expect(later.best()).toEqual(strong)
    expect(cloudOf('singer-a')).toBeNull()
  })

  it('take the next one too, and send it, once there is room again', async () => {
    olderWebsiteLeft(weak)
    as('singer-a', 'password')
    const full = noRoomForCopies()
    const page = await openPage()
    page.sing(middling)
    full.mockRestore()

    page.sing(strong)
    await page.followAccount()

    expect(page.best()).toEqual(strong)
    expect(cloudOf('singer-a')).toEqual({ singer: strong })
  })

  it('take none for somebody who signed in meanwhile in another tab', async () => {
    as('singer-a', 'password')
    const full = noRoomForCopies()
    const page = await openPage()
    as('singer-b', 'password')
    full.mockRestore()

    page.sing(strong)
    await page.followAccount()

    expect(cloudOf('singer-b')).toBeNull()
  })

  it('take none over the copies of somebody else', async () => {
    as('singer-a', 'password')
    const page = await openPage()
    page.sing(strong)
    await page.followAccount()
    const full = noRoomForCopies()
    as('singer-b', 'password')
    await page.followAccount()

    page.sing(weak)
    full.mockRestore()

    expect(page.best()).toBeNull()
  })
})

describe('a tab that is still on the older website', () => {
  it('has its better best kept when a visitor is signed out', async () => {
    olderWebsiteLeft(weak)
    await openPage()
    localStorage.setItem(KEY, JSON.stringify({ singer: strong }))

    expect((await openPage()).best()).toEqual(strong)
  })

  it('has it kept when the next page opens signed in to a new account', async () => {
    await openPage()
    localStorage.setItem(KEY, JSON.stringify({ singer: strong }))
    as('singer-new', 'password')

    const page = await openPage()
    await page.followAccount()

    expect(page.best()).toEqual(strong)
    expect(cloudOf('singer-new')).toBeNull()
  })

  it('gives nothing to an account that has bests of its own', async () => {
    const page = await openPage()
    localStorage.setItem(KEY, JSON.stringify({ singer: strong }))
    giveCloud('singer-b', weak)
    await openPage()

    as('singer-b', 'password')
    await page.followAccount()

    expect(cloudOf('singer-b')).toEqual({ singer: weak })
  })
})

describe('singers taking turns on the new website', () => {
  it('each see and keep their own', async () => {
    as('singer-a', 'password')
    const page = await openPage()
    page.sing(strong)
    await page.followAccount()

    signedOut()
    await page.followAccount()
    expect(page.best()).toBeNull()

    as('singer-b', 'password')
    await page.followAccount()
    expect(page.best()).toBeNull()
    page.sing(weak)
    await page.followAccount()

    as('singer-a', 'password')
    await page.followAccount()
    expect(page.best()).toEqual(strong)
    expect(cloudOf('singer-b')).toEqual({ singer: weak })
  })

  it('a guest who makes an account keeps what was sung before, also unsent', async () => {
    as('device-1', 'anonymous')
    giveCloud('device-1', weak)
    const page = await openPage()
    await page.followAccount()
    page.sing(strong)

    state.offline = true
    as('device-1', 'password')
    await page.followAccount()
    page.sing(weak, 'learning')
    state.offline = false
    await page.followAccount()

    expect(page.best()).toEqual(strong)
    expect(cloudOf('device-1')).toEqual({ singer: strong, learning: weak })
  })

  it('a guest after an account has only their own in the cloud', async () => {
    olderWebsiteLeft(strong)
    as('device-1', 'anonymous')
    const page = await openPage()
    await page.followAccount()
    expect(cloudOf('device-1')).toBeNull()

    page.sing(weak, 'learning')
    await page.followAccount()
    as('device-1', 'password')
    await page.followAccount()

    expect(cloudOf('device-1')).toEqual({ learning: weak })
    expect(page.best()).toEqual(strong)
  })
})
