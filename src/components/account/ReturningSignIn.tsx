// ============================================================
// ReturningSignIn — one quiet line for somebody who has been here before
// ============================================================
//
// The app works signed out, so there is no login screen to put this on. The
// cost of that is a returning visitor on a new session having no obvious way
// back into their own account short of finding Settings.
//
// It is deliberately NOT a detector. No browser API can say "this person has a
// passkey here" — see lib/last-sign-in.ts — so this reads a first-party note
// this device wrote the last time somebody signed in, and offers that same
// method back. The note holds the method and nothing else: no name, no
// address, so a shared laptop tells the next person nothing.
//
// Four conditions, all required, because each one is a way this could become a
// nag: the cloud has to exist, the visitor has to be signed out, onboarding has
// to be finished (a first-time visitor is never asked to sign in to something
// they have not used yet), and this device has to have signed in before. Plus a
// dismissal that is permanent.

import type { Component } from 'solid-js'
import { createEffect, createSignal, Match, Show, Switch } from 'solid-js'
import { Key, X } from '@/components/icons'
import { signInWithPasskey } from '@/db/services/auth-passkey-service'
import type { MeResponse, SignInOutcome } from '@/db/services/auth-service'
import { fetchMe, isRegisteredProvider, isTwofaChallenge, parkNativeTwofaChallenge, restoreAuth, } from '@/db/services/auth-service'
import type { SignupContext } from '@/db/services/signup-context'
import { authVersion } from '@/db/services/user-service'
import { adoptDeviceVoiceprints, buildVoiceprintHint, } from '@/db/services/voiceprint-service'
import { NativeSignInError, signInWithApple, signInWithGoogle, } from '@/features/account/native-sign-in'
import { appleSignInOffered, nativeGoogleSignInOffered, } from '@/features/account/sign-in-methods'
import { API_BASE_URL } from '@/lib/defaults'
import { googleSignInLine, googleSignInPending, googleSignInUnavailableReason, startGoogleSignIn, } from '@/lib/google-sign-in'
import type { SignInMethod } from '@/lib/last-sign-in'
import { dismissReturningPrompt, lastSignInMethod, returningPromptDismissed, } from '@/lib/last-sign-in'
import { describeWebAuthnError, passkeysSupported } from '@/lib/webauthn'
import { showNotification } from '@/stores/notifications-store'
import { isFirstRun } from '@/stores/onboarding-store'
import { openAuthModal } from '@/stores/ui-store'
import { AppleMark } from './AppleMark'
import { AUTH_MODAL } from './auth-modal.messages'
import { GoogleMark } from './GoogleMark'
import { RETURNING_SIGN_IN } from './returning-sign-in.messages'
import styles from './ReturningSignIn.module.css'
import { signInMethodLabel } from './sign-in-method-label'
import { VERIFY_EMAIL } from './verify-email.messages'

