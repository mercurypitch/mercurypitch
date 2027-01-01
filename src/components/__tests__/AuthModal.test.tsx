// ============================================================
// AuthModal Component Tests — sign-in / register / forgot flows
// ============================================================
// Drives the real ui-store open/close signals; the auth-service calls
// are mocked.

import { fireEvent, render, screen, waitFor } from '@solidjs/testing-library'
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import type * as Voiceprints from '@/db/services/voiceprint-service'
import type * as NativeSignIn from '@/features/account/native-sign-in'
import { resetGoogleSignInPending } from '@/lib/google-sign-in'

const mocks = vi.hoisted(() => ({
  loginWithPassword: vi.fn(),
  registerWithPassword: vi.fn(),
  requestPasswordReset: vi.fn(),
  googleSignInUrl: vi.fn(() => 'http://api.test/api/auth/google/start'),
  // Real behaviour, not a constant: the modal branches on this, and a mock
  // that always says "no" would hide a challenge these tests never see.
  isTwofaChallenge: (outcome: unknown) =>
    (outcome as { twofaRequired?: boolean } | null)?.twofaRequired === true,
  takeGoogleTwofaChallenge: vi.fn((): string | null => null),
  takeNativeTwofaChallenge: vi.fn((): string | null => null),
}))

const mfaMocks = vi.hoisted(() => ({ verifyTwofa: vi.fn() }))

const codeMocks = vi.hoisted(() => ({
  requestLoginCode: vi.fn(),
  verifyLoginCode: vi.fn(),
}))

const passkeyMocks = vi.hoisted(() => ({
  // Off by default: jsdom has no authenticator, and every pre-existing test
  // in this file describes a browser without one.
  passkeysAvailable: vi.fn(async () => false),
  platformAuthenticatorAvailable: vi.fn(async () => false),
  conditionalMediationAvailable: vi.fn(async () => false),
  signInWithPasskey: vi.fn(),
}))

vi.mock('@/db/services/auth-service', () => mocks)

vi.mock('@/db/services/auth-mfa-service', () => ({
  verifyTwofa: (...a: unknown[]) => mfaMocks.verifyTwofa(...a),
}))

vi.mock('@/db/services/auth-email-code-service', () => ({
  requestLoginCode: (...a: unknown[]) => codeMocks.requestLoginCode(...a),
  verifyLoginCode: (...a: unknown[]) => codeMocks.verifyLoginCode(...a),
}))

vi.mock('@/db/services/auth-passkey-service', () => ({
  passkeysAvailable: () => passkeyMocks.passkeysAvailable(),
  signInWithPasskey: (...a: unknown[]) => passkeyMocks.signInWithPasskey(...a),
}))

vi.mock('@/lib/webauthn', () => ({
  platformAuthenticatorAvailable: () =>
    passkeyMocks.platformAuthenticatorAvailable(),
  conditionalMediationAvailable: () =>
    passkeyMocks.conditionalMediationAvailable(),
  describeWebAuthnError: (err: unknown) =>
    err instanceof Error ? err.message : 'That did not work.',
}))

// The platform's own answer about which providers exist here. Defaulted to
// the web build, so every pre-existing spec in this file keeps describing a
// browser; the native cases set them.
const platformMocks = vi.hoisted(() => ({
  appleSignInOffered: vi.fn(() => false),
  nativeGoogleSignInOffered: vi.fn(() => false),
  webGoogleSignInOffered: vi.fn(() => true),
}))

const nativeMocks = vi.hoisted(() => ({
  signInWithApple: vi.fn(),
  signInWithGoogle: vi.fn(),
}))

vi.mock('@/features/account/sign-in-methods', () => ({
  appleSignInOffered: () => platformMocks.appleSignInOffered(),
  nativeGoogleSignInOffered: () => platformMocks.nativeGoogleSignInOffered(),
  webGoogleSignInOffered: () => platformMocks.webGoogleSignInOffered(),
}))

// Adoption is watched, and the rest of the module stays real: it is the
// side effect an account-creating outcome owes (REQ-VPR-014), and nothing
// else in the service is under test here.
const voiceprintMocks = vi.hoisted(() => ({
  adoptDeviceVoiceprints: vi.fn(async () => 0),
}))

vi.mock('@/db/services/voiceprint-service', async () => ({
  ...(await vi.importActual<typeof Voiceprints>(
    '@/db/services/voiceprint-service',
  )),
  adoptDeviceVoiceprints: () => voiceprintMocks.adoptDeviceVoiceprints(),
}))

vi.mock('@/features/account/native-sign-in', async () => {
  const actual = await vi.importActual<typeof NativeSignIn>(
    '@/features/account/native-sign-in',
  )
  return {
    // The real error class: the modal branches on `instanceof`, and a stub
    // would let a cancelled sheet print an error the real one never would.
    NativeSignInError: actual.NativeSignInError,
    signInWithApple: (...a: unknown[]) => nativeMocks.signInWithApple(...a),
    signInWithGoogle: (...a: unknown[]) => nativeMocks.signInWithGoogle(...a),
  }
})

vi.mock('../account/PhoneSignIn', () => ({
  PhoneSignIn: (props: { onLinked: () => void }) => (
    <button
      type="button"
      data-testid="complete-phone-link"
      onClick={() => props.onLinked()}
    >
      Complete phone link
    </button>
  ),
}))

import { closeAuthModal, openAuthModal } from '@/stores/ui-store'
import { AuthModal } from '../account/AuthModal'

/** What a sign-up sends for the take `seedAdoptableTake` leaves behind. */
const ADELE_HINT = { twin: 'Adele', lowMidi: 57, highMidi: 77, accuracy: 70 }

