// ============================================================
// The two mail boxes at sign-up ask, and only send what was ticked
// ============================================================
//
// Two properties, and the first one is the whole feature: both boxes start
// unticked. A pre-ticked consent box is not consent under the GDPR, so a list
// built from one cannot be mailed at all — and nothing about the screen would
// look wrong on the day that was discovered.
//
// The second is that the answers travel WITH the register request. Asking
// afterwards would mean a second call that can fail on its own, leaving an
// account that exists and an answer that does not.

import { fireEvent, render } from '@solidjs/testing-library'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/google-sign-in', () => ({
  startGoogleSignIn: vi.fn(async () => null),
  googleSignInPending: () => false,
  googleSignInUnavailableReason: null,
}))
vi.mock('@/db/services/auth-service', () => ({
  loginWithPassword: vi.fn(),
  registerWithPassword: vi.fn(async () => ({ userId: 'u1' })),
  requestPasswordReset: vi.fn(),
  isTwofaChallenge: () => false,
  takeGoogleTwofaChallenge: vi.fn((): string | null => null),
  takeNativeTwofaChallenge: vi.fn((): string | null => null),
}))
vi.mock('@/db/services/auth-mfa-service', () => ({ verifyTwofa: vi.fn() }))
vi.mock('@/db/services/voiceprint-service', () => ({
  adoptDeviceVoiceprints: vi.fn(async () => 0),
  buildVoiceprintHint: vi.fn(() => undefined),
}))

import { AuthModal } from '@/components/account/AuthModal'
import { registerWithPassword } from '@/db/services/auth-service'
import { closeAuthModal, openAuthModal } from '@/stores/ui-store'

const EMAIL = 'singer@example.com'
const PASSWORD = 'Newsletter123pass'

beforeEach(() => {
  localStorage.clear()
  closeAuthModal()
  vi.clearAllMocks()
})

function fillAndSubmit(
  screen: ReturnType<typeof render>,
  opts: { updates?: boolean; practice?: boolean } = {},
): void {
  fireEvent.input(screen.getByTestId('auth-email'), {
    target: { value: EMAIL },
  })
  fireEvent.input(screen.getByTestId('auth-password'), {
    target: { value: PASSWORD },
  })
  if (opts.practice === true) {
    fireEvent.click(screen.getByTestId('register-practice-mail-optin'))
  }
  if (opts.updates === true) {
    fireEvent.click(screen.getByTestId('register-newsletter-optin'))
  }
  fireEvent.click(screen.getByTestId('auth-submit'))
}

describe('the mail boxes on the register form', () => {
  it('are unticked when the form opens', () => {
    openAuthModal('register')
    const screen = render(() => <AuthModal />)
    const updates = screen.getByTestId(
      'register-newsletter-optin',
    ) as HTMLInputElement
    const practice = screen.getByTestId(
      'register-practice-mail-optin',
    ) as HTMLInputElement
    expect(updates.checked).toBe(false)
    expect(practice.checked).toBe(false)
  })

  it('are the branded control, not a bare browser checkbox', () => {
    // It shipped as a plain <input> the first time. MercuryCheckbox hides
    // the input and draws its own box with an SVG tick, so the tick is
    // what tells the two apart.
    openAuthModal('register')
    const screen = render(() => <AuthModal />)
    const box = screen.getByTestId('register-newsletter-optin')
    expect(box.closest('label')?.querySelector('svg')).not.toBeNull()
  })

  it('are not offered when signing in', () => {
    openAuthModal('login')
    const screen = render(() => <AuthModal />)
    expect(screen.queryByTestId('register-newsletter-optin')).toBeNull()
    expect(screen.queryByTestId('register-practice-mail-optin')).toBeNull()
  })

  it('send product updates alone with the register request', async () => {
    openAuthModal('register')
    const screen = render(() => <AuthModal />)
    fillAndSubmit(screen, { updates: true })
    await vi.waitFor(() => expect(registerWithPassword).toHaveBeenCalled())
    expect(registerWithPassword).toHaveBeenCalledWith(EMAIL, PASSWORD, '', '', {
      newsletterOptIn: true,
      practiceMailOptIn: false,
      practiceMailWords: 'Mail me: my practice week',
      voiceprintHint: undefined,
    })
  })

  it('send the practice week alone, with the words beside it', async () => {
    openAuthModal('register')
    const screen = render(() => <AuthModal />)
    fillAndSubmit(screen, { practice: true })
    await vi.waitFor(() => expect(registerWithPassword).toHaveBeenCalled())
    expect(registerWithPassword).toHaveBeenCalledWith(EMAIL, PASSWORD, '', '', {
      newsletterOptIn: false,
      practiceMailOptIn: true,
      practiceMailWords: 'Mail me: my practice week',
      voiceprintHint: undefined,
    })
  })

  it('send false for both when left alone', async () => {
    openAuthModal('register')
    const screen = render(() => <AuthModal />)
    fillAndSubmit(screen)
    await vi.waitFor(() => expect(registerWithPassword).toHaveBeenCalled())
    expect(registerWithPassword).toHaveBeenCalledWith(EMAIL, PASSWORD, '', '', {
      newsletterOptIn: false,
      practiceMailOptIn: false,
      practiceMailWords: 'Mail me: my practice week',
      voiceprintHint: undefined,
    })
  })

  it('forget their ticks when the form is reopened', () => {
    openAuthModal('register')
    const screen = render(() => <AuthModal />)
    fireEvent.click(screen.getByTestId('register-newsletter-optin'))
    fireEvent.click(screen.getByTestId('register-practice-mail-optin'))
    closeAuthModal()
    openAuthModal('register')
    const updates = screen.getByTestId(
      'register-newsletter-optin',
    ) as HTMLInputElement
    const practice = screen.getByTestId(
      'register-practice-mail-optin',
    ) as HTMLInputElement
    expect(updates.checked).toBe(false)
    expect(practice.checked).toBe(false)
  })
})
