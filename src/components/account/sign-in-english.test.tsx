// ============================================================
// What the website's sign-in says, in English, word for word
// ============================================================
//
// The sign-in window in every state it can be in, the pill in the header, the
// strip over Home and the row in Settings that sends the confirmation email
// again: every line each one shows, and every name, tip and hint, in order.
// How each state is reached is src/tests/helpers/sign-in-states.ts's.
//
// Written before this English moved into messages, and left as it was by the
// move. The line about the Terms is the website's legal line and is held by
// its own tests, so it is left out here.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Defaults from '@/lib/defaults'
import { NO_ANSWER_TEXT } from '@/lib/no-answer-copy'
import { createCredential, describeWebAuthnError } from '@/lib/webauthn'
import { notifications } from '@/stores/notifications-store'
import { saidIn } from '@/tests/helpers/said-in'
import { ADDRESS, askToSignOut, cameInBy, closeSignInPage, landIn, openSignInPage, PILL, pillUp, pressResend, pressStrip, signOutForGood, stripUp, WAYS_BACK, WINDOW, } from '@/tests/helpers/sign-in-states'
import { AuthModal } from './AuthModal'
import { EmailVerificationRow } from './EmailVerificationRow'
import { HeaderAccount } from './HeaderAccount'
import { ReturningSignIn } from './ReturningSignIn'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))
vi.mock('@/components/LegalLinks', () => ({ SignUpLegalLine: () => null }))
// Signing out loads these two behind the page, and a file whose last test signs
// out could end while they are still on their way. Each has tests of its own.
vi.mock('@/db/services/grant-flush', () => ({
  flushGrants: vi.fn(),
  discardPendingGrants: vi.fn(),
}))
vi.mock('@/features/challenges/weekly-service', () => ({
  setAdminKey: vi.fn(),
}))

beforeEach(openSignInPage)
afterEach(() => {
  cleanup()
  closeSignInPage()
})

const said = (id: string): string[] => saidIn(screen.getByTestId(id))
const toasts = (): string[] => notifications().map(({ message }) => message)

/** The sign-in form from its first line, with what differs by its state. */
const signIn = ({
  google = 'Continue with Google',
  reveal = 'Show password',
  error = [] as string[],
  submit = 'Sign in',
} = {}): string[] => [
  'Sign in',
  'name: Close',
  'Keep your progress and credits on every device.',
  google,
  'name: Sign in with your phone',
  'tip: Sign in with your phone',
  'Phone',
  'or use email',
  'hint: you@example.com',
  'Email',
  'hint:  ',
  'Password',
  `name: ${reveal}`,
  `tip: ${reveal}`,
  'Email me a code',
  'Use a passkey',
  'Forgot password?',
  ...error,
  submit,
  'New to MercuryPitch? Create an account',
]

const signUp = ({ error = [] as string[], submit = 'Create account' } = {}) => [
  'Create your account',
  'name: Close',
  'Keep your progress and credits on every device.',
  'Continue with Google',
  'or use email',
  'hint: How you appear on leaderboards',
  'Display name (optional)',
  'hint: you@example.com',
  'Email',
  'hint: At least 8 characters',
  'Password',
  'name: Show password',
  'tip: Show password',
  '8+ characters',
  'a letter',
  'a number',
  'Mail me:',
  'my practice week',
  'product updates',
  ...error,
  submit,
  'Already have an account? Sign in',
]

const newPassword = (submit = 'Send reset link'): string[] => [
  'Reset your password',
  'name: Close',
  "Enter your account email and we'll send you a link to choose a new password.",
  'hint: you@example.com',
  'Email',
  submit,
  'Remembered it? Back to sign in',
]

const codeSent = ({ submit = 'Sign in', again = [] as string[] } = {}) => [
  'Check your inbox',
  'name: Close',
  `If an account exists for ${ADDRESS}, a six-digit code is on its way. It expires in 10 minutes.`,
  'hint: 123456',
  'Code',
  submit,
  ...again,
  'Back to sign in',
]

const secondFactor = (submit = 'Sign in'): string[] => [
  'Enter your code',
  'name: Close',
  'Open your authenticator app and enter the six-digit code. No app to hand? One of your recovery codes works here too.',
  'hint: 123456',
  'Code',
  submit,
  'Start over',
]

const phone = (...lines: string[]): string[] => [
  'Sign in with your phone',
  'name: Close',
  ...lines,
  'Use email and password instead',
]

const confirming = (submit: string): string[] => [
  'Confirm your email',
  'name: Close',
  'Enter your password once, so we know this account and this inbox belong to the same person.',
  'hint: you@example.com',
  'Email',
  'hint:  ',
  'Password',
  'name: Show password',
  'tip: Show password',
  'Forgot password?',
  submit,
  'Email me a code',
]

