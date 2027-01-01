// ============================================================
// Every state of the website's sign-in, for the tests that read them all
// ============================================================
//
// The window's panes, the pill in the header, the strip over Home and the row
// in Settings, each by the way a person comes to it: what the server answers,
// what is typed and what is pressed. sign-in-english.test.tsx holds each one
// to its words and sign-in-pseudo.test.tsx turns the language under it, and
// both go by these lists, so neither can leave out a state the other has.
//
// The services are the real ones and `fetch` stands in for the server, so a
// refusal reaches the screen the way it does on the website.

import { fireEvent, screen, waitFor } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { resetApiUnreachableNoticeForTests } from '@/db/api-fetch'
import { setAuthToken } from '@/db/services/user-service'
import { resetGoogleSignInPending } from '@/lib/google-sign-in'
import type { SignInMethod } from '@/lib/last-sign-in'
import { forgetSignInMethod, rememberSignInMethod } from '@/lib/last-sign-in'
import { setNotifications } from '@/stores/notifications-store'
import { finishOnboarding } from '@/stores/onboarding-store'
import { closeAuthModal, openAuthModal } from '@/stores/ui-store'

// ------------------------------------------------------------
// The server
// ------------------------------------------------------------

type Answer = () => Response | Promise<Response>

const json =
  (body: unknown, status = 200): Answer =>
  () =>
    Response.json(body, { status })

/** A call that is still out. */
const pending: Answer = () => new Promise<Response>(() => undefined)

/** What `fetch` does where there is no network. */
const unplugged: Answer = () => Promise.reject(new TypeError('Failed to fetch'))

/** What each route answers, by its method and path. */
const routes = new Map<string, Answer>()

/** The address every state types, which the window names back. */
export const ADDRESS = 'singer@example.test'

const PASSWORD = 'longer-password-1'

const account = (over: object, displayName: string): object => ({
  user: {
    id: 'user-1',
    authProvider: 'password',
    email: ADDRESS,
    emailVerified: true,
    ...over,
  },
  profile: { id: 'user-1', displayName },
})

/** Somebody signed in on this device, and what the server says of them. */
function signedIn(over: object = {}, displayName = 'Alex'): void {
  const claims = {
    sub: 'user-1',
    provider: 'password',
    exp: Math.floor(Date.now() / 1000) + 3600,
  }
  setAuthToken(`header.${btoa(JSON.stringify(claims))}.signature`)
  routes.set('GET /api/auth/me', json(account(over, displayName)))
}

/** What the browser's own passkey window comes back with. */
let passkeyWindow: () => Promise<Credential | null> = async () => null

/** Before each test: a stranger's browser, and a server with no news. */
export function openSignInPage(): void {
  localStorage.clear()
  sessionStorage.clear()
  finishOnboarding()
  setNotifications([])
  resetApiUnreachableNoticeForTests()
  resetGoogleSignInPending()
  passkeyWindow = () =>
    Promise.reject(new DOMException('refused', 'NotAllowedError'))
  routes.clear()
  routes.set('GET /api/auth/passkey/status', json({ available: true }))
  routes.set(
    'POST /api/auth/passkey/login/options',
    json({ ceremony: 'c-1', options: { challenge: 'AAAA' } }),
  )
  routes.set(
    'GET /api/billing/promo/featured',
    json({ promo: { code: 'WELCOME', credits: 5, expiresAt: null } }),
  )
  vi.stubGlobal('fetch', async (input: unknown, init?: RequestInit) => {
    const { pathname } = new URL(String(input))
    const answer = routes.get(`${init?.method ?? 'GET'} ${pathname}`)
    return answer === undefined
      ? Response.json({ error: 'Not found' }, { status: 404 })
      : answer()
  })
  // A browser with a passkey reader, which jsdom has none of.
  vi.stubGlobal('PublicKeyCredential', () => undefined)
  Object.assign(window.PublicKeyCredential, {
    isUserVerifyingPlatformAuthenticatorAvailable: async () => true,
    isConditionalMediationAvailable: async () => false,
  })
  Object.defineProperty(navigator, 'credentials', {
    configurable: true,
    value: { create: vi.fn(), get: () => passkeyWindow() },
  })
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
}

/** After each test. */
export function closeSignInPage(): void {
  closeAuthModal()
  setAuthToken(null)
  forgetSignInMethod()
  setNotifications([])
  Reflect.deleteProperty(navigator, 'credentials')
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
}

// ------------------------------------------------------------
// The hand
// ------------------------------------------------------------

const type = async (id: string, value: string): Promise<void> => {
  fireEvent.input(await screen.findByTestId(id), { target: { value } })
}

const press = async (id: string): Promise<void> => {
  fireEvent.click(await screen.findByTestId(id))
}

const seen = async (id: string): Promise<void> => {
  await screen.findByTestId(id)
}

