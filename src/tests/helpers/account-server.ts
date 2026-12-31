// ============================================================
// The account's server, for the tests that read every state of its screens
// ============================================================
//
// The services and the stores are the real ones and `fetch` stands in for the
// server, so a refusal reaches a screen the way it does on the website. A
// list of states (account-states.ts and the files beside it) says what each
// route answers and what a person types and presses; a route nobody spoke for
// answers 404.

import { fireEvent, screen, waitFor } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { resetApiUnreachableNoticeForTests } from '@/db/api-fetch'
import { resetApiReachabilityForTests } from '@/db/api-reachability'
import { setAuthToken } from '@/db/services/user-service'
import { resetBlockedSingersForTests } from '@/stores/blocked-singers-store'
import { notifications, setNotifications } from '@/stores/notifications-store'

/** Puts the screen on the page, once the server is set. */
export type Draw = () => void

/** The way to one state of a screen. */
export type State = (draw: Draw) => Promise<void>

// ------------------------------------------------------------
// The server
// ------------------------------------------------------------

export type Answer = () => Response | Promise<Response>

export const json =
  (body: unknown, status = 200): Answer =>
  () =>
    Response.json(body, { status })

/** A gateway's page in place of an answer: a failure with no sentence. */
export const noWords: Answer = () =>
  new Response('<!doctype html>', { status: 502 })

/** A call that is still out. */
export const pending: Answer = () => new Promise<Response>(() => undefined)

/** What `fetch` does where there is no network. */
export const unplugged: Answer = () =>
  Promise.reject(new TypeError('Failed to fetch'))

/** The server wants the account to prove itself again first, with one of
 *  these, or with nothing this account has. */
export const askAgain = (action: string, accepts: string[]): Answer =>
  json(
    {
      error:
        accepts.length === 0
          ? `Sign in again before ${action}`
          : `Confirm it is you before ${action}`,
      reauth: true,
      accepts,
    },
    403,
  )

/** What each route answers, by its method and path. */
export const routes = new Map<string, Answer>()

/** The address the account signs in with. */
export const ADDRESS = 'singer@example.test'

export interface Holder {
  id?: string
  authProvider?: string
  /** Seconds the token still holds: another number is another token. */
  holds?: number
  [fact: string]: unknown
}

/** Somebody signed in on this device, and what the server says of them. */
export function signedIn(user: Holder = {}, profile: object = {}): void {
  const { holds = 3600, ...facts } = user
  const { id, authProvider } = {
    id: 'user-1',
    authProvider: 'password',
    ...facts,
  }
  const exp = Math.floor(Date.now() / 1000) + holds
  const claims = btoa(JSON.stringify({ sub: id, provider: authProvider, exp }))
  setAuthToken(`header.${claims}.signature`)
  routes.set(
    'GET /api/auth/me',
    json({
      user: { id, authProvider, email: ADDRESS, emailVerified: true, ...facts },
      profile: { id, displayName: 'Alex', ...profile },
    }),
  )
}

/** Before each test: a stranger's browser, and a server with no news. */
export function openAccountPage(): void {
  localStorage.clear()
  sessionStorage.clear()
  setNotifications([])
  resetApiReachabilityForTests()
  resetApiUnreachableNoticeForTests()
  resetBlockedSingersForTests()
  routes.clear()
  vi.stubGlobal('fetch', async (input: unknown, init?: RequestInit) => {
    const { pathname } = new URL(String(input))
    const answer = routes.get(`${init?.method ?? 'GET'} ${pathname}`)
    return answer === undefined
      ? Response.json({ error: 'Not found' }, { status: 404 })
      : answer()
  })
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
}

/** After each test, once the page is gone. */
export function closeAccountPage(): void {
  setAuthToken(null)
  setNotifications([])
  Reflect.deleteProperty(navigator, 'clipboard')
  Reflect.deleteProperty(navigator, 'credentials')
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
}

/** A clipboard, which jsdom has none of: one that takes a text, or not. */
export function withClipboard(takes = true): void {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: () =>
        takes
          ? Promise.resolve()
          : Promise.reject(new DOMException('refused', 'NotAllowedError')),
    },
  })
}

// ------------------------------------------------------------
// The hand
// ------------------------------------------------------------

export const seen = async (id: string): Promise<void> => {
  await screen.findByTestId(id)
}

export const type = async (id: string, value: string): Promise<void> => {
  fireEvent.input(await screen.findByTestId(id), { target: { value } })
}

export const press = async (id: string): Promise<void> => {
  fireEvent.click(await screen.findByTestId(id))
}

/** Wait until it is so. */
export const until = async (what: string, is: () => boolean): Promise<void> => {
  await waitFor(() => {
    if (!is()) throw new Error(`not yet: ${what}`)
  })
}

/** The button is at it: what it started has not come back. */
export const atIt = (id: string): Promise<void> =>
  until(
    `${id} is busy`,
    () => (screen.getByTestId(id) as HTMLButtonElement).disabled,
  )

/** Press a button that says something else for a moment. */
export async function pressAndTurn(id: string): Promise<void> {
  const button = await screen.findByTestId(id)
  const was = button.textContent
  fireEvent.click(button)
  await until(`${id} says something else`, () => button.textContent !== was)
}

/** The words over the page, once there are any. */
export async function toasts(): Promise<string[]> {
  await until('a word over the page', () => notifications().length > 0)
  return notifications().map(({ message }) => message)
}
