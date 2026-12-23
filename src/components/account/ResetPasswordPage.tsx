// ============================================================
// ResetPasswordPage — #/reset-password[?token=…] full-screen overlay
// ============================================================
//
// Where the emailed reset link lands. With a token: probe its validity
// (non-consuming GET), then let the user choose a new password — success
// revokes every session server-side, so the page hands off to the sign-in
// modal instead of auto-logging-in. Without a token: the bare
// request-a-link form (linked from support / the Karaoke Night page).
// Mounted keyed on the route object, so every navigation gets a fresh
// state machine.

import type { Component } from 'solid-js'
import { createSignal, createUniqueId, Match, onMount, Show, Switch, } from 'solid-js'
import { CheckCircle, Eye, EyeOff, X } from '@/components/icons'
import Turnstile, { resetTurnstile, turnstileEnabled, turnstileUnavailable, } from '@/components/shared/Turnstile'
import { checkResetToken, requestPasswordReset, resetPassword, } from '@/db/services/auth-service'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { failureLine } from '@/lib/no-answer-copy'
import { isPasswordValid } from '@/lib/password-policy'
import { useFocusTrap } from '@/lib/use-focus-trap'
import { openAuthModal } from '@/stores/ui-store'
import { PasswordRequirements } from './PasswordRequirements'
import { RESET_PASSWORD } from './reset-password.messages'
import styles from './ResetPasswordPage.module.css'

interface ResetPasswordPageProps {
  /** Token from the emailed link; null opens the request-a-link form. */
  token: string | null
  onClose: () => void
}

type View =
  | 'checking'
  | 'ready'
  | 'invalid'
  | 'done'
  | 'request'
  | 'request-sent'

// The db-worker's uniform dead-token message (auth.ts RESET_LINK_DEAD).
// Matching it lets the form swap to the "request a new link" view instead
// of showing a form that can never succeed. Keep the two in sync.
const RESET_LINK_DEAD = 'This reset link is invalid or has expired'