/** The button of a form says it is at it. */
const atIt = async (id: string): Promise<void> => {
  await waitFor(() => {
    if (!(screen.getByTestId(id) as HTMLButtonElement).disabled) {
      throw new Error(`${id} is not busy`)
    }
  })
}

// ------------------------------------------------------------
// The window
// ------------------------------------------------------------

async function toSignIn(): Promise<void> {
  openAuthModal('login')
  await seen('auth-passkey')
}

async function sendSignIn(answer: Answer): Promise<void> {
  await toSignIn()
  routes.set('POST /api/auth/login', answer)
  await type('auth-email', ADDRESS)
  await type('auth-password', PASSWORD)
  await press('auth-submit')
}

async function sendSignUp(password: string, answer: Answer): Promise<void> {
  openAuthModal('register')
  routes.set('POST /api/auth/register', answer)
  await type('auth-email', ADDRESS)
  await type('auth-password', password)
  await press('auth-submit')
}

async function askForLink(answer: Answer): Promise<void> {
  await toSignIn()
  await press('auth-forgot-link')
  routes.set('POST /api/auth/forgot-password', answer)
  await type('auth-email', ADDRESS)
  await press('auth-submit')
}

async function askForCode(): Promise<void> {
  routes.set('POST /api/auth/email-code/request', json({ ceremony: 'c-2' }))
  await press('auth-email-code-link')
  await type('auth-email', ADDRESS)
  await press('auth-submit')
  await seen('auth-email-code-form')
}

async function toSecondFactor(): Promise<void> {
  await sendSignIn(json({ twofaRequired: true, ceremony: 'c-3' }))
  await seen('auth-twofa-form')
}

async function toPhone(code: Answer, poll = json({ status: 'pending' })) {
  await toSignIn()
  routes.set('POST /api/auth/device/start', code)
  routes.set('POST /api/auth/device/poll', poll)
  await press('auth-phone')
  await seen('phone-sign-in')
}

/** Opened by a confirm link nobody here is signed in for (confirm-link.ts). */
async function toConfirm(password: boolean): Promise<void> {
  openAuthModal('login', { confirming: { email: ADDRESS, password } })
  await seen('auth-email')
}

const deviceCode = json({
  code: 'ABCD2345',
  pollToken: 'p-1',
  expiresInSeconds: 245,
})

async function withGoogle(answer: Answer): Promise<void> {
  await toSignIn()
  routes.set('POST /api/auth/google/start', answer)
  await press('auth-google')
}

async function withPasskey(
  answer: () => Promise<Credential | null>,
): Promise<void> {
  await toSignIn()
  passkeyWindow = answer
  await press('auth-passkey')
  await seen('auth-error')
}

const refusedBy = (name: string) => (): Promise<never> =>
  Promise.reject(new DOMException('refused', name))

/** The way to each state of the window, once it is on the page. */
export const WINDOW = {
  'the sign-in form': toSignIn,
  'the password shown': async () => {
    await toSignIn()
    await press('auth-password-toggle')
  },
  'a sign-in on its way': async () => {
    await sendSignIn(pending)
    await atIt('auth-submit')
  },
  'a sign-in refused': async () => {
    await sendSignIn(json({ error: 'Invalid email or password' }, 401))
    await seen('auth-error')
  },
  'a sign-in nobody answered': async () => {
    await sendSignIn(unplugged)
    await seen('auth-error')
  },
  'the passkey window closed': () => withPasskey(refusedBy('NotAllowedError')),
  'a passkey at another address': () => withPasskey(refusedBy('SecurityError')),
  'no passkey picked': () => withPasskey(async () => null),
  'Google opening': async () => {
    await withGoogle(pending)
    await atIt('auth-google')
  },
  'Google out of reach': async () => {
    await withGoogle(unplugged)
    await seen('auth-error')
  },
  'the sign-up form': async () => {
    openAuthModal('register')
    await seen('auth-display-name')
  },
  'a password that will not do': async () => {
    await sendSignUp('short', pending)
    await seen('auth-error')
  },
  'a sign-up on its way': async () => {
    await sendSignUp(PASSWORD, pending)
    await atIt('auth-submit')
  },
  'a new password asked for': async () => {
    await toSignIn()
    await press('auth-forgot-link')
  },
  'the link on its way': async () => {
    await askForLink(pending)
    await atIt('auth-submit')
  },
  'the link sent': async () => {
    await askForLink(json({ ok: true }))
    await seen('auth-forgot-sent')
  },
  'a code asked for': async () => {
    await toSignIn()
    await press('auth-email-code-link')
  },
  'the code sent': async () => {
    await toSignIn()
    await askForCode()
  },
  'the code sent again': async () => {
    await toSignIn()
    await askForCode()
    await press('auth-email-code-back')
    await askForCode()
  },
  'the code being checked': async () => {
    await toSignIn()
    await askForCode()
    routes.set('POST /api/auth/email-code/verify', pending)
    await type('auth-email-code-input', '123456')
    await press('auth-email-code-submit')
    await atIt('auth-email-code-submit')
  },
  'the second factor': toSecondFactor,
  'the second factor being checked': async () => {
    await toSecondFactor()
    routes.set('POST /api/auth/2fa/verify', pending)
    await type('auth-twofa-code', '123456')
    await press('auth-twofa-submit')
    await atIt('auth-twofa-submit')
  },
  'an address to confirm': () => toConfirm(true),
  'an address being confirmed': async () => {
    await toConfirm(true)
    routes.set('POST /api/auth/login', pending)
    await type('auth-password', PASSWORD)
    await press('auth-submit')
    await atIt('auth-submit')
  },
  'an address to confirm with a code': async () => {
    await toConfirm(true)
    await press('auth-confirm-by-code')
  },
  'an address to confirm, and no password': () => toConfirm(false),
  'the phone, before its code': () => toPhone(pending),
  'the phone, out of reach': async () => {
    await toPhone(unplugged)
    await screen.findByRole('alert')
  },
  "the phone's code": async () => {
    await toPhone(deviceCode)
    await seen('phone-sign-in-code')
  },
  "the phone's code, too old": async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    await toPhone(deviceCode, json({ status: 'expired' }))
    await seen('phone-sign-in-code')
    await vi.advanceTimersByTimeAsync(3000)
    await seen('phone-sign-in-expired')
  },
} satisfies Record<string, () => Promise<void>>