/** A take made signed out on this device, which a sign-up here adopts. */
function seedAdoptableTake(): void {
  localStorage.setItem(
    'mercurypitch.voiceprints.v1',
    JSON.stringify([
      {
        id: 'onboarding-take',
        summary: {
          lowMidi: 57,
          highMidi: 77,
          semitones: 20,
          accuracy: 70,
          steadiness: null,
        },
        twin: 'Adele',
        source: 'onboarding',
        takenAt: '2026-10-08T09:00:00.000Z',
      },
    ]),
  )
  onTestFinished(() => localStorage.removeItem('mercurypitch.voiceprints.v1'))
}

beforeEach(() => {
  resetGoogleSignInPending()
  vi.clearAllMocks()
  mocks.takeGoogleTwofaChallenge.mockReturnValue(null)
  mocks.takeNativeTwofaChallenge.mockReturnValue(null)
  passkeyMocks.passkeysAvailable.mockResolvedValue(false)
  passkeyMocks.platformAuthenticatorAvailable.mockResolvedValue(false)
  passkeyMocks.conditionalMediationAvailable.mockResolvedValue(false)
  platformMocks.appleSignInOffered.mockReturnValue(false)
  platformMocks.nativeGoogleSignInOffered.mockReturnValue(false)
  platformMocks.webGoogleSignInOffered.mockReturnValue(true)
  closeAuthModal()
})

