// Topbar account chip + sign-in modal for Karaoke Night. Lazy-loaded so the
// auth/billing services stay out of the first-paint chunk. Uses auth-service
// directly (AccountSection is settings-shell styled — the services are the
// reusable part).
import { createEffect, createSignal, onMount, Show } from 'solid-js'
import { PasswordRequirements } from '@/components/account/PasswordRequirements'
import { VerifyEmailBanner } from '@/components/account/VerifyEmailBanner'
import { Eye, EyeOff } from '@/components/icons'
import { SignUpLegalLine } from '@/components/LegalLinks'
import Turnstile, { resetTurnstile, turnstileEnabled, turnstileUnavailable, } from '@/components/shared/Turnstile'
import { loginWithPassword, registerWithPassword, takeGoogleRedirectResult, } from '@/db/services/auth-service'
import type { SignupContext } from '@/db/services/signup-context'
import { googleReturnLine } from '@/lib/google-return-line'
import { googleSignInLine, googleSignInPending, startGoogleSignIn, } from '@/lib/google-sign-in'
import { failureLine } from '@/lib/no-answer-copy'
import { isPasswordValid } from '@/lib/password-policy'
import { account, credits, refreshAccount, signedIn, signOutStandalone, } from '@/lib/standalone-account'
import { signUpGiftMessage, syncPromoClaims } from '@/stores/launch-gift-store'
import { showNotification } from '@/stores/notifications-store'
import { answerSignUpAsk, formAsked } from './sign-up-ask'

/**
 * Every sign-up here started on Karaoke Night, which gives the welcome mail
 * its karaoke picture. No voiceprint hint: this page never adopts the
 * device's takes, so the mail must not claim one was saved.
 */
const KARAOKE_SIGNUP: SignupContext = { signupSource: 'karaoke' }