const session = (created: boolean): Answer =>
  json({
    token: `header.${btoa(JSON.stringify({ sub: 'user-1', provider: 'password', exp: 4102444800 }))}.signature`,
    userId: 'user-1',
    isNew: created,
    ...account({}, 'Alex'),
  })

/** Sign in, or sign up, to the end: the window closes and a toast says so. */
export async function landIn(how: 'sign in' | 'sign up'): Promise<void> {
  if (how === 'sign in') await sendSignIn(session(false))
  else await sendSignUp(PASSWORD, session(true))
  await waitFor(() => {
    if (screen.queryByTestId('auth-modal-overlay') !== null) {
      throw new Error('the window is still open')
    }
  })
}

// ------------------------------------------------------------
// The pill in the header
// ------------------------------------------------------------

/** Who the pill is drawn for, before it is on the page. */
export const PILL = {
  'before it knows': () => {
    signedIn()
    routes.set('GET /api/auth/me', pending)
  },
  'signed out': () => undefined,
  'signed in': () => signedIn(),
  'signed in, with no name': () => signedIn({}, ''),
} satisfies Record<string, () => void>

/** The pill as it settles: still asking, or with the gift beside it. */
export async function pillUp(who: keyof typeof PILL): Promise<void> {
  if (who === 'before it knows') return seen('header-auth-probe')
  await seen(who === 'signed out' ? 'header-signin' : 'header-account')
  await seen('header-promo-pill')
}

/** The question before a sign-out, and the sign-out itself. */
export const askToSignOut = (): Promise<void> => press('header-logout')
export const signOutForGood = (): Promise<void> => press('confirm-delete')

// ------------------------------------------------------------
// The strip over Home
// ------------------------------------------------------------

/** The ways in the strip offers back on the website. */
export const WAYS_BACK: readonly SignInMethod[] = [
  'passkey',
  'google',
  'emailcode',
  'password',
]

/** This device was signed in to once, that way. */
export const cameInBy = (method: SignInMethod): void =>
  rememberSignInMethod(method)

export const stripUp = (): Promise<void> => seen('returning-signin')

/** The strip's own button, and how it goes. */
export async function pressStrip(how: 'fails' | 'takes its time') {
  routes.set(
    'POST /api/auth/google/start',
    how === 'fails' ? unplugged : pending,
  )
  await press('returning-signin-action')
  if (how === 'fails') await seen('returning-signin-error')
  else await atIt('returning-signin-action')
}

// ------------------------------------------------------------
// The row in Settings
// ------------------------------------------------------------

/** The row's button, and what comes of it. */
export async function pressResend(
  how: 'fails' | 'takes its time' | 'goes',
): Promise<void> {
  signedIn({ emailVerified: false })
  routes.set(
    'POST /api/auth/resend-verification',
    { fails: unplugged, 'takes its time': pending, goes: json({ sent: true }) }[
      how
    ],
  )
  fireEvent.click(screen.getByRole('button'))
  await waitFor(() => {
    const button = screen.queryByRole('button') as HTMLButtonElement | null
    if (
      how === 'goes'
        ? button !== null
        : button?.disabled !== (how === 'takes its time')
    ) {
      throw new Error('the row has not moved')
    }
  })
}
