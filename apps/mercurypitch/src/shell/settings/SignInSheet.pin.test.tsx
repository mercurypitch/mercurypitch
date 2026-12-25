// ============================================================
// The sign-in sheet, pinned: each line built with a value
// ============================================================
//
// What the sheet says around the address a code went to, around the
// device in hand and the way in that failed, and the lines whose words
// follow an icon or hold a link, each read whole as a singer reads it.
// Written before the move of this English into messages modules
// (CONVENTIONS.md section 9) and left as it is by it.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as NativeSignIn from '@/features/account/native-sign-in'
import { NativeSignInError } from '@/features/account/native-sign-in'
import { PRIVACY_URL, TERMS_URL } from '@/lib/legal-links'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import type * as AccountState from './account-state'
import { openSignIn, resetSignIn } from './sign-in-state'
import { SignInSheet } from './SignInSheet'

const stand = vi.hoisted(() => ({
  apple: vi.fn(),
  google: vi.fn(),
  request: vi.fn(),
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
vi.mock('@/db/services/voiceprint-service', () => ({
  adoptDeviceVoiceprints: vi.fn(async () => 0),
  buildVoiceprintHint: vi.fn(() => undefined),
}))
vi.mock('./account-fill', () => ({ markAccountFillDue: vi.fn() }))
vi.mock('./voiceprint-ask', () => ({ askAfterSignIn: vi.fn() }))
vi.mock('./account-state', async (importOriginal) => ({
  ...(await importOriginal<typeof AccountState>()),
  refreshAccount: vi.fn(async () => undefined),
}))

const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'

function actAsTablet(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(ANDROID_TABLET)
  return () => agent.mockRestore()
}

const DEVICES = [
  ['phone', (): (() => void) => () => undefined],
  ['iPad', actAsIpad],
  ['tablet', actAsTablet],
] as const

let view: RenderedShell | null = null
let restore: (() => void) | null = null

function q(testId: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)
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
  stand.apple.mockReset()
  stand.google.mockReset()
  stand.request.mockReset()
  resetSignIn()
  view = renderShell(() => <SignInSheet />)
})

afterEach(() => {
  resetSignIn()
  view?.unmount()
  view = null
  restore?.()
  restore = null
})

describe('the ways in', () => {
  it('reads each button whole after its mark', () => {
    openSignIn()

    expect([
      q('signin-apple')?.textContent,
      q('signin-google')?.textContent,
      q('signin-email')?.textContent,
    ]).toEqual([
      'Continue with Apple',
      'Continue with Google',
      'Email me a code',
    ])
  })

  it('reads the small print whole, its two links to the Terms and the Privacy policy', () => {
    openSignIn()

    const fine = document.querySelector<HTMLElement>('.mp-signin__fine')
    const links = [...(fine?.querySelectorAll('a') ?? [])].map((a) => [
      a.textContent,
      a.getAttribute('href'),
    ])

    expect(fine?.textContent).toBe(
      'New here? Any of these sets up your account as you sign in. By continuing you accept the Terms and the Privacy policy.',
    )
    expect(links).toEqual([
      ['Terms', TERMS_URL],
      ['Privacy policy', PRIVACY_URL],
    ])
  })
})

describe('the code pane', () => {
  it('names the address the code went to, in bold, in one sentence', async () => {
    stand.request.mockResolvedValue('ceremony-1')
    openSignIn()
    q('signin-email')?.click()
    type('signin-email-input', 'singer@example.test')
    q('signin-send-code')?.click()
    await settle()

    const lead = document.querySelector<HTMLElement>(
      '[data-pane="code"] .mp-signin__lead',
    )

    expect(lead?.textContent).toBe(
      'A six-digit code is on its way to singer@example.test. It expires in 10\u00a0minutes.',
    )
    expect(lead?.querySelector('strong')?.textContent).toBe(
      'singer@example.test',
    )
  })
})

describe('a way in that fails', () => {
  it.each(DEVICES)(
    'names a lost connection, and the practice safe on this %s',
    async (noun, actAs) => {
      restore = actAs()
      stand.google.mockRejectedValue(
        new NativeSignInError('network', 'Could not reach the server.'),
      )
      openSignIn()

      q('signin-google')?.click()
      await settle()

      expect(q('signin-offline')?.textContent).toBe(
        `Mercury Pitch could not reach your account. Check the connection and try again. You are still practicing on this ${noun}.`,
      )
      expect(q('signin-offline')?.querySelector('strong')?.textContent).toBe(
        'Mercury Pitch could not reach your account.',
      )
    },
  )

  it.each(DEVICES)(
    'says Apple and Google sign-in are not available on this %s',
    async (noun, actAs) => {
      restore = actAs()
      const unavailable = new NativeSignInError(
        'unavailable',
        'The plugin could not start.',
      )
      stand.apple.mockRejectedValue(unavailable)
      stand.google.mockRejectedValue(unavailable)
      openSignIn()

      q('signin-apple')?.click()
      await settle()
      const apple = q('signin-error')?.textContent
      q('signin-google')?.click()
      await settle()
      const google = q('signin-error')?.textContent

      expect([apple, google]).toEqual([
        `Apple sign-in is not available on this ${noun}. Choose another way.`,
        `Google sign-in is not available on this ${noun}. Choose another way.`,
      ])
    },
  )

  it("says a refused token for Apple and for Google, never as the singer's mistake", async () => {
    const refused = new NativeSignInError(
      'invalid_token',
      'Invalid identity token',
    )
    stand.apple.mockRejectedValue(refused)
    stand.google.mockRejectedValue(refused)
    openSignIn()

    q('signin-apple')?.click()
    await settle()
    const apple = q('signin-error')?.textContent
    q('signin-google')?.click()
    await settle()
    const google = q('signin-error')?.textContent

    expect([apple, google]).toEqual([
      'Mercury Pitch could not finish signing in with Apple. Try again, or choose another way.',
      'Mercury Pitch could not finish signing in with Google. Try again, or choose another way.',
    ])
  })
})