export const ResetPasswordPage: Component<ResetPasswordPageProps> = (props) => {
  let cardRef: HTMLDivElement | undefined
  const titleId = createUniqueId()

  // Static-by-design: the App mounts this keyed on the route object, so a
  // new token remounts the component rather than mutating this prop.
  const [view, setView] = createSignal<View>(
    // eslint-disable-next-line solid/reactivity -- static: keyed remount
    props.token != null ? 'checking' : 'request',
  )
  const [password, setPassword] = createSignal('')
  const [confirm, setConfirm] = createSignal('')
  const [showPassword, setShowPassword] = createSignal(false)
  const [email, setEmail] = createSignal('')
  const [sentTo, setSentTo] = createSignal('')
  // What stopped the last try. Its line is written where it is drawn.
  const [failure, setFailure] = createSignal<{ line: () => string } | null>(
    null,
  )
  const error = (): string => failure()?.line() ?? ''
  const [busy, setBusy] = createSignal(false)
  const [turnstileToken, setTurnstileToken] = createSignal('')

  useFocusTrap(() => cardRef, {
    isOpen: () => true,
    onClose: () => props.onClose(),
    initialFocus: () => cardRef?.querySelector('input') ?? undefined,
  })

  onMount(() => {
    const token = props.token
    if (token == null) return
    void (async () => {
      try {
        setView((await checkResetToken(token)) ? 'ready' : 'invalid')
      } catch {
        // Probe unreachable (network blip) — show the form and let the
        // actual reset request be the authority.
        setView('ready')
      }
    })()
  })

  const pwdInvalid = (): boolean =>
    password() !== '' && !isPasswordValid(password())

  function submitNewPassword(e: Event): void {
    e.preventDefault()
    if (busy()) return
    const token = props.token
    if (token == null) return
    const pw = password()
    if (!isPasswordValid(pw)) {
      setFailure({ line: () => RESET_PASSWORD.notValid })
      return
    }
    if (pw !== confirm()) {
      setFailure({ line: () => RESET_PASSWORD.noMatch })
      return
    }
    void (async () => {
      setFailure(null)
      setBusy(true)
      try {
        await resetPassword(token, pw)
        setView('done')
      } catch (err) {
        if (err instanceof Error && err.message === RESET_LINK_DEAD) {
          setView('invalid')
        } else {
          setFailure({ line: () => failureLine(err) })
        }
      } finally {
        setBusy(false)
      }
    })()
  }

  function submitRequest(e: Event): void {
    e.preventDefault()
    if (busy()) return
    const address = email().trim()
    void (async () => {
      setFailure(null)
      setBusy(true)
      try {
        await requestPasswordReset(address, turnstileToken())
        setSentTo(address)
        setView('request-sent')
      } catch (err) {
        setFailure({ line: () => failureLine(err) })
        // Single-use token: a failed request has spent it, so the widget has
        // to re-arm or the next press replays a token the server rejected.
        setTurnstileToken('')
        resetTurnstile()
      } finally {
        setBusy(false)
      }
    })()
  }

  function signIn(): void {
    props.onClose()
    openAuthModal('login')
  }

  return (
    <div class={styles.overlay} data-testid="reset-password-page">
      <div
        ref={cardRef}
        class={styles.card}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-busy={busy() ? true : undefined}
      >
        <div class={styles.brandRow}>
          <span class={styles.brand} aria-hidden="true">
            <span class={styles.brandMercury}>Mercury</span>
            <span class={styles.brandPitch}>Pitch</span>
          </span>
          <button
            type="button"
            class={styles.close}
            onClick={() => props.onClose()}
            aria-label={RESET_PASSWORD.backToApp}
            title={RESET_PASSWORD.backToApp}
            data-testid="reset-close"
          >
            <X />
          </button>
        </div>

        <Switch>
          <Match when={view() === 'checking'}>
            <h1 id={titleId} class={styles.title}>
              {RESET_PASSWORD.titleReset}
            </h1>
            <p class={styles.sub}>{RESET_PASSWORD.checking}</p>
          </Match>

          <Match when={view() === 'invalid'}>
            <h1 id={titleId} class={styles.title}>
              {RESET_PASSWORD.titleReset}
            </h1>
            <p class={styles.sub} data-testid="reset-invalid">
              {RESET_PASSWORD.invalid}
            </p>
            <button
              type="button"
              class={styles.submit}
              onClick={() => {
                setFailure(null)
                setView('request')
              }}
            >
              {RESET_PASSWORD.requestNew}
            </button>
          </Match>

          <Match when={view() === 'ready'}>
            <h1 id={titleId} class={styles.title}>
              {RESET_PASSWORD.titleChoose}
            </h1>
            <p class={styles.sub}>{RESET_PASSWORD.almost}</p>
            <form class={styles.form} onSubmit={submitNewPassword}>
              <label class={styles.field}>
                <span class={styles.fieldLabel}>
                  {RESET_PASSWORD.newPassword}
                </span>
                <div class={styles.passwordField}>
                  <input
                    class={styles.input}
                    type={showPassword() ? 'text' : 'password'}
                    placeholder={RESET_PASSWORD.passwordHint}
                    autocomplete="new-password"
                    required
                    value={password()}
                    onInput={(e) => setPassword(e.currentTarget.value)}
                    aria-invalid={
                      pwdInvalid() || error() !== '' ? 'true' : undefined
                    }
                    aria-describedby={
                      error() !== '' ? 'reset-error' : undefined
                    }
                    data-testid="reset-password-input"
                  />
                  <button
                    class={styles.revealButton}
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword() ? RESET_PASSWORD.hide : RESET_PASSWORD.show
                    }
                    aria-pressed={showPassword()}
                    title={
                      showPassword() ? RESET_PASSWORD.hide : RESET_PASSWORD.show
                    }
                  >
                    <Show when={showPassword()} fallback={<Eye />}>
                      <EyeOff />
                    </Show>
                  </button>
                </div>
              </label>
              <PasswordRequirements
                password={password()}
                showInvalid={password() !== ''}
              />
              <label class={styles.field}>
                <span class={styles.fieldLabel}>
                  {RESET_PASSWORD.confirmLabel}
                </span>
                <input
                  class={styles.input}
                  type={showPassword() ? 'text' : 'password'}
                  placeholder={RESET_PASSWORD.confirmHint}
                  autocomplete="new-password"
                  required
                  value={confirm()}
                  onInput={(e) => setConfirm(e.currentTarget.value)}
                  aria-describedby={error() !== '' ? 'reset-error' : undefined}
                  data-testid="reset-confirm-input"
                />
              </label>
              <Show when={error() !== ''}>
                <p
                  class={styles.errorNote}
                  id="reset-error"
                  role="alert"
                  data-testid="reset-error"
                >
                  {error()}
                </p>
              </Show>
              <button
                class={styles.submit}
                type="submit"
                disabled={busy()}
                data-testid="reset-submit"
              >
                {busy() ? RESET_PASSWORD.saving : RESET_PASSWORD.setPassword}
              </button>
            </form>
          </Match>

          <Match when={view() === 'done'}>
            <div class={styles.doneState} data-testid="reset-done">
              <span class={styles.doneIcon} aria-hidden="true">
                <CheckCircle />
              </span>
              <h1 id={titleId} class={styles.title}>
                {RESET_PASSWORD.titleDone}
              </h1>
              <p class={styles.sub}>{RESET_PASSWORD.doneText}</p>
              <button
                type="button"
                class={styles.submit}
                onClick={signIn}
                data-testid="reset-signin"
              >
                {RESET_PASSWORD.signIn}
              </button>
            </div>
          </Match>

          <Match when={view() === 'request'}>
            <h1 id={titleId} class={styles.title}>
              {RESET_PASSWORD.titleReset}
            </h1>
            <p class={styles.sub}>{RESET_PASSWORD.requestText}</p>
            <form class={styles.form} onSubmit={submitRequest}>
              <label class={styles.field}>
                <span class={styles.fieldLabel}>{RESET_PASSWORD.email}</span>
                <input
                  class={styles.input}
                  type="email"
                  placeholder={RESET_PASSWORD.emailHint}
                  autocomplete="username"
                  required
                  value={email()}
                  onInput={(e) => setEmail(e.currentTarget.value)}
                  aria-invalid={error() !== '' ? 'true' : undefined}
                  aria-describedby={error() !== '' ? 'reset-error' : undefined}
                  data-testid="reset-email-input"
                />
              </label>
              <Show when={error() !== ''}>
                <p
                  class={styles.errorNote}
                  id="reset-error"
                  role="alert"
                  data-testid="reset-error"
                >
                  {error()}
                </p>
              </Show>
              <Turnstile onToken={setTurnstileToken} />
              <button
                class={styles.submit}
                type="submit"
                disabled={
                  busy() ||
                  (turnstileEnabled &&
                    turnstileToken() === '' &&
                    !turnstileUnavailable())
                }
                data-testid="reset-request-submit"
              >
                {busy() ? RESET_PASSWORD.sending : RESET_PASSWORD.sendLink}
              </button>
            </form>
          </Match>

          <Match when={view() === 'request-sent'}>
            <div class={styles.doneState} data-testid="reset-request-sent">
              <span class={styles.doneIcon} aria-hidden="true">
                <CheckCircle />
              </span>
              <h1 id={titleId} class={styles.title}>
                {RESET_PASSWORD.titleInbox}
              </h1>
              <p class={styles.sub}>
                {withSlots(RESET_PASSWORD.sentText(slots('email')), {
                  email: () => <strong>{sentTo()}</strong>,
                })}
              </p>
              <button
                type="button"
                class={styles.submit}
                onClick={() => props.onClose()}
              >
                {RESET_PASSWORD.backToApp}
              </button>
            </div>
          </Match>
        </Switch>
      </div>
    </div>
  )
}
