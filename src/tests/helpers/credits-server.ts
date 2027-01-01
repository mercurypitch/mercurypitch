// ============================================================
// The server behind Settings › Credits, for the tests that read every state
// ============================================================
//
// The services are the real ones and `fetch` stands in for the server, so a
// price, a refusal and a call that reached nobody each come to a screen the
// way they do on the website. credits-states.ts and withdrawal-states.ts say
// what each route answers and what a person presses; a route nobody spoke for
// answers 404.
//
// The code on offer is the store's, which asks its server once a page. A test
// file puts `promoStore` in its place:
//
//   vi.mock('@/stores/promo-store', async () =>
//     (await import('@/tests/helpers/credits-server')).promoStore)

import { fireEvent, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { vi } from 'vitest'
import { resetApiUnreachableNoticeForTests } from '@/db/api-fetch'
import { resetApiReachabilityForTests } from '@/db/api-reachability'
import type { FeaturedPromo } from '@/db/services/billing-service'
import { setAuthToken } from '@/db/services/user-service'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { setUvrProcessingMode } from '@/stores/uvr-store'

/** Puts the screen on the page, once the server is set. */
export type Draw = () => void

/** The way to one state of a screen. */
export type State = (draw: Draw) => Promise<void>

/** The day every state is read on, so that this year stays this year. */
export const TODAY = new Date('2026-10-15T12:00:00.000Z')

// ------------------------------------------------------------
// The server
// ------------------------------------------------------------

export type Answer = () => Response | Promise<Response>

export const json =
  (body: unknown, status = 200): Answer =>
  () =>
    Response.json(body, { status })

/** A refusal our server words itself. */
export const refused = (error: string, status = 400): Answer =>
  json({ error }, status)

/** A gateway's page in place of an answer: a failure with no sentence. */
export const noWords: Answer = () =>
  new Response('<!doctype html>', { status: 502, statusText: 'Bad Gateway' })

/** A call that is still out. */
export const pending: Answer = () => new Promise<Response>(() => undefined)

/** What `fetch` does where there is no network. */
export const unplugged: Answer = () =>
  Promise.reject(new TypeError('Failed to fetch'))

/** The ways a press fails: our server says why, a gateway answers in its
 *  place, our server says nothing, and nobody is there. */
export const FAILS = {
  'our server says why': refused('A SENTENCE OF OUR SERVER.'),
  'a gateway answers': noWords,
  'our server says nothing': refused(''),
  'nobody is there': unplugged,
} as const

/** What each route answers, by its method and path. */
export const routes = new Map<string, Answer>()

/** The address the account signs in with. */
export const ADDRESS = 'singer@example.test'

/** Somebody signed in on this device, and what the server says of them. */
export function signedIn(user: object = {}): void {
  const exp = Math.floor(Date.now() / 1000) + 3600
  const claims = btoa(
    JSON.stringify({ sub: 'user-1', provider: 'password', exp }),
  )
  setAuthToken(`header.${claims}.signature`)
  const facts = { id: 'user-1', authProvider: 'password', email: ADDRESS }
  routes.set(
    'GET /api/auth/me',
    json({
      user: { ...facts, emailVerified: true, ...user },
      profile: { id: 'user-1', displayName: 'Alex' },
    }),
  )
}

/** What the account holds, as the server says it. */
export function holding(credits: number, rest: object = {}): void {
  routes.set(
    'GET /api/billing/me',
    json({
      creditBalance: credits,
      entitlements: [],
      redeemedPromos: [],
      stripeConfigured: true,
      ...rest,
    }),
  )
}

const [offered, setOffered] = createSignal<FeaturedPromo | null>(null)

/** What stands in for `@/stores/promo-store`. */
export const promoStore = {
  offeredPromo: offered,
  loadFeaturedPromo: async (): Promise<void> => undefined,
}

/** The code on offer, or none. */
export const onOffer = (promo: FeaturedPromo | null): void => {
  setOffered(() => promo)
}

let asked = 0
let out = 0

/** Before each test: a stranger's browser, and a server with no news. */
export function openCreditsPage(): void {
  vi.useFakeTimers({ now: TODAY, toFake: ['Date'] })
  localStorage.clear()
  sessionStorage.clear()
  setNotifications([])
  // Which way to separate a song is marked would hang on the balance that the
  // first test to draw the page had. So it is chosen here, as by a press.
  setUvrProcessingMode('local')
  resetApiReachabilityForTests()
  resetApiUnreachableNoticeForTests()
  onOffer(null)
  routes.clear()
  out = 0
  vi.stubGlobal('fetch', async (input: unknown, init?: RequestInit) => {
    asked += 1
    const { pathname } = new URL(String(input))
    const answer = routes.get(`${init?.method ?? 'GET'} ${pathname}`)
    if (answer === pending) return pending()
    out += 1
    try {
      return await (answer ?? refused('Not found', 404))()
    } finally {
      out -= 1
    }
  })
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
}

/** After each test, once the page is gone. */
export function closeCreditsPage(): void {
  setAuthToken(null)
  setNotifications([])
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
}

/** Wait until the server has said all it has to say and the page has read
 *  it: by turns of the event loop, since no answer here takes any time. */
export async function settled(): Promise<void> {
  let before = -1
  for (let quiet = 0; quiet < 5; ) {
    await new Promise((resolve) => setTimeout(resolve, 0))
    quiet = out === 0 && asked === before ? quiet + 1 : 0
    before = asked
  }
}

// ------------------------------------------------------------
// The hand
// ------------------------------------------------------------

export function type(id: string, value: string): void {
  fireEvent.input(screen.getByTestId(id), { target: { value } })
}

/** Press a button, or the first of several that are the same, and see what
 *  comes of it. */
export async function press(id: string): Promise<void> {
  fireEvent.click(screen.getAllByTestId(id)[0])
  await settled()
}

/** The words over the page. */
export const toasts = (): string[] =>
  notifications().map(({ message }) => message)