describe('AuthModal', () => {
  it('stays hidden until opened', () => {
    render(() => <AuthModal />)
    expect(screen.queryByTestId('auth-modal-overlay')).not.toBeInTheDocument()
  })

  it('signs in with email and password, then closes', async () => {
    mocks.loginWithPassword.mockResolvedValue({})
    const onAuthenticated = vi.fn()
    render(() => <AuthModal onAuthenticated={onAuthenticated} />)

    openAuthModal('login')
    fireEvent.input(await screen.findByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.input(screen.getByTestId('auth-password'), {
      target: { value: 'secret123' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))

    expect(mocks.loginWithPassword).toHaveBeenCalledWith(
      'maff@example.com',
      'secret123',
      '',
    )
    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledTimes(1))
    await waitFor(() =>
      expect(
        screen.queryByTestId('auth-modal-overlay'),
      ).not.toBeInTheDocument(),
    )
  })

  it('registers with email, password and display name', async () => {
    mocks.registerWithPassword.mockResolvedValue({})
    const onAuthenticated = vi.fn()
    render(() => <AuthModal onAuthenticated={onAuthenticated} />)

    openAuthModal('register')
    fireEvent.input(await screen.findByTestId('auth-display-name'), {
      target: { value: 'Maff' },
    })
    fireEvent.input(screen.getByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.input(screen.getByTestId('auth-password'), {
      target: { value: 'secret123' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))

    await waitFor(() =>
      expect(mocks.registerWithPassword).toHaveBeenCalledWith(
        'maff@example.com',
        'secret123',
        'Maff',
        '',
        // The two mail boxes, left alone. Pinned here as well as in
        // newsletter-consent-ui.test.tsx: an account created by somebody who
        // ticked neither must never arrive asking for mail. No voiceprint on
        // this device, so nothing for the confirm mail to name.
        {
          newsletterOptIn: false,
          practiceMailOptIn: false,
          practiceMailWords: 'Mail me: my practice week',
          voiceprintHint: undefined,
        },
      ),
    )
    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledTimes(1))
  })

  it('tells the confirm mail about the twin this sign-up adopts', async () => {
    // A take made signed out: registering adopts it, so the mail may name it.
    localStorage.setItem(
      'mercurypitch.voiceprints.v1',
      JSON.stringify([
        {
          id: 'onboarding-take',
          summary: {
            lowMidi: 57,
            highMidi: 77,
            semitones: 20,
            accuracy: 70,
            steadiness: null,
          },
          twin: 'Adele',
          source: 'onboarding',
          takenAt: '2026-10-08T09:00:00.000Z',
        },
      ]),
    )
    mocks.registerWithPassword.mockResolvedValue({})
    render(() => <AuthModal />)

    openAuthModal('register')
    fireEvent.input(await screen.findByTestId('auth-email'), {
      target: { value: 'adele-fan@example.com' },
    })
    fireEvent.input(screen.getByTestId('auth-password'), {
      target: { value: 'secret123' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))

    await waitFor(() =>
      expect(mocks.registerWithPassword).toHaveBeenCalledWith(
        'adele-fan@example.com',
        'secret123',
        '',
        '',
        {
          newsletterOptIn: false,
          practiceMailOptIn: false,
          practiceMailWords: 'Mail me: my practice week',
          voiceprintHint: {
            twin: 'Adele',
            lowMidi: 57,
            highMidi: 77,
            accuracy: 70,
          },
        },
      ),
    )
    localStorage.removeItem('mercurypitch.voiceprints.v1')
  })

  it('uses the requested tone without changing the shared dialog contract', async () => {
    render(() => <AuthModal tone="guitar-night" />)

    openAuthModal('login')

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(screen.getByTestId('auth-modal-overlay')).toHaveAttribute(
      'data-tone',
      'guitar-night',
    )
  })

  it('moves focus into the newly selected account pane', async () => {
    render(() => <AuthModal tone="guitar-night" />)

    openAuthModal('login')
    const createAccount = await screen.findByTestId('auth-switch-register')
    createAccount.focus()
    fireEvent.click(createAccount)

    await waitFor(() =>
      expect(screen.getByTestId('auth-display-name')).toHaveFocus(),
    )
  })

  it('reconciles account-aware UI when phone linking completes', async () => {
    const onAuthenticated = vi.fn()
    render(() => <AuthModal onAuthenticated={onAuthenticated} />)

    openAuthModal('login')
    fireEvent.click(await screen.findByTestId('auth-phone'))
    fireEvent.click(await screen.findByTestId('complete-phone-link'))

    expect(onAuthenticated).toHaveBeenCalledTimes(1)
    await waitFor(() =>
      expect(
        screen.queryByTestId('auth-modal-overlay'),
      ).not.toBeInTheDocument(),
    )
  })

  it('blocks registration while the password fails the policy', async () => {
    render(() => <AuthModal />)

    openAuthModal('register')
    fireEvent.input(await screen.findByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    // No digit — fails the letter+number policy
    fireEvent.input(screen.getByTestId('auth-password'), {
      target: { value: 'onlyletters' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))

    expect(await screen.findByTestId('auth-error')).toBeInTheDocument()
    expect(mocks.registerWithPassword).not.toHaveBeenCalled()
  })

  it('sends a reset link from the forgot pane', async () => {
    mocks.requestPasswordReset.mockResolvedValue(undefined)
    render(() => <AuthModal />)

    openAuthModal('login')
    fireEvent.click(await screen.findByTestId('auth-forgot-link'))

    // Forgot pane: email only, no password field
    expect(screen.queryByTestId('auth-password')).not.toBeInTheDocument()
    fireEvent.input(screen.getByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))

    await waitFor(() =>
      expect(mocks.requestPasswordReset).toHaveBeenCalledWith(
        'maff@example.com',
        '',
      ),
    )
    expect(await screen.findByTestId('auth-forgot-sent')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('heading')).toHaveFocus())
  })

  it('can close a stalled request without running its host continuation', async () => {
    let finishLogin: (() => void) | undefined
    mocks.loginWithPassword.mockReturnValue(
      new Promise((resolve) => {
        finishLogin = () => resolve({})
      }),
    )
    const onAuthenticated = vi.fn()
    render(() => <AuthModal onAuthenticated={onAuthenticated} />)

    openAuthModal('login')
    fireEvent.input(await screen.findByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.input(screen.getByTestId('auth-password'), {
      target: { value: 'secret123' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))
    await waitFor(() =>
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-busy', 'true'),
    )

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    finishLogin?.()
    await Promise.resolve()
    expect(onAuthenticated).not.toHaveBeenCalled()
  })

  it('surfaces server errors in the form', async () => {
    mocks.loginWithPassword.mockRejectedValue(
      new Error('Invalid email or password'),
    )
    render(() => <AuthModal />)

    openAuthModal('login')
    fireEvent.input(await screen.findByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.input(screen.getByTestId('auth-password'), {
      target: { value: 'wrong-pass1' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))

    const error = await screen.findByTestId('auth-error')
    expect(error.textContent).toContain('Invalid email or password')
    // Still open so the user can retry
    expect(screen.getByTestId('auth-modal-overlay')).toBeInTheDocument()
  })

  it('clears the password after a failed sign-in so autofill can refill it', async () => {
    mocks.loginWithPassword.mockRejectedValue(
      new Error('Invalid email or password'),
    )
    render(() => <AuthModal />)

    openAuthModal('login')
    fireEvent.input(await screen.findByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    const password = screen.getByTestId('auth-password') as HTMLInputElement
    fireEvent.input(password, { target: { value: 'wrong-pass1' } })
    // Revealed as text — a manager would skip the field for this too.
    fireEvent.click(screen.getByTestId('auth-password-toggle'))
    expect(password.type).toBe('text')
    fireEvent.click(screen.getByTestId('auth-submit'))

    await screen.findByTestId('auth-error')
    // Password managers refuse to overwrite a non-empty (or revealed)
    // password input, so a failed attempt must leave the field empty and
    // hidden again; the email stays for the retry.
    expect(password.value).toBe('')
    expect(password.type).toBe('password')
    expect((screen.getByTestId('auth-email') as HTMLInputElement).value).toBe(
      'maff@example.com',
    )
  })

  it('keeps the typed password when a register attempt is rejected', async () => {
    mocks.registerWithPassword.mockRejectedValue(
      new Error('Email already registered'),
    )
    render(() => <AuthModal />)

    openAuthModal('register')
    fireEvent.input(await screen.findByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    const password = screen.getByTestId('auth-password') as HTMLInputElement
    fireEvent.input(password, { target: { value: 'secret123' } })
    fireEvent.click(screen.getByTestId('auth-submit'))

    await screen.findByTestId('auth-error')
    // A register fix-up wants the attempt kept — only sign-in clears.
    expect(password.value).toBe('secret123')
  })

  it('closes from the header button', async () => {
    render(() => <AuthModal />)

    openAuthModal('login')
    fireEvent.click(await screen.findByTestId('auth-modal-close'))
    await waitFor(() =>
      expect(
        screen.queryByTestId('auth-modal-overlay'),
      ).not.toBeInTheDocument(),
    )
  })
})

// The wiring the extraction to lib/google-sign-in left behind: this modal
// shows a failed start inline, next to the form. Untested until now — the
// Karaoke copy's own test claimed "the same change in AuthModal and
// AccountSection is covered by their own files", and it was not.
describe('Continue with Google', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { assign: vi.fn(), href: 'http://localhost/' },
    })
  })

  it('navigates to the consent url the worker handed back', async () => {
    render(() => <AuthModal />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-google'))

    await waitFor(() =>
      expect(window.location.assign).toHaveBeenCalledWith(
        'http://api.test/api/auth/google/start',
      ),
    )
    // A sign-up through the redirect is adopted where it lands
    // (adoptAfterGoogleSignup, from App.tsx), never from here as well.
    expect(voiceprintMocks.adoptDeviceVoiceprints).not.toHaveBeenCalled()
  })

  it('shows the failure inline rather than navigating to nothing', async () => {
    mocks.googleSignInUrl.mockImplementation(() => {
      throw new Error('offline')
    })
    render(() => <AuthModal />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-google'))

    await waitFor(() =>
      expect(
        screen.getByText('Could not reach Google sign-in. Try again.'),
      ).toBeTruthy(),
    )
    expect(window.location.assign).not.toHaveBeenCalled()
  })
})

// ── Inside an app shell ──────────────────────────────────────────────
//
// The shell offers the two providers the platform runs itself, and NOT the
// web redirect: a WebView has no page to come back to, and Google refuses an
// embedded user agent outright. Apple is present on iOS because guideline 4.8
// asks for the privacy-preserving option beside the third-party one.

describe('native sign-in', () => {
  beforeEach(() => {
    platformMocks.appleSignInOffered.mockReturnValue(true)
    platformMocks.nativeGoogleSignInOffered.mockReturnValue(true)
    platformMocks.webGoogleSignInOffered.mockReturnValue(false)
  })

  it('offers the platform providers and not the redirect', async () => {
    render(() => <AuthModal />)
    openAuthModal('login')

    expect(await screen.findByTestId('auth-apple-native')).toBeTruthy()
    expect(screen.getByTestId('auth-google-native')).toBeTruthy()
    expect(screen.queryByTestId('auth-google')).not.toBeInTheDocument()
  })

  it('drops Apple where the platform is not iOS', async () => {
    platformMocks.appleSignInOffered.mockReturnValue(false)
    render(() => <AuthModal />)
    openAuthModal('login')

    expect(await screen.findByTestId('auth-google-native')).toBeTruthy()
    expect(screen.queryByTestId('auth-apple-native')).not.toBeInTheDocument()
  })

  it('closes on a session, without a page ever navigating', async () => {
    nativeMocks.signInWithApple.mockResolvedValue({
      token: 'jwt',
      userId: 'u-1',
      isNew: false,
      user: { authProvider: 'apple' },
    })
    render(() => <AuthModal />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-apple-native'))

    await waitFor(() =>
      expect(
        screen.queryByTestId('auth-modal-overlay'),
      ).not.toBeInTheDocument(),
    )
  })

  it('says nothing when the singer dismisses the sheet', async () => {
    const { NativeSignInError } =
      await import('@/features/account/native-sign-in')
    nativeMocks.signInWithGoogle.mockRejectedValue(
      new NativeSignInError('cancelled', 'Sign-in was cancelled.'),
    )
    render(() => <AuthModal />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-google-native'))

    // Still open, and no error under the form: closing a system sheet is an
    // answer, not a fault worth printing.
    await waitFor(() =>
      expect(screen.getByTestId('auth-google-native')).toBeTruthy(),
    )
    expect(screen.queryByText('Sign-in was cancelled.')).toBeNull()
  })

  it('shows a refused token, because that one is ours to fix', async () => {
    const { NativeSignInError } =
      await import('@/features/account/native-sign-in')
    nativeMocks.signInWithGoogle.mockRejectedValue(
      new NativeSignInError('invalid_token', 'The token was rejected.'),
    )
    render(() => <AuthModal />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-google-native'))

    await waitFor(() =>
      expect(screen.getByText('The token was rejected.')).toBeTruthy(),
    )
  })

  // One sheet both registers and signs in, so the worker's `isNew` is the
  // only proof an account was made here (REQ-VPR-014).
  const SHEETS = [
    {
      name: 'Apple',
      provider: 'apple',
      button: 'auth-apple-native',
      sheet: nativeMocks.signInWithApple,
    },
    {
      name: 'Google',
      provider: 'google',
      button: 'auth-google-native',
      sheet: nativeMocks.signInWithGoogle,
    },
  ]

  it.each(SHEETS)(
    'brings the takes on this device along when the $name sheet creates the account',
    async ({ provider, button, sheet }) => {
      sheet.mockResolvedValue({
        token: 'jwt',
        userId: 'u-new',
        isNew: true,
        user: { authProvider: provider },
      })
      render(() => <AuthModal />)
      openAuthModal('login')

      fireEvent.click(await screen.findByTestId(button))

      await waitFor(() =>
        expect(voiceprintMocks.adoptDeviceVoiceprints).toHaveBeenCalledTimes(1),
      )
    },
  )

  it.each(SHEETS)(
    'leaves the takes to the Settings notice when the $name sheet signs in to an existing account',
    async ({ provider, button, sheet }) => {
      sheet.mockResolvedValue({
        token: 'jwt',
        userId: 'u-1',
        isNew: false,
        user: { authProvider: provider },
      })
      render(() => <AuthModal />)
      openAuthModal('login')

      fireEvent.click(await screen.findByTestId(button))

      await waitFor(() =>
        expect(
          screen.queryByTestId('auth-modal-overlay'),
        ).not.toBeInTheDocument(),
      )
      expect(voiceprintMocks.adoptDeviceVoiceprints).not.toHaveBeenCalled()
    },
  )

  it.each(SHEETS)(
    'tells the $name sheet which twin this sign-up would adopt, for the first mail',
    async ({ provider, button, sheet }) => {
      seedAdoptableTake()
      sheet.mockResolvedValue({
        token: 'jwt',
        userId: 'u-1',
        isNew: false,
        user: { authProvider: provider },
      })
      render(() => <AuthModal />)
      openAuthModal('login')

      fireEvent.click(await screen.findByTestId(button))

      await waitFor(() =>
        expect(sheet).toHaveBeenCalledWith({ voiceprintHint: ADELE_HINT }),
      )
    },
  )

  it('adopts nothing while the account still owes a second factor', async () => {
    nativeMocks.signInWithApple.mockResolvedValue({
      twofaRequired: true,
      ceremony: 'twofa-ceremony',
    })
    render(() => <AuthModal />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-apple-native'))

    expect(await screen.findByTestId('auth-twofa-form')).toBeTruthy()
    expect(voiceprintMocks.adoptDeviceVoiceprints).not.toHaveBeenCalled()
  })
})

// ── The second-factor pane ───────────────────────────────────────────
//
// The password buying nothing on its own is the whole point of the feature,
// so these assert on what is NOT stored as much as on what is shown.

describe('the second factor', () => {
  it('asks for a code instead of closing when the account owes one', async () => {
    mocks.loginWithPassword.mockResolvedValue({
      twofaRequired: true,
      ceremony: 'ceremony-token',
    })
    const onAuthenticated = vi.fn()
    render(() => <AuthModal onAuthenticated={onAuthenticated} />)

    openAuthModal('login')
    fireEvent.input(await screen.findByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.input(screen.getByTestId('auth-password'), {
      target: { value: 'secret123' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))

    expect(await screen.findByTestId('auth-twofa-form')).toBeTruthy()
    // The modal is still open and nothing was announced as a sign-in.
    expect(onAuthenticated).not.toHaveBeenCalled()
    expect(screen.getByTestId('auth-modal-overlay')).toBeTruthy()
  })

  it('spends the ceremony token, not the password, on the code', async () => {
    mocks.loginWithPassword.mockResolvedValue({
      twofaRequired: true,
      ceremony: 'ceremony-token',
    })
    mfaMocks.verifyTwofa.mockResolvedValue({ token: 'jwt' })
    const onAuthenticated = vi.fn()
    render(() => <AuthModal onAuthenticated={onAuthenticated} />)

    openAuthModal('login')
    fireEvent.input(await screen.findByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.input(screen.getByTestId('auth-password'), {
      target: { value: 'secret123' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))

    fireEvent.input(await screen.findByTestId('auth-twofa-code'), {
      target: { value: '123456' },
    })
    fireEvent.click(screen.getByTestId('auth-twofa-submit'))

    await waitFor(() =>
      expect(mfaMocks.verifyTwofa).toHaveBeenCalledWith(
        'ceremony-token',
        '123456',
      ),
    )
    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledTimes(1))
    expect(mocks.loginWithPassword).toHaveBeenCalledTimes(1)
  })

  it('keeps the pane open and says why when the code is wrong', async () => {
    mocks.loginWithPassword.mockResolvedValue({
      twofaRequired: true,
      ceremony: 'ceremony-token',
    })
    mfaMocks.verifyTwofa.mockRejectedValue(new Error('That code did not match'))
    const onAuthenticated = vi.fn()
    render(() => <AuthModal onAuthenticated={onAuthenticated} />)

    openAuthModal('login')
    fireEvent.input(await screen.findByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.input(screen.getByTestId('auth-password'), {
      target: { value: 'secret123' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))

    fireEvent.input(await screen.findByTestId('auth-twofa-code'), {
      target: { value: '000000' },
    })
    fireEvent.click(screen.getByTestId('auth-twofa-submit'))

    await waitFor(() =>
      expect(screen.getByText('That code did not match')).toBeTruthy(),
    )
    expect(screen.getByTestId('auth-twofa-form')).toBeTruthy()
    expect(onAuthenticated).not.toHaveBeenCalled()
  })

  it('picks up a challenge carried back from the Google redirect', async () => {
    // Google's redirect lands on the app, not on a fetch this modal made, so
    // the challenge arrives through the parked signal rather than a return
    // value. Missing it would look like a sign-in that silently did nothing.
    mocks.takeGoogleTwofaChallenge.mockReturnValue('google-ceremony')
    render(() => <AuthModal />)

    openAuthModal('login')

    expect(await screen.findByTestId('auth-twofa-form')).toBeTruthy()
  })

  it('spends a challenge a native sheet parked on the code', async () => {
    // The Home strip has no code field: it parks the ceremony its sheet came
    // back with and opens this modal, which must start on the code pane.
    mocks.takeNativeTwofaChallenge.mockReturnValue('native-ceremony')
    mfaMocks.verifyTwofa.mockResolvedValue({ token: 'jwt' })
    render(() => <AuthModal />)

    openAuthModal('login')
    fireEvent.input(await screen.findByTestId('auth-twofa-code'), {
      target: { value: '123456' },
    })
    fireEvent.click(screen.getByTestId('auth-twofa-submit'))

    await waitFor(() =>
      expect(mfaMocks.verifyTwofa).toHaveBeenCalledWith(
        'native-ceremony',
        '123456',
      ),
    )
  })
})

// ── Signing in with a mailed code ────────────────────────────────────
//
// The pane must be reachable, must not leak whether the address is
// registered, and must hand a code sign-in that still owes a second factor
// straight to the pane that asks for one.

describe('signing in with a mailed code', () => {
  it('reaches the pane from the sign-in form', async () => {
    render(() => <AuthModal />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-email-code-link'))

    // No password field: needing no password is the entire point.
    await waitFor(() =>
      expect(screen.queryByTestId('auth-password')).not.toBeInTheDocument(),
    )
    expect(screen.getByTestId('auth-email')).toBeTruthy()
  })

  it('says "if an account exists" rather than confirming one does', async () => {
    // The endpoint answers identically for a registered and an unregistered
    // address. Copy that claimed otherwise would undo that on the screen.
    codeMocks.requestLoginCode.mockResolvedValue('code-ceremony')
    render(() => <AuthModal />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-email-code-link'))
    fireEvent.input(screen.getByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))

    await waitFor(() =>
      expect(screen.getByTestId('auth-email-code-form')).toBeTruthy(),
    )
    expect(screen.getByText(/if an account exists/i)).toBeTruthy()
  })

  it('spends the ceremony from the request, not the address', async () => {
    codeMocks.requestLoginCode.mockResolvedValue('code-ceremony')
    codeMocks.verifyLoginCode.mockResolvedValue({ token: 'jwt' })
    const onAuthenticated = vi.fn()
    render(() => <AuthModal onAuthenticated={onAuthenticated} />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-email-code-link'))
    fireEvent.input(screen.getByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))

    fireEvent.input(await screen.findByTestId('auth-email-code-input'), {
      target: { value: '123456' },
    })
    fireEvent.click(screen.getByTestId('auth-email-code-submit'))

    await waitFor(() =>
      expect(codeMocks.verifyLoginCode).toHaveBeenCalledWith(
        'code-ceremony',
        '123456',
        // No take on this device, so nothing for a first mail to name.
        { signup: { voiceprintHint: undefined } },
      ),
    )
    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledTimes(1))
  })

  /** Ask for a code, type it back, and wait for the dialog to sign in. */
  async function spendMailedCode(outcome: unknown): Promise<void> {
    codeMocks.requestLoginCode.mockResolvedValue('code-ceremony')
    codeMocks.verifyLoginCode.mockResolvedValue(outcome)
    const onAuthenticated = vi.fn()
    render(() => <AuthModal onAuthenticated={onAuthenticated} />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-email-code-link'))
    fireEvent.input(screen.getByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))
    fireEvent.input(await screen.findByTestId('auth-email-code-input'), {
      target: { value: '123456' },
    })
    fireEvent.click(screen.getByTestId('auth-email-code-submit'))

    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledTimes(1))
  }

  it('brings the takes on this device along when the code creates the account', async () => {
    // A sign-up code: typing it back is what creates the account
    // (finishSignUpCode), and the worker says so with `isNew`.
    await spendMailedCode({
      token: 'jwt',
      userId: 'u-new',
      isNew: true,
      user: { authProvider: 'password' },
    })

    expect(voiceprintMocks.adoptDeviceVoiceprints).toHaveBeenCalledTimes(1)
  })

  it('leaves the takes to the Settings notice when the code signs in to an existing account', async () => {
    await spendMailedCode({
      token: 'jwt',
      userId: 'u-1',
      isNew: false,
      user: { authProvider: 'password' },
    })

    expect(voiceprintMocks.adoptDeviceVoiceprints).not.toHaveBeenCalled()
  })

  it('tells the code which twin this sign-up would adopt, for the first mail', async () => {
    seedAdoptableTake()

    await spendMailedCode({
      token: 'jwt',
      userId: 'u-1',
      isNew: false,
      user: { authProvider: 'password' },
    })

    expect(codeMocks.verifyLoginCode).toHaveBeenCalledWith(
      'code-ceremony',
      '123456',
      { signup: { voiceprintHint: ADELE_HINT } },
    )
  })

  it('hands a code sign-in that still owes a second factor to the 2FA pane', async () => {
    codeMocks.requestLoginCode.mockResolvedValue('code-ceremony')
    codeMocks.verifyLoginCode.mockResolvedValue({
      twofaRequired: true,
      ceremony: 'twofa-ceremony',
    })
    mfaMocks.verifyTwofa.mockResolvedValue({ token: 'jwt' })
    const onAuthenticated = vi.fn()
    render(() => <AuthModal onAuthenticated={onAuthenticated} />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-email-code-link'))
    fireEvent.input(screen.getByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))
    fireEvent.input(await screen.findByTestId('auth-email-code-input'), {
      target: { value: '123456' },
    })
    fireEvent.click(screen.getByTestId('auth-email-code-submit'))

    expect(await screen.findByTestId('auth-twofa-form')).toBeTruthy()
    expect(onAuthenticated).not.toHaveBeenCalled()
    expect(voiceprintMocks.adoptDeviceVoiceprints).not.toHaveBeenCalled()

    // And the SECOND ceremony is the one spent — not the mailed code's.
    fireEvent.input(screen.getByTestId('auth-twofa-code'), {
      target: { value: '654321' },
    })
    fireEvent.click(screen.getByTestId('auth-twofa-submit'))
    await waitFor(() =>
      expect(mfaMocks.verifyTwofa).toHaveBeenCalledWith(
        'twofa-ceremony',
        '654321',
      ),
    )
  })

  it('shows a wrong code inline and keeps the pane', async () => {
    codeMocks.requestLoginCode.mockResolvedValue('code-ceremony')
    codeMocks.verifyLoginCode.mockRejectedValue(
      new Error('That code is not valid or has expired'),
    )
    render(() => <AuthModal />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-email-code-link'))
    fireEvent.input(screen.getByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))
    fireEvent.input(await screen.findByTestId('auth-email-code-input'), {
      target: { value: '000000' },
    })
    fireEvent.click(screen.getByTestId('auth-email-code-submit'))

    await waitFor(() =>
      expect(
        screen.getByText('That code is not valid or has expired'),
      ).toBeTruthy(),
    )
    expect(screen.getByTestId('auth-email-code-form')).toBeTruthy()
  })

  it('drops the mailed code when the reader goes back to sign in', async () => {
    // Leaving the flow must not leave a live ceremony behind for the next
    // pane to accidentally spend.
    codeMocks.requestLoginCode.mockResolvedValue('code-ceremony')
    render(() => <AuthModal />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-email-code-link'))
    fireEvent.input(screen.getByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))
    fireEvent.input(await screen.findByTestId('auth-email-code-input'), {
      target: { value: '123456' },
    })
    fireEvent.click(screen.getByTestId('auth-email-code-back'))

    await waitFor(() =>
      expect(screen.getByTestId('auth-password')).toBeTruthy(),
    )
    fireEvent.click(screen.getByTestId('auth-email-code-link'))
    fireEvent.input(await screen.findByTestId('auth-email'), {
      target: { value: 'maff@example.com' },
    })
    fireEvent.click(screen.getByTestId('auth-submit'))

    const field = (await screen.findByTestId(
      'auth-email-code-input',
    )) as HTMLInputElement
    expect(field.value).toBe('')
  })
})

// ── When the code does not come ──────────────────────────────────────
//
// The pane has no "send another" of its own: asking again is going back and
// asking for the same address. That second ask is when the pane says what
// else to try, and never the first, when the code may simply be on its way.

const STILL_NOTHING =
  'Still nothing? Check the address and your spam folder, or try again in an hour.'

/** From the sign-in form, ask for a code and land on the code pane. */
async function askForCode(address: string): Promise<void> {
  fireEvent.click(await screen.findByTestId('auth-email-code-link'))
  fireEvent.input(screen.getByTestId('auth-email'), {
    target: { value: address },
  })
  fireEvent.click(screen.getByTestId('auth-submit'))
  await screen.findByTestId('auth-email-code-form')
}

describe('a code that does not come', () => {
  beforeEach(() => {
    codeMocks.requestLoginCode.mockResolvedValue('code-ceremony')
  })

  it('says nothing about a missing code on the first ask', async () => {
    render(() => <AuthModal />)
    openAuthModal('login')

    await askForCode('maff@example.com')

    expect(screen.getByRole('dialog')).not.toHaveTextContent(STILL_NOTHING)
  })

  it('points at the spam folder and the hour when the same address asks again', async () => {
    render(() => <AuthModal />)
    openAuthModal('login')
    await askForCode('maff@example.com')
    fireEvent.click(screen.getByTestId('auth-email-code-back'))

    await askForCode('Maff@Example.com')

    expect(screen.getByRole('dialog')).toHaveTextContent(STILL_NOTHING)
  })

  it('treats a different address as a first ask', async () => {
    render(() => <AuthModal />)
    openAuthModal('login')
    await askForCode('maff@example.com')
    fireEvent.click(screen.getByTestId('auth-email-code-back'))

    await askForCode('someone-else@example.com')

    expect(screen.getByRole('dialog')).not.toHaveTextContent(STILL_NOTHING)
  })

  it('treats an ask after a sign-in in the same page as a first ask', async () => {
    // The dialog stays mounted in the app, and signing out does not reload
    // the page. The last code came, so the next one is not a second ask.
    codeMocks.verifyLoginCode.mockResolvedValue({ token: 'jwt' })
    render(() => <AuthModal />)
    openAuthModal('login')
    await askForCode('maff@example.com')
    fireEvent.input(screen.getByTestId('auth-email-code-input'), {
      target: { value: '123456' },
    })
    fireEvent.click(screen.getByTestId('auth-email-code-submit'))
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )

    openAuthModal('login')
    await askForCode('maff@example.com')

    expect(screen.getByRole('dialog')).not.toHaveTextContent(STILL_NOTHING)
  })
})

// ── Signing in with a passkey ────────────────────────────────────────
//
// The button must not exist unless BOTH the deployment and the browser can do
// it — a control that opens a dialog saying no reads as the site being broken.

describe('passkey sign-in', () => {
  function armPasskeys(): void {
    passkeyMocks.passkeysAvailable.mockResolvedValue(true)
    passkeyMocks.platformAuthenticatorAvailable.mockResolvedValue(true)
  }

  it('offers nothing where the deployment has no relying-party id', async () => {
    // A PR preview on workers.dev. The browser is willing; the domain cannot.
    passkeyMocks.passkeysAvailable.mockResolvedValue(false)
    passkeyMocks.platformAuthenticatorAvailable.mockResolvedValue(true)
    render(() => <AuthModal />)
    openAuthModal('login')

    await screen.findByTestId('auth-email')
    expect(screen.queryByTestId('auth-passkey')).not.toBeInTheDocument()
  })

  it('offers nothing where the browser has no authenticator', async () => {
    passkeyMocks.passkeysAvailable.mockResolvedValue(true)
    passkeyMocks.platformAuthenticatorAvailable.mockResolvedValue(false)
    render(() => <AuthModal />)
    openAuthModal('login')

    await screen.findByTestId('auth-email')
    expect(screen.queryByTestId('auth-passkey')).not.toBeInTheDocument()
  })

  it('signs in without asking for a second factor', async () => {
    // A user-verified passkey is possession and inherence in one gesture, so
    // the 2FA pane must NOT appear after one. This is the assertion that
    // catches somebody "helpfully" routing it through the same fork.
    armPasskeys()
    passkeyMocks.signInWithPasskey.mockResolvedValue({ token: 'jwt' })
    const onAuthenticated = vi.fn()
    render(() => <AuthModal onAuthenticated={onAuthenticated} />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-passkey'))

    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledTimes(1))
    expect(screen.queryByTestId('auth-twofa-form')).not.toBeInTheDocument()
  })

  it('shows a cancelled dialog inline and stays open', async () => {
    armPasskeys()
    passkeyMocks.signInWithPasskey.mockRejectedValue(
      new Error('That was cancelled.'),
    )
    const onAuthenticated = vi.fn()
    render(() => <AuthModal onAuthenticated={onAuthenticated} />)
    openAuthModal('login')

    fireEvent.click(await screen.findByTestId('auth-passkey'))

    await waitFor(() =>
      expect(screen.getByText('That was cancelled.')).toBeTruthy(),
    )
    expect(onAuthenticated).not.toHaveBeenCalled()
    expect(screen.getByTestId('auth-modal-overlay')).toBeTruthy()
  })
})

// ── Conditional UI ───────────────────────────────────────────────────
//
// The mechanism behind "your password manager offers the passkey". It shows
// nothing by itself: the browser checks its own store and, if it holds one,
// puts it in the email field's autofill dropdown. So the things worth pinning
// are that it is armed without a press, that it is torn down with the form,
// and that its abort never reaches the screen as an error.

describe('passkey autofill', () => {
  function armConditional(): void {
    passkeyMocks.passkeysAvailable.mockResolvedValue(true)
    passkeyMocks.platformAuthenticatorAvailable.mockResolvedValue(true)
    passkeyMocks.conditionalMediationAvailable.mockResolvedValue(true)
  }

  it('tags the email field so the browser can offer a passkey there', async () => {
    render(() => <AuthModal />)
    openAuthModal('login')

    const email = (await screen.findByTestId('auth-email')) as HTMLInputElement
    // Without the `webauthn` token the conditional request has nowhere to
    // surface, and the whole feature silently does nothing.
    expect(email.getAttribute('autocomplete')).toBe('username webauthn')
  })

  it('arms itself on open, with no press', async () => {
    armConditional()
    passkeyMocks.signInWithPasskey.mockReturnValue(new Promise(() => {}))
    render(() => <AuthModal />)
    openAuthModal('login')

    await waitFor(() =>
      expect(passkeyMocks.signInWithPasskey).toHaveBeenCalledWith(
        expect.objectContaining({ conditional: true }),
      ),
    )
  })

  it('does not arm where the browser cannot offer autofill', async () => {
    passkeyMocks.passkeysAvailable.mockResolvedValue(true)
    passkeyMocks.platformAuthenticatorAvailable.mockResolvedValue(true)
    passkeyMocks.conditionalMediationAvailable.mockResolvedValue(false)
    render(() => <AuthModal />)
    openAuthModal('login')

    await screen.findByTestId('auth-email')
    expect(passkeyMocks.signInWithPasskey).not.toHaveBeenCalled()
  })

  it('aborts the request when the dialog closes', async () => {
    // A conditional request outliving its form leaves the browser's autofill
    // wired to a screen that has gone.
    armConditional()
    let captured: AbortSignal | undefined
    passkeyMocks.signInWithPasskey.mockImplementation(
      (opts: { signal?: AbortSignal }) => {
        captured = opts.signal
        return new Promise(() => {})
      },
    )
    render(() => <AuthModal />)
    openAuthModal('login')

    await waitFor(() => expect(captured).toBeDefined())
    expect(captured?.aborted).toBe(false)

    fireEvent.click(screen.getByTestId('auth-modal-close'))
    await waitFor(() => expect(captured?.aborted).toBe(true))
  })

  it('cancels the autofill request before a press asks for a passkey outright', async () => {
    // WebAuthn runs one request per document: a modal get() on top of the
    // live conditional one is refused, or tears it down with an error the
    // effect would print under the form.
    armConditional()
    const signals: Array<AbortSignal | undefined> = []
    passkeyMocks.signInWithPasskey.mockImplementation(
      (opts?: { conditional?: boolean; signal?: AbortSignal }) => {
        signals.push(opts?.signal)
        return opts?.conditional === true
          ? new Promise(() => {})
          : Promise.reject(new Error('That was cancelled.'))
      },
    )
    render(() => <AuthModal />)
    openAuthModal('login')

    await waitFor(() => expect(signals).toHaveLength(1))
    expect(signals[0]?.aborted).toBe(false)

    fireEvent.click(screen.getByTestId('auth-passkey'))
    await waitFor(() => expect(signals.length).toBeGreaterThanOrEqual(2))
    // Cancelled before the modal request went out, and that one is modal.
    expect(signals[0]?.aborted).toBe(true)
    expect(passkeyMocks.signInWithPasskey.mock.calls[1][0]).toBeUndefined()

    // The dialog was cancelled and the form is still up: autofill is armed
    // again on a fresh signal, and the abort never showed as an error.
    await waitFor(() =>
      expect(screen.getByText('That was cancelled.')).toBeTruthy(),
    )
    await waitFor(() => expect(signals).toHaveLength(3))
    expect(signals[2]?.aborted).toBe(false)
    expect(passkeyMocks.signInWithPasskey.mock.calls[2][0]).toMatchObject({
      conditional: true,
    })
  })

  it('signs in when the reader picks the passkey out of autofill', async () => {
    armConditional()
    passkeyMocks.signInWithPasskey.mockResolvedValue({ token: 'jwt' })
    const onAuthenticated = vi.fn()
    render(() => <AuthModal onAuthenticated={onAuthenticated} />)
    openAuthModal('login')

    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledTimes(1))
  })
})