const WINDOW_SAYS: Record<keyof typeof WINDOW, string[]> = {
  'the sign-in form': signIn(),
  'the password shown': signIn({ reveal: 'Hide password' }),
  'a sign-in on its way': signIn({ submit: 'Signing in…' }),
  'a sign-in refused': signIn({ error: ['Invalid email or password'] }),
  'a sign-in nobody answered': signIn({
    error: [
      "Couldn't reach Mercury Pitch's servers. Check your connection and try again.",
    ],
  }),
  'the passkey window closed': signIn({ error: ['That was canceled.'] }),
  'a passkey at another address': signIn({
    error: ['Passkeys are not available on this address.'],
  }),
  'no passkey picked': signIn({ error: ['No passkey was offered'] }),
  'Google opening': signIn({ google: 'Opening Google…' }),
  'Google out of reach': signIn({
    error: ['Could not reach Google sign-in. Try again.'],
  }),
  'the sign-up form': signUp(),
  'a password that will not do': signUp({
    error: ["Password doesn't meet the requirements yet."],
  }),
  'a sign-up on its way': signUp({ submit: 'Creating account…' }),
  'a new password asked for': newPassword(),
  'the link on its way': newPassword('Sending…'),
  'the link sent': [
    'Check your inbox',
    'name: Close',
    `If an account exists for ${ADDRESS}, a reset link is on its way. The link expires in 2 hours.`,
    'Back to sign in',
  ],
  'a code asked for': [
    'Sign in with a code',
    'name: Close',
    "Enter your account email and we'll send you a six-digit code. No password needed.",
    'hint: you@example.com',
    'Email',
    'Email me a code',
    'Rather use your password? Back to sign in',
  ],
  'the code sent': codeSent(),
  'an address to confirm': confirming('Confirm email'),
  'an address being confirmed': confirming('Confirming…'),
  'an address to confirm with a code': [
    'Confirm your email',
    'name: Close',
    "We'll email you a six-digit code. Using it confirms the address, removes the current password and signs out your other devices.",
    'hint: you@example.com',
    'Email',
    'Email me a code',
    'Rather use your password? Back to sign in',
  ],
  'an address to confirm, and no password': [
    'Confirm your email',
    'name: Close',
    "We'll email you a six-digit code. Using it confirms the address and signs out your other devices.",
    'hint: you@example.com',
    'Email',
    'Email me a code',
  ],
  'the code sent again': codeSent({
    again: [
      'Still nothing? Check the address and your spam folder, or try again in an hour.',
    ],
  }),
  'the code being checked': codeSent({ submit: 'Checking…' }),
  'the second factor': secondFactor(),
  'the second factor being checked': secondFactor('Checking…'),
  'the phone, before its code': phone('Getting a code…'),
  'the phone, out of reach': phone(
    "Could not reach MercuryPitch. Check this device's connection and try again.",
    'Try again',
  ),
  "the phone's code": phone(
    `Scan this with your phone, or open ${window.location.host} on it and enter the code.`,
    'name: Scan to sign this device in',
    'Code',
    'ABCD 2345',
    'Expires in 4:05',
    'Waiting for you to confirm on your phone…',
    'You will be asked to confirm there. Nobody can sign in here just by reading this code.',
  ),
  "the phone's code, too old": phone(
    'That code has expired.',
    'Show a new code',
  ),
}

describe('the sign-in window', () => {
  it.each(Object.entries(WINDOW))('%s', async (state, reach) => {
    render(() => <AuthModal />)

    await reach()

    expect(said('auth-modal-overlay')).toEqual(
      WINDOW_SAYS[state as keyof typeof WINDOW],
    )
  })

  it.each([
    ['the link sent', ADDRESS],
    ['the code sent', ADDRESS],
    ["the phone's code", window.location.host],
  ] as const)('%s, with %s in bold', async (state, name) => {
    render(() => <AuthModal />)

    await WINDOW[state]()

    expect(
      [...document.querySelectorAll('strong')].map((it) => it.textContent),
    ).toEqual([name])
  })

  it("counts the time the phone's code has left", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    render(() => <AuthModal />)
    await WINDOW["the phone's code"]()

    await vi.advanceTimersByTimeAsync(6500)

    expect(said('auth-modal-overlay')).toContain('Expires in 3:59')
  })

  it.each([
    ['sign in', 'Signed in'],
    ['sign up', 'Account created. Your progress is now synced.'],
  ] as const)('closes with a word on a %s', async (how, line) => {
    render(() => <AuthModal />)

    await landIn(how)

    expect(toasts()).toEqual([line])
  })
})

