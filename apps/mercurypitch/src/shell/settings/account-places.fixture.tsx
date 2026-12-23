// ============================================================
// Where the account's failures are drawn, and how a singer meets each
// ============================================================
//
// For the suites that hold those lines. Each place is a screen of the
// account, the request its line is about, and the taps that lead to it. The
// services behind the screens are the real ones and only fetch is a
// stand-in, so an answer goes the whole way a singer's does: from the
// server's JSON to the words on the screen. No request leaves the test, and
// a route nobody gave an answer ends as one the server does not have.
//
// The suite itself points the services at API and stubs nothing else:
//
//   vi.mock('@/lib/defaults', async (importOriginal) => ({
//     ...(await importOriginal<typeof Defaults>()),
//     API_BASE_URL: 'http://api.test',
//   }))

import type { JSX } from 'solid-js'
import { vi } from 'vitest'
import { setAuthToken } from '@/db/services/user-service'
import { notifications } from '@/stores/notifications-store'
import { AccountNameScreen } from './AccountNameScreen'
import { AccountScreen } from './AccountScreen'
import { DeleteAccountScreen } from './DeleteAccountScreen'
import { DevicesScreen } from './DevicesScreen'
import { confirmSettingsAlert } from './settings-alert'
import { SettingsAlert } from './SettingsAlert'
import { openSignIn } from './sign-in-state'
import { SignInSheet } from './SignInSheet'

/** What the server does with a request: `signal` is the caller giving up. */
export type Answer = (
  signal?: AbortSignal | null,
) => Response | Promise<Response>

/** The server's JSON. */
export function json(body: unknown, status = 200): Answer {
  return () => Response.json(body, { status })
}

/** A page where the server's JSON should be: a gateway's, or a hotspot's. */
export function webPage(status: number): Answer {
  return () =>
    new Response('<!doctype html><title>Gateway</title>', {
      status,
      headers: { 'Content-Type': 'text/html' },
    })
}

let routes = new Map<string, Answer>()

/** What `route` ("POST /api/auth/login") answers from now on. */
export function serverSays(route: string, answer: Answer): void {
  routes.set(route, answer)
}

/** Take fetch over. Every suite undoes it with vi.unstubAllGlobals(). */
export function standInForTheServer(): void {
  routes = new Map()
  vi.stubGlobal('fetch', async (input: unknown, init?: RequestInit) => {
    const { pathname } = new URL(String(input))
    const answer = routes.get(`${init?.method ?? 'GET'} ${pathname}`)
    return answer === undefined
      ? Response.json({ error: 'Not found' }, { status: 404 })
      : answer(init?.signal)
  })
}

/** The session of a singer who signed in with Google. */
export function holdAnAccount(): void {
  const claims = {
    sub: 'user-1',
    provider: 'google',
    exp: Math.floor(Date.now() / 1000) + 3600,
  }
  setAuthToken(`header.${btoa(JSON.stringify(claims))}.signature`)
}

function find(testId: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)
}

/** The element, once the screen has drawn it and it can be pressed. */
async function ready(testId: string): Promise<HTMLElement> {
  return vi.waitFor(() => {
    const element = find(testId)
    if (element === null) throw new Error(`${testId} is not on the screen`)
    if (element.matches(':disabled')) throw new Error(`${testId} is off`)
    return element
  })
}

async function press(testId: string): Promise<void> {
  const element = await ready(testId)
  element.click()
}

