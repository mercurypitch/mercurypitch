// ============================================================
// The version floor's check: when the app asks, and what each answer does
// ============================================================
//
// The app asks GET /api/app/floor at a cold start, on each return to the
// foreground, when the network comes back and after a stray 426, one check
// at a time, never while the device says it is offline. Only the check's own
// answer moves the block: the floor's refusal (426, with its error) raises
// it, a served answer lifts it, and nothing else changes it. The block lives
// in memory alone, so a relaunch starts without it.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  showNotification: vi.fn(),
}))

import { fetchWithDeadline, resetApiUnreachableNoticeForTests, } from '@/db/api-fetch'
import { resetApiReachabilityForTests } from '@/db/api-reachability'
import { showNotification } from '@/stores/notifications-store'
import type { AppIdentity } from '../../infrastructure/app-identity'
import { liftUpdateBlock, raiseUpdateBlock, updateBlock } from './update-block'
import { installUpdateCheck, sendAppVersion } from './update-check'

const API = 'https://api.example.test'
const FLOOR = '/api/app/floor'
const IPHONE: AppIdentity = { platform: 'ios', version: '1.0.0', build: '412' }

/** What a request carried: where it went, and the version it claimed. */
interface Sent {
  readonly path: string
  readonly claim: string | null
}

let sent: Sent[] = []
let stops: (() => void)[] = []

/** The floor's refusal, as the db-worker answers it. */
const refusal = (): Response =>
  Response.json(
    { error: 'app_update_required', platform: 'ios', floor: '1.0.1' },
    { status: 426 },
  )

const served = (): Response => Response.json({ served: true })

/** An answer the test hands over when it chooses to. */
function held(): { answer: Promise<Response>; give: (r: Response) => void } {
  let give!: (r: Response) => void
  const answer = new Promise<Response>((resolve) => {
    give = resolve
  })
  return { answer, give }
}

/**
 * The API: the check route answers `floor()`, every other route `other()`.
 * Every request is noted with the version it claimed.
 */
function serve(
  floor: () => Response | Promise<Response>,
  other: () => Response | Promise<Response> = () => Response.json([]),
): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string, init?: RequestInit) => {
      const url = new URL(input)
      sent.push({
        path: url.pathname,
        claim: new Headers(init?.headers).get('X-App-Version'),
      })
      return url.origin === API && url.pathname === FLOOR ? floor() : other()
    }),
  )
}

/** The checks the app sent, by the version each claimed. */
const checks = (): (string | null)[] =>
  sent.filter((request) => request.path === FLOOR).map((r) => r.claim)

/** A native launch: the header first, the check after. */
function launch(identity: Promise<AppIdentity | null>): void {
  stops.push(sendAppVersion(identity, API))
  stops.push(installUpdateCheck(identity, API))
}

/** Lets every request in flight, and what follows each, run to its end. */
async function settle(): Promise<void> {
  await vi.advanceTimersByTimeAsync(0)
  await vi.advanceTimersByTimeAsync(0)
}

function setVisibility(state: DocumentVisibilityState): void {
  Object.defineProperty(document, 'visibilityState', {
    value: state,
    configurable: true,
  })
}

/** The app comes back in front. */
function returnToForeground(): void {
  setVisibility('visible')
  document.dispatchEvent(new Event('visibilitychange'))
}

function setOnline(online: boolean): void {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online)
}

beforeEach(() => {
  vi.useFakeTimers()
  sent = []
  setVisibility('visible')
  resetApiReachabilityForTests()
  resetApiUnreachableNoticeForTests()
  vi.mocked(showNotification).mockClear()
})

