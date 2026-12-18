// ============================================================
// The sign-in sheet in the pseudo-language: nothing left in plain English
// ============================================================
//
// Every pane's title, its words, its buttons and its links, the sheet's
// own name and its two round buttons, and each failure the sheet writes
// itself come through the language layer (sign-in.messages.ts), so a page
// in the pseudo-language shows none of them in plain English. What it
// still shows, each named where it is asserted: the address a code went
// to, which the singer typed. The small print and the code's line are one
// message each, drawn around their links and the address, so those lines
// are swept whole (src/tests/helpers/pseudo-rich.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import type * as NativeSignIn from '@/features/account/native-sign-in'
import { NativeSignInError } from '@/features/account/native-sign-in'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests } from '@/lib/i18n/testing'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import type * as AccountState from './account-state'
import { openSignIn, resetSignIn } from './sign-in-state'
import { SignInSheet } from './SignInSheet'

const stand = vi.hoisted(() => ({
  apple: vi.fn(),
  google: vi.fn(),
  request: vi.fn(),
  twofa: vi.fn(),
  notify: vi.fn(),
}))

vi.mock('@/features/account/native-sign-in', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeSignIn>()),
  signInWithApple: stand.apple,
  signInWithGoogle: stand.google,
}))
vi.mock('@/features/account/sign-in-methods', () => ({
  appleSignInOffered: () => true,
  nativeGoogleSignInOffered: () => true,
  webGoogleSignInOffered: () => false,
}))
vi.mock('@/db/services/auth-email-code-service', () => ({
  requestLoginCode: stand.request,
  verifyLoginCode: vi.fn(),
}))
vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  takeNativeTwofaChallenge: () => null,
}))
vi.mock('@/db/services/auth-mfa-service', () => ({ verifyTwofa: stand.twofa }))
vi.mock('@/db/services/voiceprint-service', () => ({
  adoptDeviceVoiceprints: vi.fn(async () => 0),
  buildVoiceprintHint: vi.fn(() => undefined),
}))
vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  showNotification: stand.notify,
}))
vi.mock('./account-fill', () => ({ markAccountFillDue: vi.fn() }))
vi.mock('./voiceprint-ask', () => ({ askAfterSignIn: vi.fn() }))
vi.mock('./account-state', async (importOriginal) => ({
  ...(await importOriginal<typeof AccountState>()),
  refreshAccount: vi.fn(async () => undefined),
}))

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** The lines drawn around an element: one message each. */
const RICH = '.mp-signin__fine, .mp-signin__lead'

const SESSION = {
  token: 'header.body.signature',
  userId: 'user-1',
  isNew: false,
  user: {},
}

let view: RenderedShell | null = null

function q(testId: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)
}

function sheet(): HTMLElement {
  const found = q('signin-sheet')
  if (found === null) throw new Error('the sign-in sheet?')
  return found
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

function type(testId: string, value: string): void {
  const input = q(testId) as HTMLInputElement
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

beforeEach(() => {
  for (const fn of Object.values(stand)) fn.mockReset()
  resetSignIn()
  setAppLocale('en-XA')
  view = renderShell(() => <SignInSheet />)
})

afterEach(() => {
  resetSignIn()
  view?.unmount()
  view = null
  resetLocaleForTests()
})

describe('the sign-in sheet in the pseudo-language', () => {
  it("says the ways in, the small print and the sheet's own names in the layer's words", () => {
    openSignIn()

    expect(plainEnglishAcross(sheet(), RICH)).toEqual([])
    expect(
      document
        .querySelector('[role="dialog"][aria-label]')
        ?.getAttribute('aria-label'),
    ).toMatch(PSEUDO)
    expect(sheet().querySelector('.mp-signin__title')?.textContent).toMatch(
      PSEUDO,
    )
  })

  it("says each pane in the layer's words, but the address the singer typed", async () => {
    stand.request.mockResolvedValue('ceremony-1')
    openSignIn()

    q('signin-email')?.click()
    expect(plainEnglishAcross(sheet(), RICH)).toEqual([])

    type('signin-email-input', 'singer@example.test')
    q('signin-send-code')?.click()
    await settle()
    expect(sheet().dataset.pane).toBe('code')
    // The address the code went to: the singer's own.
    expect(
      plainEnglishAcross(sheet(), RICH, { names: ['singer@example.test'] }),
    ).toEqual([])
    expect(sheet().querySelector('strong')?.textContent).toBe(
      'singer@example.test',
    )

    q('signin-resend')?.click()
    await settle()
    expect(sheet().querySelector('.mp-signin__notes')).not.toBeNull()
    expect(
      plainEnglishAcross(sheet(), RICH, { names: ['singer@example.test'] }),
    ).toEqual([])

    q('signin-back')?.click()
    q('signin-back')?.click()
    q('signin-use-password')?.click()
    expect(sheet().dataset.pane).toBe('password')
    expect(plainEnglishAcross(sheet(), RICH)).toEqual([])
  })

  it("says the second factor's pane and the note once in, in the layer's words", async () => {
    stand.apple.mockResolvedValue({ twofaRequired: true, ceremony: 'owed-1' })
    stand.twofa.mockResolvedValue(SESSION)
    openSignIn()
    q('signin-apple')?.click()
    await settle()

    expect(sheet().dataset.pane).toBe('twofa')
    expect(plainEnglishAcross(sheet(), RICH)).toEqual([])

    type('signin-twofa-input', '123456')
    q('signin-twofa-submit')?.click()
    await settle()
    expect(stand.notify.mock.calls.map(([text]) => text)).toEqual([
      expect.stringMatching(PSEUDO),
    ])
  })

  it("says each failure the sheet writes itself in the layer's words", async () => {
    stand.google.mockRejectedValue(
      new NativeSignInError('network', 'Could not reach the server.'),
    )
    stand.apple.mockRejectedValue(
      new NativeSignInError('invalid_token', 'Invalid identity token'),
    )
    openSignIn()

    q('signin-google')?.click()
    await settle()
    expect(q('signin-offline')).not.toBeNull()
    expect(plainEnglishAcross(sheet(), RICH)).toEqual([])

    q('signin-apple')?.click()
    await settle()
    expect(q('signin-error')?.textContent).toMatch(PSEUDO)

    stand.google.mockRejectedValue(
      new NativeSignInError('unavailable', 'The plugin could not start.'),
    )
    q('signin-google')?.click()
    await settle()
    expect(q('signin-error')?.textContent).toMatch(PSEUDO)
    expect(plainEnglishAcross(sheet(), RICH)).toEqual([])
  })
})