describe('a passkey that did not work', () => {
  const said = (error: unknown): string => describeWebAuthnError(error)

  it.each([
    ['AbortError', ''],
    ['NotAllowedError', 'That was canceled.'],
    [
      'InvalidStateError',
      'This device already has a passkey for your account.',
    ],
    ['SecurityError', 'Passkeys are not available on this address.'],
  ])("puts the browser's %s in words", (name, line) => {
    expect(said(new DOMException('refused', name))).toBe(line)
  })

  it('says when the browser came back with none', async () => {
    const user = { id: 'AAAA', name: ADDRESS, displayName: 'Alex' }
    vi.mocked(navigator.credentials.create).mockResolvedValue(null)

    await expect(
      createCredential({ challenge: 'AAAA', user }).catch(said),
    ).resolves.toBe('No passkey was created')
  })

  it("passes the server's own sentence on, and has one for the rest", () => {
    expect(said(new Error('Passkeys are not set up here'))).toBe(
      'Passkeys are not set up here',
    )
    expect(said('nothing anybody threw')).toBe('That did not work.')
  })

  // "Failed to fetch" in Chrome, "Load failed" on an iPhone.
  it("never passes on the browser's own words for no network", () => {
    expect(said(new TypeError('Failed to fetch'))).toBe(NO_ANSWER_TEXT)
  })
})

describe('the pill in the header', () => {
  const GIFT = ['tip: Claim up to 5 free song separations', 'Promo']
  const SAYS: Record<keyof typeof PILL, string[]> = {
    'before it knows': ['name: Checking sign-in status'],
    'signed out': [...GIFT, 'tip: Sign in', 'Sign in'],
    'signed in': [
      ...GIFT,
      'tip: Account settings',
      'Alex',
      'name: Sign out',
      'tip: Sign out',
    ],
    'signed in, with no name': [
      ...GIFT,
      'tip: Account settings',
      'Account',
      'name: Sign out',
      'tip: Sign out',
    ],
  }

  it.each(Object.entries(PILL))('%s', async (who, before) => {
    before()

    const { container } = render(() => <HeaderAccount />)
    await pillUp(who as keyof typeof PILL)

    expect(saidIn(container)).toEqual(SAYS[who as keyof typeof PILL])
  })

  it('asks before a sign-out, and says it was done', async () => {
    PILL['signed in']()
    render(() => <HeaderAccount />)

    await askToSignOut()
    expect(said('confirm-overlay')).toEqual([
      'Sign out?',
      "Your practice stays on this device. While signed out you keep practicing with the device's own history; sign in again any time to see your account's history and sync.",
      'Cancel',
      ' Sign out',
    ])

    await signOutForGood()
    expect(toasts()).toEqual(['Signed out'])
  })
})

describe('the strip over Home', () => {
  const strip = (
    button: string,
    line = 'Your progress and credits are on your account.',
  ): string[] => [
    'Welcome back',
    line,
    button,
    'Another way',
    'name: Dismiss',
    'tip: Dismiss',
  ]
  const BUTTON = {
    passkey: 'Sign in with your passkey',
    google: 'Continue with Google',
    emailcode: 'Email me a code',
    password: 'Sign in',
    apple: 'Continue with Apple',
  }

  it.each(WAYS_BACK)('offers the way back in: %s', async (method) => {
    cameInBy(method)

    render(() => <ReturningSignIn />)
    await stripUp()

    expect(said('returning-signin')).toEqual(strip(BUTTON[method]))
  })

  it('says it is at it, and what went wrong', async () => {
    cameInBy('google')
    render(() => <ReturningSignIn />)
    await stripUp()

    await pressStrip('fails')
    expect(said('returning-signin')).toEqual(
      strip(BUTTON.google, 'Could not reach Google sign-in. Try again.'),
    )

    await pressStrip('takes its time')
    expect(said('returning-signin')).toEqual(strip('Just a moment…'))
  })

  it('says that the passkey window was closed', async () => {
    cameInBy('passkey')
    render(() => <ReturningSignIn />)
    await stripUp()

    await pressStrip('fails')

    expect(said('returning-signin')).toEqual(
      strip(BUTTON.passkey, 'That was canceled.'),
    )
  })
})

describe('the row that sends the confirmation again', () => {
  const row = (...lines: string[]): string[] => [
    'Email confirmation',
    `${ADDRESS} is not confirmed yet. The link is in the email we sent; if it never arrived, send a fresh one.`,
    ...lines,
  ]

  it.each([
    [
      'fails',
      [
        'Resend confirmation email',
        'That did not send. Try again in a moment.',
      ],
    ],
    ['takes its time', ['Sending…']],
    ['goes', ['Sent. Check your inbox.']],
  ] as const)('when it %s', async (how, lines) => {
    render(() => <EmailVerificationRow email={ADDRESS} />)
    expect(said('account-email-verification')).toEqual(
      row('Resend confirmation email'),
    )

    await pressResend(how)

    expect(said('account-email-verification')).toEqual(row(...lines))
  })
})
