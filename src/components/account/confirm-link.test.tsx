// ============================================================
// The confirm link, finished in the app
// ============================================================
//
// The page behind the mailed link hands it over as #everify=…. What the
// singer sees then depends on who is signed in here, so each test opens the
// page with the link in its address, the nudge and the sign-in window on it,
// and a stand-in for the server that answers as the worker does.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  API_BASE_URL: 'http://api.test',
}))
vi.mock('@/components/LegalLinks', () => ({ SignUpLegalLine: () => null }))
// No launch gift to claim: the note is the link's own.
vi.mock('@/stores/launch-gift-store', () => ({
  confirmedGiftMessage: async () => null,
  signUpGiftMessage: () => null,
}))

const ADDRESS = 'singer@example.test'
const PASSWORD = 'longer-password-1'
const CONFIRMED = 'Email confirmed. Your account is all set'

const tokenFor = (sub: string): string =>
  `header.${btoa(JSON.stringify({ sub, provider: 'password', exp: 4102444800 }))}.signature`
const MINE = tokenFor('mine')
const OTHER = tokenFor('other')

/** What the worker knows, and what it was asked. */
let world: {
  hasPassword: boolean
  confirmed: boolean
  link: 'good' | 'expired' | 'used' | 'unanswered'
  asked: string[]
  /** The answer about the link, kept back until this settles. */
  held?: Promise<void>
}

function verifyEmail(session: string | null): Response {
  if (world.link === 'unanswered') throw new TypeError('Failed to fetch')
  if (world.link !== 'good') {
    const error = world.link === 'expired' ? 'expired' : 'invalid_or_used'
    return Response.json({ error }, { status: 410 })
  }
  if (!world.confirmed && session !== `Bearer ${MINE}`) {
    return Response.json(
      {
        error: 'sign_in_first',
        email: ADDRESS,
        password: world.hasPassword,
      },
      { status: 409 },
    )
  }
  world.confirmed = true
  world.link = 'used'
  return Response.json({ ok: true })
}

function answer(input: unknown, init?: RequestInit): Response {
  const { pathname } = new URL(String(input))
  const session = new Headers(init?.headers).get('Authorization')
  const signedIn = (): Response =>
    Response.json({ token: MINE, userId: 'mine', isNew: false, user: {} })
  world.asked.push(pathname.replace('/api/auth/', ''))
  switch (pathname) {
    case '/api/auth/verify-email':
      return verifyEmail(session)
    case '/api/auth/login':
      return signedIn()
    case '/api/auth/email-code/request':
      return Response.json({ ok: true, ceremony: 'c-1' })
    case '/api/auth/email-code/verify':
      // The code confirms the address by itself.
      world.confirmed = true
      return signedIn()
    case '/api/auth/me':
      return Response.json({
        user: {
          id: 'mine',
          authProvider: 'password',
          email: ADDRESS,
          emailVerified: world.confirmed,
        },
        profile: null,
      })
    default:
      return Response.json({ error: 'Not found' }, { status: 404 })
  }
}

/** The page as the link opens it. A fresh copy of the app each time: what it
 *  was handed lives in memory. */
async function open(hash = '#everify=the-link', session?: string) {
  vi.resetModules()
  history.replaceState(null, '', `/${hash}`)
  const users = await import('@/db/services/user-service')
  users.setAuthToken(session ?? null)
  const auth = await import('@/db/services/auth-service')
  const link = await import('@/db/services/auth-confirm-link-service')
  link.consumeConfirmLink()
  auth.consumeEmailVerifyRedirect()
  const { VerifyEmailBanner } = await import('./VerifyEmailBanner')
  const { AuthModal } = await import('./AuthModal')
  const { notifications } = await import('@/stores/notifications-store')
  render(() => (
    <>
      <VerifyEmailBanner placement="inline" />
      <VerifyEmailBanner placement="floating" />
      <AuthModal />
    </>
  ))
  return {
    auth,
    notes: () => notifications().map((note) => note.message),
  }
}

const windowIsUp = (): boolean =>
  screen.queryByTestId('auth-modal-overlay') !== null

const type = (id: string, value: string): boolean =>
  fireEvent.input(screen.getByTestId(id), { target: { value } })

const timesAsked = (route: string): number =>
  world.asked.filter((one) => one === route).length

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  world = { hasPassword: true, confirmed: false, link: 'good', asked: [] }
  vi.stubGlobal('fetch', async (input: unknown, init?: RequestInit) => {
    const said = answer(input, init)
    if (String(input).endsWith('/verify-email')) await world.held
    return said
  })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  history.replaceState(null, '', '/')
})

describe('a browser signed in to the account', () => {
  it('confirms at once, and asks for nothing', async () => {
    const { notes } = await open('#everify=the-link', MINE)
    expect(window.location.hash).toBe('')

    await waitFor(() => expect(notes()).toEqual([CONFIRMED]))
    expect(windowIsUp()).toBe(false)
    expect(timesAsked('verify-email')).toBe(1)
    expect(screen.queryByTestId('verify-email-banner')).toBeNull()
  })
})