async function type(testId: string, value: string): Promise<void> {
  const input = (await ready(testId)) as HTMLInputElement
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

async function signInWithPassword(): Promise<void> {
  openSignIn()
  await press('signin-use-password')
  await type('signin-password-email', 'singer@example.test')
  await type('signin-password-input', 'Password-1')
  await press('signin-password-submit')
}

async function askForCode(): Promise<void> {
  openSignIn()
  await press('signin-email')
  await type('signin-email-input', 'singer@example.test')
  await press('signin-send-code')
}

/** The account's own screen, as the server fills it. */
function accountHolds(newsletterOptIn: boolean): void {
  serverSays(
    'GET /api/auth/me',
    json({
      user: {
        id: 'user-1',
        createdAt: '',
        updatedAt: '',
        authProvider: 'google',
        email: 'singer@example.test',
        emailVerified: true,
        lastLoginAt: null,
        isTestAccount: false,
        testAccountExpiresAt: null,
        newsletterOptIn,
      },
      profile: { displayName: 'Alex' },
    }),
  )
}

function device(id: string, label: string, current: boolean) {
  return {
    id,
    provider: 'google',
    label,
    ip: null,
    createdAt: '2026-01-01T10:00:00Z',
    lastSeenAt: '2026-09-20T10:00:00Z',
    current,
  }
}

const shown = (testId: string) => (): string | null =>
  find(testId)?.textContent ?? null

const lastNotice = (): string | null => notifications().at(-1)?.message ?? null

export interface Place {
  /** The request the line is about. */
  route: string
  screen: () => JSX.Element
  /** From an empty screen to that request being sent. */
  ask: () => Promise<void>
  /** The line, as the screen draws it. */
  line: () => string | null
}

const Sheet = (): JSX.Element => <SignInSheet />

export const PLACES = {
  'a sign-in code asked for': {
    route: 'POST /api/auth/email-code/request',
    screen: Sheet,
    ask: askForCode,
    line: shown('signin-error'),
  },
  'a sign-in code typed in': {
    route: 'POST /api/auth/email-code/verify',
    screen: Sheet,
    ask: async () => {
      serverSays(
        'POST /api/auth/email-code/request',
        json({ ok: true, ceremony: 'code-1' }),
      )
      await askForCode()
      await type('signin-code-input', '123456')
      await press('signin-code-submit')
    },
    line: shown('signin-error'),
  },
  'a password typed in': {
    route: 'POST /api/auth/login',
    screen: Sheet,
    ask: signInWithPassword,
    line: shown('signin-error'),
  },
  'a second factor typed in': {
    route: 'POST /api/auth/2fa/verify',
    screen: Sheet,
    ask: async () => {
      serverSays(
        'POST /api/auth/login',
        json({ twofaRequired: true, ceremony: 'factor-1' }),
      )
      await signInWithPassword()
      await type('signin-twofa-input', '654321')
      await press('signin-twofa-submit')
    },
    line: shown('signin-error'),
  },
  'the account deleted': {
    route: 'DELETE /api/auth/me',
    screen: () => (
      <>
        <DeleteAccountScreen />
        <SettingsAlert />
      </>
    ),
    ask: async () => {
      await press('delete-account-start')
      confirmSettingsAlert()
    },
    line: shown('delete-account-error'),
  },
  'another device signed out': {
    route: 'DELETE /api/auth/sessions/s-2',
    screen: () => <DevicesScreen />,
    ask: async () => {
      const button = await vi.waitFor(() => {
        const found = document.querySelector<HTMLButtonElement>(
          '[data-device="s-2"] button',
        )
        if (found === null) throw new Error('the other device?')
        return found
      })
      button.click()
    },
    line: lastNotice,
  },
  'a new name saved': {
    route: 'PATCH /api/userProfiles/user-1',
    screen: () => <AccountNameScreen />,
    ask: async () => {
      serverSays(
        'GET /api/userProfiles/user-1',
        json({ id: 'user-1', displayName: 'Alex' }),
      )
      await type('account-name-input', 'Another name')
      await press('account-name-save')
    },
    line: shown('account-error'),
  },
  'product updates turned on': {
    route: 'POST /api/newsletter/preference',
    screen: () => <AccountScreen />,
    ask: () => press('account-news'),
    line: shown('account-error'),
  },
  'product updates turned off': {
    route: 'POST /api/newsletter/preference',
    screen: () => <AccountScreen />,
    ask: () => press('account-news'),
    line: shown('account-error'),
  },
} satisfies Record<string, Place>

export type PlaceName = keyof typeof PLACES

/** What the server holds for the account whose screens these are. */
export function theAccountAsItStands(place: PlaceName): void {
  accountHolds(place === 'product updates turned off')
  serverSays(
    'GET /api/auth/sessions',
    json({
      sessions: [
        device('s-1', 'Safari on iPhone', true),
        device('s-2', 'Chrome on Mac', false),
      ],
    }),
  )
}