export function KaraokeAccount() {
  onMount(() => {
    // Surface the outcome of a Google redirect, then reconcile the account
    // signal with whatever token is now stored.
    const g = takeGoogleRedirectResult()
    if (g !== null && !g.ok) {
      showNotification(googleReturnLine(g), 'error')
    }
    void refreshAccount()
  })

  const [modalOpen, setModalOpen] = createSignal(false)
  const [menuOpen, setMenuOpen] = createSignal(false)
  const [mode, setMode] = createSignal<'login' | 'register'>('login')
  const [turnstileToken, setTurnstileToken] = createSignal('')
  const [email, setEmail] = createSignal('')
  const [password, setPassword] = createSignal('')
  const [showPassword, setShowPassword] = createSignal(false)
  const [busy, setBusy] = createSignal(false)
  const [error, setError] = createSignal('')

  // The rail asks for the form, on one of its panes.
  createEffect(() => {
    const pane = formAsked()
    if (pane === null) return
    answerSignUpAsk()
    setMode(pane)
    setError('')
    setModalOpen(true)
  })

  // What this account has claimed, so a launch gift claimed as it signed in
  // (Google) or confirmed is said once, in a toast (launch-gift-store).
  createEffect(() => {
    const current = account()
    void syncPromoClaims(
      current === null
        ? null
        : {
            upgraded: current.provider !== 'anonymous',
            // Google's address is confirmed as the account is made. A
            // password account's confirmation is the link's to say.
            verified: current.provider !== 'password',
          },
    )
  })

  /** Shows the failure in this surface's own error line. Starting the
   *  redirect is shared — see lib/google-sign-in. */
  async function onGoogleSignIn(): Promise<void> {
    const failure = await startGoogleSignIn({ signup: KARAOKE_SIGNUP })
    if (failure !== null) setError(googleSignInLine(failure))
  }

  // Full email for the title/menu; a compact local-part for the chip so a
  // long address never spills off the top-right on a phone (the chip is a
  // flex row, where text-overflow can't truncate a bare text node — it needs
  // its own ellipsised span, see .kn-account-label).
  const fullEmail = () => account()?.email ?? ''
  const shortName = () => {
    const e = fullEmail()
    if (e === '') return 'Account'
    const at = e.indexOf('@')
    return at > 0 ? e.slice(0, at) : e
  }

  // Live password validity (register only) — red border + checklist instead
  // of discovering the rules one server rejection at a time.
  const pwdInvalid = () =>
    mode() === 'register' && password() !== '' && !isPasswordValid(password())

  const submit = async (e: Event) => {
    e.preventDefault()
    if (busy()) return
    if (mode() === 'register' && !isPasswordValid(password())) {
      setError("Password doesn't meet the requirements yet.")
      return
    }
    setBusy(true)
    setError('')
    try {
      const token = turnstileToken()
      if (mode() === 'register') {
        await registerWithPassword(
          email().trim(),
          password(),
          undefined,
          token,
          KARAOKE_SIGNUP,
        )
        // With the launch gift on offer, say what the confirm link brings.
        const gift = signUpGiftMessage()
        if (gift !== null) showNotification(gift, 'info')
      } else {
        await loginWithPassword(email().trim(), password(), token)
      }
      await refreshAccount()
      setModalOpen(false)
      setPassword('')
      setShowPassword(false)
    } catch (err) {
      setError(failureLine(err, 'Sign-in failed.'))
      // Turnstile tokens are single-use, so a failed attempt has spent this
      // one. Without a reset the next press sends a token the server has
      // already rejected, and the form can never recover.
      setTurnstileToken('')
      resetTurnstile()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div class="kn-account">
      {/* Fixed-position pill — DOM placement here just rides the lazy
          account chunk; visually it floats bottom-centre of the page. */}
      <VerifyEmailBanner />
      <Show
        when={signedIn()}
        fallback={
          <button
            class="kn-bar-btn kn-account-chip"
            onClick={() => setModalOpen(true)}
          >
            <svg viewBox="0 0 24 24" width="14" height="14">
              <path
                fill="currentColor"
                d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4 0-8 2-8 5v1h16v-1c0-3-4-5-8-5z"
              />
            </svg>
            Sign in
          </button>
        }
      >
        <div class="kn-account-menu-wrap">
          <button
            class="kn-bar-btn kn-account-chip kn-account-chip--in"
            onClick={() => setMenuOpen((v) => !v)}
            title={fullEmail() !== '' ? fullEmail() : undefined}
          >
            <span class="kn-account-dot" />
            <span class="kn-account-label">{shortName()}</span>
            <Show when={credits() !== null}>
              <span class="kn-account-credits">{credits()} cr</span>
            </Show>
          </button>
          <Show when={menuOpen()}>
            <div class="kn-account-menu">
              <Show when={fullEmail() !== ''}>
                <span class="kn-account-menu-email">{fullEmail()}</span>
              </Show>
              <a href="/#/settings/credits">Manage credits</a>
              <button
                onClick={() => {
                  signOutStandalone()
                  setMenuOpen(false)
                }}
              >
                Sign out
              </button>
            </div>
          </Show>
        </div>
      </Show>

      <Show when={modalOpen()}>
        <div
          class="kn-modal-backdrop"
          onClick={() => {
            setModalOpen(false)
            setShowPassword(false)
          }}
        >
          <div class="kn-modal" onClick={(e) => e.stopPropagation()}>
            <button
              class="kn-modal-close"
              title="Close"
              onClick={() => {
                setModalOpen(false)
                setShowPassword(false)
              }}
            >
              <svg viewBox="0 0 24 24" width="16" height="16">
                <path
                  fill="currentColor"
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  stroke-width="2"
                />
              </svg>
            </button>
            <h2>{mode() === 'register' ? 'Create your account' : 'Sign in'}</h2>
            <form onSubmit={(e) => void submit(e)}>
              <input
                type="email"
                name="email"
                id="kn-auth-email"
                placeholder="Email"
                aria-label="Email"
                autocomplete="username"
                required
                value={email()}
                onInput={(e) => setEmail(e.currentTarget.value)}
                aria-invalid={error() !== '' ? 'true' : undefined}
              />
              <div class="kn-password-field">
                <input
                  type={showPassword() ? 'text' : 'password'}
                  name="password"
                  id="kn-auth-password"
                  placeholder="Password"
                  aria-label="Password"
                  autocomplete={
                    mode() === 'register' ? 'new-password' : 'current-password'
                  }
                  required
                  value={password()}
                  onInput={(e) => setPassword(e.currentTarget.value)}
                  aria-invalid={
                    pwdInvalid() || error() !== '' ? 'true' : undefined
                  }
                />
                <button
                  class="kn-reveal-btn"
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={
                    showPassword() ? 'Hide password' : 'Show password'
                  }
                  aria-pressed={showPassword()}
                  title={showPassword() ? 'Hide password' : 'Show password'}
                >
                  <Show when={showPassword()} fallback={<Eye />}>
                    <EyeOff />
                  </Show>
                </button>
              </div>
              <Show when={mode() === 'login'}>
                {/* The reset form lives in the studio app (#/reset-password);
                    same origin, so a plain root-relative link works. */}
                <a class="kn-forgot-link" href="/#/reset-password">
                  Forgot password?
                </a>
              </Show>
              <Show when={mode() === 'register'}>
                <PasswordRequirements
                  password={password()}
                  showInvalid={password() !== ''}
                />
              </Show>
              <Show when={error() !== ''}>
                <p class="kn-modal-error">{error()}</p>
              </Show>
              <Turnstile onToken={setTurnstileToken} />
              <button
                class="kn-btn kn-btn--primary"
                type="submit"
                disabled={
                  busy() ||
                  (turnstileEnabled &&
                    turnstileToken() === '' &&
                    !turnstileUnavailable())
                }
              >
                {busy()
                  ? 'Please wait…'
                  : mode() === 'register'
                    ? 'Create account'
                    : 'Sign in'}
              </button>
              <Show when={mode() === 'register'}>
                <SignUpLegalLine class="kn-signup-legal" />
              </Show>
            </form>
            <button
              class="kn-modal-google"
              onClick={() => void onGoogleSignIn()}
              disabled={googleSignInPending()}
            >
              {googleSignInPending()
                ? 'Opening Google\u2026'
                : 'Continue with Google'}
            </button>
            <Show when={mode() === 'login'}>
              <SignUpLegalLine variant="continue" class="kn-signup-legal" />
            </Show>
            <button
              class="kn-modal-switch"
              onClick={() => {
                setMode((m) => (m === 'login' ? 'register' : 'login'))
                setError('')
              }}
            >
              {mode() === 'login'
                ? 'New here? Create an account'
                : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </Show>
    </div>
  )
}