export const ReturningSignIn: Component = () => {
  const cloudConfigured = API_BASE_URL != null && API_BASE_URL !== ''
  const [me, setMe] = createSignal<MeResponse | null>(null)
  const [resolved, setResolved] = createSignal(false)
  const [busy, setBusy] = createSignal(false)
  // What stopped the last try. Its line is written where it is drawn.
  const [failure, setFailure] = createSignal<{ line: () => string } | null>(
    null,
  )
  const error = (): string => failure()?.line() ?? ''

  const method = (): SignInMethod | '' => lastSignInMethod()

  /**
   * The conditions this device can answer on its own, with no network.
   *
   * Checked first because they are false for almost everybody — a first-time
   * visitor, a device that has never signed in — and asking the server who we
   * are before checking them would put two round-trips on every Home load to
   * decide not to render anything.
   */
  const eligible = (): boolean =>
    cloudConfigured &&
    // Never before somebody has actually used the app. A sign-in prompt on a
    // first visit is asking for an account before there is anything to keep.
    !isFirstRun() &&
    method() !== '' &&
    !returningPromptDismissed()

  createEffect(() => {
    authVersion()
    if (!eligible()) return
    void (async () => {
      try {
        // Restore only. Rendering Home must never provision an identity.
        await restoreAuth()
        setMe(await fetchMe())
      } catch {
        setMe(null)
      } finally {
        setResolved(true)
      }
    })()
  })

  const signedIn = (): boolean => isRegisteredProvider(me()?.user.authProvider)

  const visible = (): boolean => eligible() && resolved() && !signedIn()

  /**
   * What a sign-in from here tells the worker for a new account's first mail.
   * Every way in below can create one, and each that does adopts the takes the
   * hint describes: the sheets in landNativeSignIn, the Google redirect where
   * it lands (adoptAfterGoogleSignup).
   */
  const signup = (): SignupContext => ({
    voiceprintHint: buildVoiceprintHint(),
  })

  /**
   * What a native sheet answered. A second factor still owed is not a sign-in:
   * nothing is signed in until the code is in, and this strip has no field for
   * one, so the modal opens on its code pane with the ceremony parked for it.
   *
   * The remembered way in can still make an account: a different Apple ID, or
   * one deleted since. Making it is the consent, so this device's unclaimed
   * takes join it as they do from the modal; a returning sign-in leaves them to
   * the Settings notice (spec REQ-VPR-014).
   */
  function landNativeSignIn(outcome: SignInOutcome): void {
    if (isTwofaChallenge(outcome)) {
      parkNativeTwofaChallenge(outcome.ceremony)
      openAuthModal('login')
      return
    }
    if (outcome.isNew) void adoptDeviceVoiceprints()
    showNotification(AUTH_MODAL.signedIn, 'info')
  }

  async function act(): Promise<void> {
    const current = method()
    if (current === '' || busy()) return
    setBusy(true)
    setFailure(null)
    try {
      if (current === 'passkey') {
        // A press, so the system dialog opening now is expected. This is the
        // one place a non-conditional get() is correct.
        await signInWithPasskey()
        showNotification(AUTH_MODAL.signedIn, 'info')
      } else if (current === 'google') {
        if (nativeGoogleSignInOffered()) {
          // Inside a shell the redirect has nowhere to come back to, and
          // Google refuses an embedded WebView anyway. Same button, the
          // platform's own sheet behind it.
          landNativeSignIn(await signInWithGoogle(signup()))
        } else {
          const failed = await startGoogleSignIn({ signup: signup() })
          if (failed !== null) {
            setFailure({ line: () => googleSignInLine(failed) })
          }
        }
      } else if (current === 'apple') {
        // The iPhone's own sheet. Only reached where that sheet exists (see
        // methodBlocked), so there is no web fallback to choose here.
        landNativeSignIn(await signInWithApple(signup()))
      } else {
        // Password and mailed code both need a form, and the modal already is
        // that form — including the pane that asks for a code.
        openAuthModal('login')
      }
    } catch (err) {
      if (err instanceof NativeSignInError) {
        // Closing the system sheet is an answer, not a fault.
        if (err.kind !== 'cancelled') setFailure({ line: () => err.message })
        return
      }
      setFailure({ line: () => describeWebAuthnError(err) })
    } finally {
      setBusy(false)
    }
  }

  /**
   * The remembered method cannot be offered here.
   *
   * Google on a PR preview (no exact-match callback URI), and a passkey in
   * either app shell — `passkeysSupported()` answers false there, so the one
   * button this strip exists to show would open a system dialog that says no.
   * Apple anywhere but the iPhone app, which is the only place with the sheet.
   * "Another way" below is always offered, so nobody is cornered by any of them.
   */
  const methodBlocked = (): boolean =>
    (method() === 'google' &&
      googleSignInUnavailableReason !== null &&
      !nativeGoogleSignInOffered()) ||
    (method() === 'passkey' && !passkeysSupported()) ||
    (method() === 'apple' && !appleSignInOffered())

  return (
    <Show when={visible()}>
      <div class={styles.strip} data-testid="returning-signin">
        <span class={styles.icon} aria-hidden="true">
          <Switch fallback={<Key />}>
            <Match when={method() === 'google'}>
              <GoogleMark />
            </Match>
            <Match when={method() === 'apple'}>
              <AppleMark />
            </Match>
          </Switch>
        </span>

        <span class={styles.text}>
          <span class={styles.title}>{RETURNING_SIGN_IN.title}</span>
          <Show
            when={error() === ''}
            fallback={
              <span class={styles.error} data-testid="returning-signin-error">
                {error()}
              </span>
            }
          >
            <span class={styles.sub}>{RETURNING_SIGN_IN.line}</span>
          </Show>
        </span>

        <Show when={!methodBlocked()}>
          <button
            type="button"
            class={styles.action}
            disabled={busy() || googleSignInPending()}
            onClick={() => void act()}
            data-testid="returning-signin-action"
          >
            {busy() || googleSignInPending()
              ? RETURNING_SIGN_IN.busy
              : signInMethodLabel(method() as SignInMethod)}
          </button>
        </Show>

        {/* Always offered: the remembered method is a guess, and somebody who
            has since changed how they sign in must not be cornered by it. */}
        <button
          type="button"
          class={styles.altAction}
          onClick={() => openAuthModal('login')}
          data-testid="returning-signin-other"
        >
          {RETURNING_SIGN_IN.other}
        </button>

        <button
          type="button"
          class={styles.dismiss}
          aria-label={VERIFY_EMAIL.dismiss}
          title={VERIFY_EMAIL.dismiss}
          onClick={() => dismissReturningPrompt()}
          data-testid="returning-signin-dismiss"
        >
          <X />
        </button>
      </div>
    </Show>
  )
}