afterEach(() => {
  for (const stop of stops.reverse()) stop()
  stops = []
  liftUpdateBlock()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('when the app asks', () => {
  it('asks once at a cold start with its version, and again on each return to the foreground', async () => {
    serve(served)
    launch(Promise.resolve(IPHONE))
    await settle()
    const atStart = checks().length

    returnToForeground()
    await settle()
    returnToForeground()
    await settle()

    expect(atStart).toBe(1)
    expect(checks()).toEqual([
      'ios 1.0.0 412',
      'ios 1.0.0 412',
      'ios 1.0.0 412',
    ])
  })

  it('asks once for two quick returns, while the first check is still out', async () => {
    const answer = held()
    serve(() => answer.answer)
    launch(Promise.resolve(IPHONE))
    await settle()

    returnToForeground()
    returnToForeground()
    await settle()
    const out = checks().length
    answer.give(served())
    await settle()

    expect(out).toBe(1)
    expect(checks()).toHaveLength(1)
  })

  it('asks nothing while the device says it is offline, at start or on return, and says nothing', async () => {
    setOnline(false)
    serve(served)
    launch(Promise.resolve(IPHONE))
    await settle()

    returnToForeground()
    await settle()

    expect(checks()).toEqual([])
    expect(showNotification).not.toHaveBeenCalled()
  })

  it('leaves the API to be asked as before after an offline start', async () => {
    setOnline(false)
    serve(served)
    launch(Promise.resolve(IPHONE))
    await settle()

    const answer = await fetchWithDeadline(`${API}/api/userSettings`)

    expect(answer.status).toBe(200)
  })

  it('asks when the network comes back, once for two online events while the check is out', async () => {
    setOnline(false)
    const answer = held()
    serve(() => answer.answer)
    launch(Promise.resolve(IPHONE))
    await settle()
    setOnline(true)

    window.dispatchEvent(new Event('online'))
    window.dispatchEvent(new Event('online'))
    await settle()
    answer.give(served())
    await settle()

    expect(checks()).toEqual(['ios 1.0.0 412'])
  })

  it('asks nothing and blocks nothing without an identity', async () => {
    serve(refusal)
    launch(Promise.resolve(null))
    await settle()

    returnToForeground()
    window.dispatchEvent(new Event('online'))
    await settle()

    expect(checks()).toEqual([])
    expect(updateBlock()).toBeNull()
  })

  it('renders on, unblocked, when the network is up and the API cannot be reached, with at most the one notice', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }),
    )
    launch(Promise.resolve(IPHONE))
    await settle()

    returnToForeground()
    await settle()

    expect(updateBlock()).toBeNull()
    expect(vi.mocked(showNotification).mock.calls.length).toBeLessThanOrEqual(1)
  })
})

describe('what raises the block and what lifts it', () => {
  it("raises it on the floor's refusal to the check, with the version the binary reports", async () => {
    serve(refusal)

    launch(Promise.resolve(IPHONE))
    await settle()

    expect(updateBlock()).toEqual({ platform: 'ios', version: '1.0.0' })
  })

  it.each([
    ['no body', () => new Response(null, { status: 426 })],
    ['a body that is not JSON', () => new Response('<html>', { status: 426 })],
    [
      'another error',
      () => Response.json({ error: 'upgrade_required' }, { status: 426 }),
    ],
  ])(
    'raises nothing on a 426 with %s, and asks no second time',
    async (_, answer) => {
      serve(answer)

      launch(Promise.resolve(IPHONE))
      await settle()

      expect(updateBlock()).toBeNull()
      expect(checks()).toHaveLength(1)
    },
  )

  it('lifts it at the next return once the API serves the app again, without a relaunch', async () => {
    let floorRaised = true
    serve(() => (floorRaised ? refusal() : served()))
    launch(Promise.resolve(IPHONE))
    await settle()
    const blocked = updateBlock()

    floorRaised = false
    returnToForeground()
    await settle()

    expect(blocked).not.toBeNull()
    expect(updateBlock()).toBeNull()
  })

  it.each([
    ['a server error', () => new Response(null, { status: 500 })],
    [
      'no answer',
      () => {
        throw new TypeError('Failed to fetch')
      },
    ],
  ])('keeps the block as it is on %s', async (_, answer) => {
    serve(refusal)
    launch(Promise.resolve(IPHONE))
    await settle()
    serve(answer)

    returnToForeground()
    await settle()

    expect(updateBlock()).toEqual({ platform: 'ios', version: '1.0.0' })
  })

  it('is kept in memory alone: raising it writes nothing to storage', () => {
    const writes = vi.spyOn(Storage.prototype, 'setItem')

    raiseUpdateBlock({ platform: 'ios', version: '1.0.0' })

    expect(writes).not.toHaveBeenCalled()
  })

  it('is gone after a relaunch: none before any answer, and none once the new version is served', async () => {
    serve(refusal)
    launch(Promise.resolve(IPHONE))
    await settle()
    const before = updateBlock()
    for (const stop of stops.reverse()) stop()
    stops = []

    vi.resetModules()
    const block = await import('./update-block')
    const check = await import('./update-check')
    const atLaunch = block.updateBlock()
    serve(served)
    const updated = Promise.resolve<AppIdentity>({
      ...IPHONE,
      version: '1.0.1',
    })
    stops.push(check.sendAppVersion(updated, API))
    stops.push(check.installUpdateCheck(updated, API))
    await settle()

    expect(before).not.toBeNull()
    expect(atLaunch).toBeNull()
    expect(checks().at(-1)).toBe('ios 1.0.1 412')
    expect(block.updateBlock()).toBeNull()
  })
})