describe('any other browser', () => {
  it.each([
    ['signed in to nothing', undefined],
    ['signed in to another account', OTHER],
  ])('%s is asked for the password once', async (_, session) => {
    const { notes } = await open('#everify=the-link', session)
    await waitFor(() => expect(windowIsUp()).toBe(true))

    const address = screen.getByTestId('auth-email') as HTMLInputElement
    expect(address.value).toBe(ADDRESS)
    expect(address.readOnly).toBe(true)
    // Nothing that signs in to some other account.
    for (const id of ['auth-google', 'auth-phone', 'auth-switch-register']) {
      expect(screen.queryByTestId(id)).toBeNull()
    }

    type('auth-password', PASSWORD)
    fireEvent.click(screen.getByTestId('auth-submit'))

    await waitFor(() => expect(notes()).toEqual([CONFIRMED]))
    expect(windowIsUp()).toBe(false)
    expect(world.confirmed).toBe(true)
  })

  it('takes a mailed code instead', async () => {
    const { notes } = await open()
    fireEvent.click(await screen.findByTestId('auth-confirm-by-code'))
    fireEvent.click(screen.getByTestId('auth-submit'))
    await screen.findByTestId('auth-email-code-form')
    type('auth-email-code-input', '123456')
    fireEvent.click(screen.getByTestId('auth-email-code-submit'))

    await waitFor(() => expect(notes()).toEqual([CONFIRMED]))
    expect(windowIsUp()).toBe(false)
  })

  it('keeps the keyboard in the window on the way to a code', async () => {
    await open()
    const byCode = await screen.findByTestId('auth-confirm-by-code')
    // The captcha keeps its answer in a hidden field of the form.
    const captcha = document.createElement('input')
    captcha.type = 'hidden'
    screen.getByRole('dialog').prepend(captcha)

    fireEvent.click(byCode)
    await waitFor(() => {
      expect(document.activeElement).not.toBe(byCode)
      expect(document.activeElement).not.toBe(document.body)
    })
    expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(
      true,
    )
  })

  it('never asks for a password the account does not have', async () => {
    world.hasPassword = false
    await open()
    await waitFor(() => expect(windowIsUp()).toBe(true))

    expect(screen.queryByTestId('auth-password')).toBeNull()
    expect(screen.queryByTestId('auth-switch-login')).toBeNull()
    expect(screen.getByTestId('auth-submit').textContent).toBe(
      'Email me a code',
    )
  })

  it('may close the window, and a later sign-in still confirms', async () => {
    const { auth, notes } = await open()
    fireEvent.click(await screen.findByTestId('auth-modal-close'))
    expect(windowIsUp()).toBe(false)
    expect(world.link).toBe('good')

    await auth.loginWithPassword(ADDRESS, PASSWORD)
    await waitFor(() => expect(notes()).toEqual([CONFIRMED]))
    expect(windowIsUp()).toBe(false)
  })

  it('is not asked when the sign-in came while the link was out', async () => {
    let arrive = (): void => {}
    world.held = new Promise((resolve) => {
      arrive = resolve
    })
    const { auth, notes } = await open()
    await waitFor(() => expect(timesAsked('verify-email')).toBe(1))
    await auth.loginWithPassword(ADDRESS, PASSWORD)
    world.held = undefined
    arrive()

    await waitFor(() => expect(notes()).toEqual([CONFIRMED]))
    expect(windowIsUp()).toBe(false)
  })

  it('is asked once, whoever signs in after that', async () => {
    const { auth } = await open()
    fireEvent.click(await screen.findByTestId('auth-modal-close'))

    auth.adoptSession({ token: OTHER } as Parameters<
      typeof auth.adoptSession
    >[0])
    await waitFor(() => expect(timesAsked('verify-email')).toBe(2))
    await waitFor(() => expect(timesAsked('me')).toBe(1))
    expect(windowIsUp()).toBe(false)
  })
})

describe('a link that does nothing', () => {
  it.each([
    [
      'expired',
      'That confirmation link has expired. Use Resend to get a fresh one',
    ],
    ['used', 'That confirmation link is no longer valid'],
  ] as const)('says so when it is %s', async (link, line) => {
    world.link = link
    const { notes } = await open()
    await waitFor(() => expect(notes()).toEqual([line]))
    expect(windowIsUp()).toBe(false)
  })

  it('is kept when nobody answered', async () => {
    world.link = 'unanswered'
    const { auth, notes } = await open()
    await waitFor(() =>
      expect(notes()).toContain(
        "Couldn't reach Mercury Pitch's servers. Check your connection and try again.",
      ),
    )
    expect(windowIsUp()).toBe(false)

    world.link = 'good'
    await auth.loginWithPassword(ADDRESS, PASSWORD)
    await waitFor(() => expect(notes()).toContain(CONFIRMED))
  })

  it('is not taken for an outcome', async () => {
    const { auth } = await open('#everify=the-link', MINE)
    history.replaceState(null, '', '/#everify=the-link')
    auth.consumeEmailVerifyRedirect()
    expect(window.location.hash).toBe('#everify=the-link')
    expect(auth.takeEmailVerifyResult()).toBeNull()
  })
})