describe('a 426 to another call', () => {
  it('raises nothing by itself, and asks the check at once, whose refusal raises the block', async () => {
    const second = held()
    const floorAnswers = [() => served(), () => second.answer]
    serve(() => floorAnswers.shift()!(), refusal)
    launch(Promise.resolve(IPHONE))
    await settle()
    sent = []

    await fetchWithDeadline(`${API}/api/userSettings`)
    await settle()
    const whileTheCheckIsOut = updateBlock()
    const asked = checks().length
    second.give(refusal())
    await settle()

    expect(whileTheCheckIsOut).toBeNull()
    expect(asked).toBe(1)
    expect(updateBlock()).toEqual({ platform: 'ios', version: '1.0.0' })
  })

  it('cannot cover the app when the check says the app is served', async () => {
    serve(served, refusal)
    launch(Promise.resolve(IPHONE))
    await settle()
    sent = []

    await fetchWithDeadline(`${API}/api/userSettings`)
    await settle()

    expect(checks()).toHaveLength(1)
    expect(updateBlock()).toBeNull()
  })

  it('asks no further check while one is out, and the check asks no second for its own 426', async () => {
    const answer = held()
    serve(() => answer.answer, refusal)
    launch(Promise.resolve(IPHONE))
    await settle()

    await Promise.all([
      fetchWithDeadline(`${API}/api/userSettings`),
      fetchWithDeadline(`${API}/api/sessionRecords`, { method: 'POST' }),
      fetchWithDeadline(`${API}/api/auth/me`),
    ])
    await settle()
    answer.give(refusal())
    await settle()

    expect(checks()).toHaveLength(1)
    expect(updateBlock()).not.toBeNull()
  })

  it.each([
    ['a 426 from another origin', 'https://elsewhere.example/api/x', 426],
    ['a 401 from the API', `${API}/api/userSettings`, 401],
    ['a 403 from the API', `${API}/api/userSettings`, 403],
    ['a 500 from the API', `${API}/api/userSettings`, 500],
  ])('asks nothing on %s', async (_, url, status) => {
    serve(refusal, () => new Response(null, { status }))
    launch(Promise.resolve(IPHONE))
    await settle()
    sent = []
    liftUpdateBlock()

    await fetchWithDeadline(url)
    await settle()

    expect(checks()).toEqual([])
    expect(updateBlock()).toBeNull()
  })
})

describe('the requests of a launch', () => {
  it('wait for the identity, so the uploads at start carry the version too', async () => {
    serve(served)
    let identify!: (identity: AppIdentity) => void
    const identity = new Promise<AppIdentity>((resolve) => {
      identify = resolve
    })
    stops.push(sendAppVersion(identity, API))

    const upload = fetchWithDeadline(`${API}/api/userSettings`, {
      method: 'POST',
      body: '{"key":"mp_path_progress"}',
    })
    await settle()
    const sentBefore = sent.length
    identify(IPHONE)
    await upload

    expect(sentBefore).toBe(0)
    expect(sent).toEqual([
      { path: '/api/userSettings', claim: 'ios 1.0.0 412' },
    ])
  })
})
