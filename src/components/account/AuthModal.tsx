// ============================================================
// AuthModal — shared sign-in / create-account / forgot-password dialog
// ============================================================
//
// One focus-trapped modal for every "sign in" entry point (the header
// pill, Settings → Account). Panes: login, register, and a forgot-
// password pane that emails a single-use reset link (the link lands on
// ResetPasswordPage). Opened via openAuthModal() in ui-store; a
// successful sign-in closes the dialog and account-aware UI refreshes
// itself through the authVersion/authStamp signals.

import type { Component, JSX } from 'solid-js'
import { createEffect, createSignal, createUniqueId, Match, onCleanup, onMount, Show, Switch, untrack, } from 'solid-js'
import { CheckCircle, Eye, EyeOff, Smartphone, X } from '@/components/icons'
import { SignUpLegalLine } from '@/components/LegalLinks'
import { MercuryCheckbox } from '@/components/MercuryCheckbox'
import Turnstile, { resetTurnstile, turnstileEnabled, turnstileUnavailable, } from '@/components/shared/Turnstile'
import { requestLoginCode, verifyLoginCode, } from '@/db/services/auth-email-code-service'
import { verifyTwofa } from '@/db/services/auth-mfa-service'
import { passkeysAvailable, signInWithPasskey, } from '@/db/services/auth-passkey-service'
import type { SignInOutcome } from '@/db/services/auth-service'
import { isTwofaChallenge, loginWithPassword, registerWithPassword, requestPasswordReset, takeGoogleTwofaChallenge, takeNativeTwofaChallenge, } from '@/db/services/auth-service'
import type { SignupSource } from '@/db/services/signup-context'
import { adoptDeviceVoiceprints, buildVoiceprintHint, } from '@/db/services/voiceprint-service'
import { NativeSignInError, signInWithApple, signInWithGoogle, } from '@/features/account/native-sign-in'
import { appleSignInOffered, nativeGoogleSignInOffered, webGoogleSignInOffered, } from '@/features/account/sign-in-methods'
import { isTvDevice } from '@/lib/device-tier'
import { googleSignInLine, googleSignInPending, googleSignInUnavailableReason, startGoogleSignIn, } from '@/lib/google-sign-in'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { failureLine } from '@/lib/no-answer-copy'
import { isPasswordValid } from '@/lib/password-policy'
import { useFocusTrap } from '@/lib/use-focus-trap'
import { conditionalMediationAvailable, describeWebAuthnError, platformAuthenticatorAvailable, } from '@/lib/webauthn'
import { signUpGiftMessage } from '@/stores/launch-gift-store'
import { showNotification } from '@/stores/notifications-store'
import { armOnboardingResume } from '@/stores/onboarding-store'
import { authModalConfirming, authModalMode, authModalSignupSource, closeAuthModal, } from '@/stores/ui-store'
import { AppleMark } from './AppleMark'
import { AUTH_MODAL } from './auth-modal.messages'
import styles from './AuthModal.module.css'
import { GoogleMark } from './GoogleMark'
import { PasswordRequirements } from './PasswordRequirements'
import { PhoneSignIn } from './PhoneSignIn'
import { RESET_PASSWORD } from './reset-password.messages'

type Pane =
  | 'login'
  | 'register'
  | 'forgot'
  | 'forgot-sent'
  | 'phone'
  | 'twofa'
  | 'email-code'
  | 'email-code-sent'

function titleOf(pane: Pane, confirming: boolean): string {
  if (confirming && (pane === 'login' || pane === 'email-code')) {
    return AUTH_MODAL.title('confirm')
  }
  if (pane === 'forgot') return RESET_PASSWORD.titleReset
  if (pane === 'forgot-sent' || pane === 'email-code-sent') {
    return RESET_PASSWORD.titleInbox
  }
  return AUTH_MODAL.title(pane)
}

type FieldEvent = Event & { currentTarget: HTMLInputElement }

/**
 * Handlers that keep a field's signal equal to what its box holds. A password
 * manager or the browser can write a value without an `input` event, and the
 * label floats off that signal (`data-filled`), so the value is read back on
 * change, focus, blur and the autofill animation as well as on input. The
 * form submits the same signal, so it also sends what the box shows.
 */
function readsValueInto(set: (value: string) => void) {
  const read = (e: FieldEvent) => set(e.currentTarget.value)
  return {
    onInput: read,
    onChange: read,
    onFocus: read,
    onBlur: read,
    onAnimationStart: read,
  }
}

/** The field's `data-filled`, from its value. */
function filled(value: string): 'true' | undefined {
  return value === '' ? undefined : 'true'
}

export interface AuthModalProps {
  /** The host surface may tint the shared dialog without owning auth logic. */
  tone?: 'default' | 'guitar-night' | 'drum-night'
  /** Reconcile account-aware standalone UI before this dialog closes. */
  onAuthenticated?: () => void
  /** Prepare a host-owned return intent, with rollback if Google cannot start. */
  prepareGoogleRedirect?: () => (() => void) | undefined
  /**
   * This page adopts the device's takes when Google sends a new account
   * back: App and the Voice Mirror through adoptAfterGoogleSignup, Guitar
   * Night and Drum Night through adoptAfterRoomGoogleSignup in their entries.
   * Only then does the redirect carry the voiceprint hint: a sign-up that
   * adopts nothing sends none (REQ-VPR-022), or its welcome would say a
   * voiceprint was saved.
   */
  adoptsGoogleSignup?: boolean
}

export const AuthModal: Component<AuthModalProps> = (props) => {
  let dialogRef: HTMLDivElement | undefined
  let titleRef: HTMLHeadingElement | undefined
  let passwordRef: HTMLInputElement | undefined
  let requestGeneration = 0
  const titleId = createUniqueId()

  // A television opens straight on the phone pane. Not a preference: the
  // alternative is entering an email address with a d-pad, which is the
  // reason this pane exists at all.
  const [pane, setPane] = createSignal<Pane>(isTvDevice() ? 'phone' : 'login')
  const [email, setEmail] = createSignal('')
  const [password, setPassword] = createSignal('')
  const [showPassword, setShowPassword] = createSignal(false)
  const [displayName, setDisplayName] = createSignal('')
  // Unticked, always. A pre-ticked box is not consent under the GDPR, so a
  // list built from one is a list that cannot be mailed.
  const [wantsUpdates, setWantsUpdates] = createSignal(false)
  // The other box of that row, with a yes of its own.
  const [wantsPracticeMail, setWantsPracticeMail] = createSignal(false)
  // What stopped the last try. Its line is written where it is drawn.
  const [failure, setFailure] = createSignal<{ line: () => string } | null>(
    null,
  )
  const error = (): string => failure()?.line() ?? ''
  const [busy, setBusy] = createSignal(false)
  const [turnstileToken, setTurnstileToken] = createSignal('')
  // A tap that came before the hidden check's token. The check takes ~1.6s
  // after the sheet opens, after a failed attempt and after an expiry, and a
  // password manager fills the form sooner than that. The tap is held, the
  // button says so, and the form goes as soon as the token arrives.
  const [awaitingCheck, setAwaitingCheck] = createSignal(false)
  // The address the forgot-sent confirmation names (snapshotted on send,
  // so later edits to the field can't rewrite the message).
  const [sentTo, setSentTo] = createSignal('')
  // The ceremony token a sign-in came back needing a code for. Holding it
  // proves the first factor was accepted and nothing else — it buys no
  // session on its own, which is exactly why the password can be forgotten
  // the moment it is issued.
  const [ceremony, setCeremony] = createSignal('')
  const [twofaCode, setTwofaCode] = createSignal('')
  // The mailed code's own ceremony, kept apart from the 2FA one: a code
  // sign-in can END in a 2FA challenge, and the two tokens are live at the
  // same moment for different purposes.
  const [codeCeremony, setCodeCeremony] = createSignal('')
  const [mailedCode, setMailedCode] = createSignal('')
  // The addresses this dialog has asked a code for since it last signed
  // somebody in. The code pane has no "send another" of its own: asking again
  // is asking for the same address again, and only then does the pane say
  // what else to try. The first code may just be slow. It lasts while the
  // dialog stays mounted, which App.tsx keeps it; a room that mounts it per
  // open forgets on close, and only misses the line.
  const codeAskedFor = new Set<string>()
  const [codeAskedAgain, setCodeAskedAgain] = createSignal(false)
  // Both halves have to be true before the passkey button exists: an RP id in
  // this deployment (PR previews on workers.dev never have one) and an
  // authenticator in this browser. A button that opens a dialog saying no
  // reads as the site being broken.
  const [passkeyReady, setPasskeyReady] = createSignal(false)

  /**
   * Is this open on behalf of a confirm link (confirm-link.ts)? Then the
   * address is the link's and stays as it is, and only what signs in to that
   * very account is offered: its password or a mailed code. Google, a phone, a
   * passkey and a new account all lead somewhere else.
   */
  const confirming = (): boolean => authModalConfirming() !== null

  /**
   * Has anything been typed into this form?
   *
   * `email` deliberately survives a close (see the effect above), so an
   * address carried over from a previous open is not "typed" for this
   * purpose — only a password or a display name, plus an email that
   * differs from whatever was already there when the modal opened.
   */
  const [emailAtOpen, setEmailAtOpen] = createSignal('')
  const dirty = (): boolean =>
    password() !== '' || displayName() !== '' || email() !== emailAtOpen()

  // Every open lands on the requested pane with transient state cleared.
  // The email survives on purpose: retrying login → forgot → back keeps it.
  createEffect(() => {
    const mode = authModalMode()
    if (mode == null) return
    // A reopened dialog must not inherit the completion of a request the
    // player dismissed on the previous open.
    requestGeneration += 1
    // On a TV, "sign in" means the phone pane whichever entry point asked;
    // "create account" still needs the form, since there is nothing to
    // approve from yet.
    const account = authModalConfirming()
    if (account !== null) {
      setEmail(account.email)
      setPane(account.password ? 'login' : 'email-code')
    } else {
      setPane(isTvDevice() && mode === 'login' ? 'phone' : mode)
    }
    setPassword('')
    setWantsUpdates(false)
    setWantsPracticeMail(false)
    setShowPassword(false)
    setFailure(null)
    setBusy(false)
    setTurnstileToken('')
    setAwaitingCheck(false)
    resetTurnstile()
    // The baseline `dirty` compares against — see close()/onBackdropClick.
    setEmailAtOpen(untrack(email))
    // A Google redirect can come back owing a second factor. It carries the
    // ceremony in the URL fragment, which auth-service stashes at startup;
    // picking it up here is what turns that into a visible code prompt
    // instead of a sign-in that silently did nothing.
    const googleCeremony = takeGoogleTwofaChallenge()
    if (googleCeremony !== null) {
      setCeremony(googleCeremony)
      setPane('twofa')
    }
    // Likewise a native sheet's, parked by a surface with no code field.
    const nativeCeremony = takeNativeTwofaChallenge()
    if (nativeCeremony !== null) {
      setCeremony(nativeCeremony)
      setPane('twofa')
    }
  })

  function close(): void {
    // Authentication may outlive the dialog. Closing invalidates its UI
    // continuation (including Guitar Night's billable separation retry),
    // while the request itself remains free to settle in the auth service.
    requestGeneration += 1
    closeAuthModal()
    setBusy(false)
    setPassword('')
    setShowPassword(false)
    setFailure(null)
    setTurnstileToken('')
    setAwaitingCheck(false)
    resetTurnstile()
  }

  /** A sign-in or sign-up that landed: said, handed on, and the dialog
   *  closed. Whoever signs in next, their first code is a first ask again.
   *  For a confirm link the note is the link's own, once it is used. */
  function signedIn(message = AUTH_MODAL.signedIn): void {
    codeAskedFor.clear()
    if (!confirming()) showNotification(message, 'info')
    props.onAuthenticated?.()
    close()
  }

  /**
   * Backdrop click. An untouched form still closes on one — opening this
   * by accident should cost one click to undo. Once anything has been
   * typed it stops closing, because a stray click outside a half-filled
   * sign-up discards the lot with no warning and no undo, which is what
   * owner testing hit. The X and Escape stay unconditional, so there is
   * never a state with no way out.
   */
  function onBackdropClick(): void {
    if (dirty()) return
    close()
  }

  function switchPane(next: Pane): void {
    setPane(next)
    setFailure(null)
    // A held tap belonged to the pane it was made on.
    setAwaitingCheck(false)
    setShowPassword(false)
    if (next !== 'twofa') {
      setCeremony('')
      setTwofaCode('')
    }
    if (next !== 'email-code-sent' && next !== 'twofa') {
      // Leaving the flow entirely drops the mailed code. Stepping from the
      // code pane INTO the 2FA pane does not: that ceremony is spent and the
      // sign-in is still in progress.
      setCodeCeremony('')
      setMailedCode('')
    }
    // The control that changes panes unmounts. Without an explicit handoff,
    // focus falls to <body> and the next Tab enters at the end of the dialog,
    // skipping every field in the newly displayed form.
    queueMicrotask(() => {
      ;(firstField() ?? titleRef)?.focus({ preventScroll: true })
    })
  }

  onMount(() => {
    void (async () => {
      const [serverSide, browserSide] = await Promise.all([
        passkeysAvailable(),
        platformAuthenticatorAvailable(),
      ])
      setPasskeyReady(serverSide && browserSide)
    })()
  })

  /**
   * The conditional request the effect below has armed, so that a press on
   * the passkey button can cancel it first. WebAuthn runs one get() per
   * document at a time: a modal request on top of a live conditional one is
   * refused outright, or (Chromium) tears the conditional one down with an
   * error the effect would then print under the form.
   */
  let conditionalRequest: AbortController | null = null
  /** Bumped once a modal request has settled, so autofill is armed again. */
  const [conditionalArm, setConditionalArm] = createSignal(0)

  /**
   * Arm the browser's own passkey autofill for as long as the sign-in form is
   * on screen.
   *
   * Nothing is shown by this. The browser checks its credential store in
   * private and, if it holds a passkey for this site, offers it in the autofill
   * dropdown of the email field below (which is why that field carries
   * `autocomplete="username webauthn"`). If it holds none, nothing happens and
   * the request simply waits — which is what makes this safe to fire on open
   * rather than only on a press.
   *
   * The abort is not optional. A conditional request outliving its form leaves
   * the browser's autofill wired to a screen that has gone.
   */
  createEffect(() => {
    conditionalArm()
    const open = authModalMode() != null
    if (!open || !passkeyReady() || pane() !== 'login' || confirming()) return
    const controller = new AbortController()
    conditionalRequest = controller
    onCleanup(() => {
      controller.abort()
      if (conditionalRequest === controller) conditionalRequest = null
    })
    void (async () => {
      if (!(await conditionalMediationAvailable())) return
      if (controller.signal.aborted) return
      try {
        await signInWithPasskey({
          conditional: true,
          signal: controller.signal,
        })
        // Resolved means the server verified it and the session is in
        // place -- even if an abort raced the verify round-trip (a press on
        // the passkey button). The screen follows, unless the dialog was
        // dismissed meanwhile: the store already shows the sign-in, and
        // onAuthenticated starts work the surface no longer wants.
        if (authModalMode() == null) return
        signedIn()
      } catch (err) {
        // An abort is this effect tidying up; anything else is worth a line,
        // but only if the form is still the thing being looked at.
        if (controller.signal.aborted) return
        const line = () => describeWebAuthnError(err)
        if (line() !== '') setFailure({ line })
      }
    })()
  })

  /**
   * Sign in with a passkey, from nothing typed.
   *
   * Deliberately does not go on to ask for a second factor: a user-verified
   * passkey is possession and inherence in one gesture, so it already is
   * multi-factor. Cancelling the system dialog is not an error worth shouting
   * about, which is what describeWebAuthnError is for.
   */
  async function onPasskeySignIn(): Promise<void> {
    if (busy()) return
    const request = ++requestGeneration
    setFailure(null)
    setBusy(true)
    // The autofill request holds the authenticator; see conditionalRequest.
    conditionalRequest?.abort()
    conditionalRequest = null
    try {
      await signInWithPasskey()
      if (request !== requestGeneration) return
      signedIn()
    } catch (err) {
      if (request !== requestGeneration) return
      setFailure({ line: () => describeWebAuthnError(err) })
    } finally {
      if (request === requestGeneration) {
        setBusy(false)
        // Cancelled or failed, the form is still up: autofill goes back on.
        // (A sign-in closed the dialog, which moved the generation on, so
        // this branch is only ever the form staying up.)
        setConditionalArm((n) => n + 1)
      }
    }
  }

  useFocusTrap(() => dialogRef, {
    isOpen: () => authModalMode() != null,
    onClose: close,
    // Land on the first field, not the header's close button.
    initialFocus: () => firstField() ?? titleRef,
  })

  /** The first field there is something to type into. */
  function firstField(): HTMLInputElement | null | undefined {
    return dialogRef?.querySelector<HTMLInputElement>(
      'input:not([readonly]):not([type="hidden"])',
    )
  }

  /** Where this sign-up started, when the opener said (openAuthModal). */
  function signupSource(): { signupSource?: SignupSource } {
    const source = authModalSignupSource()
    return source === null ? {} : { signupSource: source }
  }

  /** Shows the failure inline, next to the form the singer is already
   *  looking at. Starting the redirect is shared — see lib/google-sign-in. */
  async function onGoogleSignIn(): Promise<void> {
    // The redirect is a full page load; if this modal was opened from the
    // onboarding flow, remember where it stood (a no-op on every other
    // surface, where the auth return-hash restores the route instead).
    armOnboardingResume()
    const failed = await startGoogleSignIn({
      prepareRedirect: props.prepareGoogleRedirect,
      // Only a host that adopts the takes after the redirect may let the
      // welcome name the newest twin. One that adopts nothing leaves the
      // prop off, and its sign-ups send no hint.
      signup:
        props.adoptsGoogleSignup === true
          ? { voiceprintHint: buildVoiceprintHint(), ...signupSource() }
          : authModalSignupSource() === null
            ? undefined
            : signupSource(),
    })
    if (failed !== null) setFailure({ line: () => googleSignInLine(failed) })
  }

  /**
   * Where a native sheet's or a mailed code's answer goes. A second factor
   * still owed means the code pane. A session closes the dialog, and when the
   * worker says it CREATED the account (`isNew`), this device's unclaimed takes
   * join it: one button both registers and signs in, and making the account is
   * the consent, exactly as registering is (spec REQ-VPR-014).
   */
  function landSignIn(outcome: SignInOutcome): void {
    if (isTwofaChallenge(outcome)) {
      setCeremony(outcome.ceremony)
      switchPane('twofa')
      return
    }
    if (outcome.isNew) void adoptDeviceVoiceprints()
    signedIn()
  }

  /**
   * Sign in through the platform's own sheet, inside an app shell.
   *
   * Nothing navigates: the ceremony happens over this document and the
   * session lands before the promise settles. A dismissal is silent — the
   * singer closed the sheet, which is an answer and not an error worth
   * printing under the form.
   */
  async function onNativeSignIn(provider: 'apple' | 'google'): Promise<void> {
    if (busy()) return
    const request = ++requestGeneration
    setFailure(null)
    setBusy(true)
    try {
      // Adopted below when the sheet creates the account, so the first mail
      // may name the twin.
      const signup = { voiceprintHint: buildVoiceprintHint() }
      const outcome =
        provider === 'apple'
          ? await signInWithApple(signup)
          : await signInWithGoogle(signup)
      if (request !== requestGeneration) return
      landSignIn(outcome)
    } catch (err) {
      if (request !== requestGeneration) return
      if (err instanceof NativeSignInError) {
        if (err.kind === 'cancelled') return
        setFailure({ line: () => err.message })
        return
      }
      setFailure({ line: () => failureLine(err) })
    } finally {
      if (request === requestGeneration) setBusy(false)
    }
  }

  /**
   * Panes that ask for an address and nothing else.
   *
   * Both hide the password field, the provider buttons and the divider — a
   * "Continue with Google" button on a form whose whole point is not needing a
   * password is an invitation to abandon the flow halfway.
   */
  const emailOnlyPane = (): boolean =>
    pane() === 'forgot' || pane() === 'email-code'

  /** True when a Google or Apple button is on screen. */
  const socialSignInShown = (): boolean =>
    appleSignInOffered() ||
    nativeGoogleSignInOffered() ||
    (webGoogleSignInOffered() && googleSignInUnavailableReason === null)

  /** The name of the button that shows the password, or hides it. */
  const reveal = (): string =>
    showPassword() ? RESET_PASSWORD.hide : RESET_PASSWORD.show

  // Live password validity (register only) — red border + checklist so
  // nobody discovers the rules one server rejection at a time.
  const pwdInvalid = (): boolean =>
    pane() === 'register' && password() !== '' && !isPasswordValid(password())

  /** The panes whose request carries the Turnstile token. */
  const tokenPane = (): boolean =>
    pane() === 'register' ||
    pane() === 'login' ||
    pane() === 'email-code' ||
    pane() === 'forgot'

  /** Still waiting on the hidden check, with a widget that can answer. */
  const tokenPending = (): boolean =>
    turnstileEnabled &&
    tokenPane() &&
    turnstileToken() === '' &&
    !turnstileUnavailable()

  /** Cloudflare's answer: a token sends a held tap; an empty one drops it,
   *  and the widget says under the form why. */
  function handleToken(token: string): void {
    setTurnstileToken(token)
    if (!awaitingCheck()) return
    setAwaitingCheck(false)
    if (token !== '') submitForm()
  }

  /** The line under the title of the form with the address in it. */
  function formLead(): string {
    if (pane() === 'forgot') return RESET_PASSWORD.requestText
    const account = authModalConfirming()
    if (account === null) {
      return pane() === 'email-code' ? AUTH_MODAL.codeLead : AUTH_MODAL.lead
    }
    if (pane() !== 'email-code') return AUTH_MODAL.confirmLead
    return account.password
      ? AUTH_MODAL.confirmByCode
      : AUTH_MODAL.confirmByCodeOnly
  }

  /** The submit button's words: what it is waiting on, or what it does. */
  function submitLabel(): string {
    if (awaitingCheck()) return AUTH_MODAL.checking
    if (busy()) {
      if (pane() === 'register') return AUTH_MODAL.creating
      if (confirming() && !emailOnlyPane()) return AUTH_MODAL.confirming
      return emailOnlyPane() ? RESET_PASSWORD.sending : AUTH_MODAL.signingIn
    }
    if (pane() === 'register') return AUTH_MODAL.create
    if (pane() === 'forgot') return RESET_PASSWORD.sendLink
    if (pane() === 'email-code') return AUTH_MODAL.emailCode
    if (confirming()) return AUTH_MODAL.confirm
    return RESET_PASSWORD.signIn
  }

  /** The way to another pane, as a link. */
  const link = (next: Pane, words: string, testId: string): JSX.Element => (
    <button
      type="button"
      class={styles.linkButton}
      onClick={() => switchPane(next)}
      data-testid={testId}
    >
      {words}
    </button>
  )
  const back = (): JSX.Element =>
    link('login', AUTH_MODAL.backToSignIn, 'auth-switch-login')

  function handleSubmit(e: Event): void {
    e.preventDefault()
    if (busy() || awaitingCheck()) return
    if (tokenPending()) {
      setAwaitingCheck(true)
      return
    }
    submitForm()
  }

  function submitForm(): void {
    if (busy()) return
    // Snapshot the form now, synchronously — the async closures below run
    // outside the tracked scope (and the form could change mid-request).
    const current = pane()
    const credentials = { email: email().trim(), password: password() }
    const name = displayName().trim()
    const request = ++requestGeneration

    const run = async (): Promise<void> => {
      setFailure(null)
      setBusy(true)
      const token = turnstileToken()
      try {
        if (current === 'register') {
          if (!isPasswordValid(credentials.password)) {
            setFailure({ line: () => RESET_PASSWORD.notValid })
            return
          }
          await registerWithPassword(
            credentials.email,
            credentials.password,
            name,
            token,
            {
              newsletterOptIn: wantsUpdates(),
              practiceMailOptIn: wantsPracticeMail(),
              practiceMailWords: `${AUTH_MODAL.mailMe} ${AUTH_MODAL.practiceWeek}`,
              // Adopted just below, so the confirm mail may name the twin.
              voiceprintHint: buildVoiceprintHint(),
              ...signupSource(),
            },
          )
          if (request !== requestGeneration) return
          // Creating the account IS the consent the voiceprint adoption
          // notice would ask for — the onboarding keep beat promised "keep
          // this take", so takes made signed-out on this device join the
          // brand-new account right away. Signing in to an EXISTING
          // account stays prompt-gated (spec REQ-VPR-014).
          void adoptDeviceVoiceprints()
          // With the launch gift on offer, the toast says what the confirm
          // link will bring (launch-gift-store).
          signedIn(signUpGiftMessage() ?? AUTH_MODAL.created)
        } else if (current === 'login') {
          const outcome = await loginWithPassword(
            credentials.email,
            credentials.password,
            token,
          )
          if (request !== requestGeneration) return
          if (isTwofaChallenge(outcome)) {
            // The password was right and bought nothing. Drop it from the
            // form before showing the next pane: it is no longer needed, and
            // leaving it in a live input is a needless place for it to sit.
            setPassword('')
            setCeremony(outcome.ceremony)
            switchPane('twofa')
            return
          }
          signedIn()
        } else if (current === 'twofa') {
          await verifyTwofa(ceremony(), twofaCode())
          if (request !== requestGeneration) return
          signedIn()
        } else if (current === 'email-code') {
          const issued = await requestLoginCode(credentials.email, token)
          if (request !== requestGeneration) return
          const address = credentials.email.toLowerCase()
          setCodeAskedAgain(codeAskedFor.has(address))
          codeAskedFor.add(address)
          setCodeCeremony(issued)
          setSentTo(credentials.email)
          switchPane('email-code-sent')
        } else if (current === 'email-code-sent') {
          const outcome = await verifyLoginCode(codeCeremony(), mailedCode(), {
            // Adopted below should the code create the account.
            signup: { voiceprintHint: buildVoiceprintHint() },
          })
          if (request !== requestGeneration) return
          // The inbox is proved, and an account with a second factor owes that
          // as well. A sign-up code creates the account as it is typed back,
          // but this pane asks for sign-in codes, so `isNew` is false here
          // today; the native sheet is what asks for sign-up codes.
          landSignIn(outcome)
        } else if (current === 'forgot') {
          await requestPasswordReset(credentials.email, token)
          if (request !== requestGeneration) return
          setSentTo(credentials.email)
          switchPane('forgot-sent')
        }
      } catch (err) {
        if (request !== requestGeneration) return
        setFailure({ line: () => failureLine(err) })
        setTurnstileToken('')
        resetTurnstile()
        // A rejected sign-in clears the password and re-arms the field for
        // the password manager: extensions refuse to overwrite a non-empty
        // password input (and skip one revealed as type="text"), so leaving
        // the wrong attempt in place is what made autofill look broken on
        // retry. Guarded so a retype already in progress is not wiped, and
        // login-only — a register fix-up wants the typed attempt kept.
        if (current === 'login' && password() === credentials.password) {
          setPassword('')
          setShowPassword(false)
          passwordRef?.focus({ preventScroll: true })
        }
      } finally {
        if (request === requestGeneration) setBusy(false)
      }
    }
    void run()
  }

  return (
    <Show when={authModalMode() != null}>
      <div
        class={styles.overlay}
        data-tone={props.tone ?? 'default'}
        data-testid="auth-modal-overlay"
        onClick={onBackdropClick}
      >
        <div
          ref={dialogRef}
          class={styles.dialog}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-busy={busy() ? true : undefined}
          onClick={(e) => e.stopPropagation()}
        >
          <div class={styles.head}>
            <h2 ref={titleRef} id={titleId} class={styles.title} tabindex="-1">
              {titleOf(pane(), confirming())}
            </h2>
            <button
              type="button"
              class={styles.close}
              onClick={close}
              aria-label={AUTH_MODAL.close}
              data-testid="auth-modal-close"
            >
              <X />
            </button>
          </div>

          <Switch>
            {/* Sign in from the phone — the TV's default way in */}
            <Match when={pane() === 'phone'}>
              <PhoneSignIn
                onLinked={() => {
                  // Signing in to an EXISTING account, so voiceprint
                  // adoption stays prompt-gated (see the register path).
                  signedIn()
                }}
              />
              <p class={styles.switchRow}>
                {link('login', AUTH_MODAL.useEmail, 'auth-switch-email')}
              </p>
            </Match>

            {/* Reset link sent — neutral confirmation, no account leak */}
            <Match when={pane() === 'forgot-sent'}>
              <div class={styles.sentState} data-testid="auth-forgot-sent">
                <span class={styles.sentIcon} aria-hidden="true">
                  <CheckCircle />
                </span>
                <p class={styles.sub}>
                  {withSlots(RESET_PASSWORD.sentText(slots('email')), {
                    email: () => <strong>{sentTo()}</strong>,
                  })}
                </p>
                <button
                  type="button"
                  class={styles.submit}
                  onClick={() => switchPane('login')}
                >
                  {AUTH_MODAL.backToSignIn}
                </button>
              </div>
            </Match>

            {/* The six digits from the email. Answers the same for an
                address with an account and one without — the pane cannot say
                which, because the endpoint behind it deliberately does not. */}
            <Match when={pane() === 'email-code-sent'}>
              <p class={styles.sub}>
                {withSlots(AUTH_MODAL.codeSent(slots('email')), {
                  email: () => <strong>{sentTo()}</strong>,
                })}
              </p>
              <form
                class={styles.form}
                onSubmit={handleSubmit}
                data-testid="auth-email-code-form"
              >
                <Show when={error() !== ''}>
                  <p
                    class={styles.errorNote}
                    data-testid="auth-error"
                    role="alert"
                  >
                    {error()}
                  </p>
                </Show>
                <label class={styles.field} data-filled={filled(mailedCode())}>
                  <input
                    class={styles.input}
                    type="text"
                    value={mailedCode()}
                    {...readsValueInto(setMailedCode)}
                    autocomplete="one-time-code"
                    inputmode="numeric"
                    autofocus
                    required
                    disabled={busy()}
                    data-testid="auth-email-code-input"
                    placeholder="123456"
                  />
                  <span class={styles.floatLabel}>{AUTH_MODAL.code}</span>
                </label>
                <button
                  type="submit"
                  class={styles.submit}
                  disabled={busy() || mailedCode().trim() === ''}
                  data-testid="auth-email-code-submit"
                >
                  {busy() ? AUTH_MODAL.checking : RESET_PASSWORD.signIn}
                </button>
              </form>
              <Show when={codeAskedAgain()}>
                <p class={styles.codeHint}>{AUTH_MODAL.stillNothing}</p>
              </Show>
              <p class={styles.switchRow}>
                {link('login', AUTH_MODAL.backToSignIn, 'auth-email-code-back')}
              </p>
            </Match>

            {/* Second factor. Reached from a password sign-in, from a
                mailed code, and from the Google redirect — the pane does not
                care which, because the ceremony token carries that. */}
            <Match when={pane() === 'twofa'}>
              <p class={styles.sub}>{AUTH_MODAL.twofaLead}</p>
              <form
                class={styles.form}
                onSubmit={handleSubmit}
                data-testid="auth-twofa-form"
              >
                <Show when={error() !== ''}>
                  <p
                    class={styles.errorNote}
                    data-testid="auth-error"
                    role="alert"
                  >
                    {error()}
                  </p>
                </Show>
                <label class={styles.field} data-filled={filled(twofaCode())}>
                  <input
                    class={styles.input}
                    type="text"
                    value={twofaCode()}
                    {...readsValueInto(setTwofaCode)}
                    // One-time-code autofill so iOS and Android offer the
                    // code from the notification rather than making somebody
                    // switch apps and retype it.
                    autocomplete="one-time-code"
                    inputmode="text"
                    autofocus
                    required
                    disabled={busy()}
                    data-testid="auth-twofa-code"
                    placeholder="123456"
                  />
                  <span class={styles.floatLabel}>{AUTH_MODAL.code}</span>
                </label>
                <button
                  type="submit"
                  class={styles.submit}
                  disabled={busy() || twofaCode().trim() === ''}
                  data-testid="auth-twofa-submit"
                >
                  {busy() ? AUTH_MODAL.checking : RESET_PASSWORD.signIn}
                </button>
              </form>
              <p class={styles.switchRow}>
                {link('login', AUTH_MODAL.startOver, 'auth-twofa-back')}
              </p>
            </Match>

            {/* Login / register / forgot form */}
            <Match when={true}>
              <p class={styles.sub}>{formLead()}</p>

              <Show when={!emailOnlyPane() && !confirming()}>
                {/* Apple first on iOS: guideline 4.8 wants the privacy-
                    preserving option offered at least as prominently as the
                    third-party one it sits beside. Native builds only: the
                    web has no Apple sign-in, and openAuthModal hands the iOS
                    app to the shell's own sheet. */}
                <Show when={appleSignInOffered()}>
                  <button
                    type="button"
                    class={`${styles.providerButton} ${styles.appleButton}`}
                    onClick={() => void onNativeSignIn('apple')}
                    disabled={busy()}
                    data-testid="auth-apple-native"
                  >
                    <AppleMark />
                    Continue with Apple
                  </button>
                </Show>
                {/* Two ways in, one row: Google wide and the phone beside it.
                    Google keeps its whole label, because its branding rules
                    forbid a button that says only "Google". A passkey has no
                    row: the email field offers it through autofill, and the
                    link row under the password offers it by name. */}
                <div class={styles.providerRow}>
                  <Show when={nativeGoogleSignInOffered()}>
                    <button
                      type="button"
                      class={styles.providerButton}
                      onClick={() => void onNativeSignIn('google')}
                      disabled={busy()}
                      data-testid="auth-google-native"
                    >
                      <GoogleMark />
                      {AUTH_MODAL.google}
                    </button>
                  </Show>
                  <Show when={webGoogleSignInOffered()}>
                    <Show
                      when={googleSignInUnavailableReason === null}
                      fallback={
                        <p
                          class={styles.providerNote}
                          data-testid="auth-google-unavailable"
                        >
                          {googleSignInUnavailableReason}
                        </p>
                      }
                    >
                      <button
                        type="button"
                        class={styles.providerButton}
                        onClick={() => void onGoogleSignIn()}
                        data-testid="auth-google"
                        disabled={googleSignInPending()}
                      >
                        <GoogleMark />
                        {googleSignInPending()
                          ? AUTH_MODAL.openingGoogle
                          : AUTH_MODAL.google}
                      </button>
                    </Show>
                  </Show>
                  <Show when={pane() === 'login'}>
                    <button
                      type="button"
                      class={`${styles.providerButton} ${styles.phoneButton}`}
                      onClick={() => switchPane('phone')}
                      aria-label={AUTH_MODAL.phoneName}
                      title={AUTH_MODAL.phoneName}
                      data-testid="auth-phone"
                    >
                      <Smartphone />
                      {AUTH_MODAL.phone}
                    </button>
                  </Show>
                </div>
                {/* Google and Apple create an account on first use, so the
                    sign-in pane says what continuing means. The register pane
                    has its own line under Create account. */}
                <Show when={pane() === 'login' && socialSignInShown()}>
                  <SignUpLegalLine variant="continue" class={styles.legal} />
                </Show>
                <div class={styles.divider} role="presentation">
                  <span>{AUTH_MODAL.orEmail}</span>
                </div>
              </Show>

              {/* Every field is one row: its label sits inside the box and
                  floats to the top edge once the field has focus or a value
                  (AuthModal.module.css, `data-filled`). The label element
                  still names the field; the words follow the input only so
                  the stylesheet can float them. */}
              <form class={styles.form} onSubmit={handleSubmit}>
                <Show when={pane() === 'register'}>
                  <label
                    class={styles.field}
                    data-filled={filled(displayName())}
                  >
                    <input
                      class={styles.input}
                      type="text"
                      placeholder={AUTH_MODAL.nameHint}
                      autocomplete="nickname"
                      maxLength={40}
                      value={displayName()}
                      {...readsValueInto(setDisplayName)}
                      data-testid="auth-display-name"
                    />
                    <span class={styles.floatLabel}>
                      {withSlots(AUTH_MODAL.displayName(slots('optional')), {
                        optional: () => (
                          <span class={styles.fieldOptional}>
                            {AUTH_MODAL.optional}
                          </span>
                        ),
                      })}
                    </span>
                  </label>
                </Show>

                <label class={styles.field} data-filled={filled(email())}>
                  <input
                    class={styles.input}
                    type="email"
                    name="email"
                    placeholder={RESET_PASSWORD.emailHint}
                    // The `webauthn` token is what lets the browser put a
                    // passkey in this field's autofill dropdown, alongside
                    // saved addresses. Without it the conditional request
                    // above has nowhere to surface.
                    autocomplete="username webauthn"
                    required
                    readOnly={confirming()}
                    value={email()}
                    {...readsValueInto(setEmail)}
                    aria-invalid={error() !== '' ? 'true' : undefined}
                    aria-describedby={error() !== '' ? 'auth-error' : undefined}
                    data-testid="auth-email"
                  />
                  <span class={styles.floatLabel}>{RESET_PASSWORD.email}</span>
                </label>

                <Show when={!emailOnlyPane()}>
                  {/* The reveal button sits beside the label, not inside it:
                      inside, "Show password" became part of the field's
                      name. */}
                  <div class={styles.passwordField}>
                    <label
                      class={styles.field}
                      data-filled={filled(password())}
                    >
                      <input
                        ref={passwordRef}
                        class={styles.input}
                        type={showPassword() ? 'text' : 'password'}
                        name="password"
                        placeholder={
                          pane() === 'register'
                            ? RESET_PASSWORD.passwordHint
                            : ' '
                        }
                        autocomplete={
                          pane() === 'register'
                            ? 'new-password'
                            : 'current-password'
                        }
                        required
                        value={password()}
                        {...readsValueInto(setPassword)}
                        aria-invalid={
                          pwdInvalid() || error() !== '' ? 'true' : undefined
                        }
                        aria-describedby={
                          error() !== '' ? 'auth-error' : undefined
                        }
                        data-testid="auth-password"
                      />
                      <span class={styles.floatLabel}>
                        {AUTH_MODAL.password}
                      </span>
                    </label>
                    <button
                      class={styles.revealButton}
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={reveal()}
                      aria-pressed={showPassword()}
                      title={reveal()}
                      data-testid="auth-password-toggle"
                    >
                      <Show when={showPassword()} fallback={<Eye />}>
                        <EyeOff />
                      </Show>
                    </button>
                  </div>
                </Show>

                <Show when={pane() === 'login'}>
                  <div class={styles.forgotRow}>
                    {/* For a confirm link the code is a button of its own,
                        under the one that takes the password. */}
                    <Show when={!confirming()}>
                      {link(
                        'email-code',
                        AUTH_MODAL.emailCode,
                        'auth-email-code-link',
                      )}
                    </Show>
                    <Show when={passkeyReady() && !confirming()}>
                      <button
                        type="button"
                        class={styles.linkButton}
                        onClick={() => void onPasskeySignIn()}
                        disabled={busy()}
                        data-testid="auth-passkey"
                      >
                        {AUTH_MODAL.passkey}
                      </button>
                    </Show>
                    {link('forgot', AUTH_MODAL.forgot, 'auth-forgot-link')}
                  </div>
                </Show>

                <Show when={pane() === 'register'}>
                  <PasswordRequirements
                    password={password()}
                    showInvalid={password() !== ''}
                  />
                  {/* Asked here rather than after the account exists, so the
                      answers arrive with the account and there is no second
                      request to fail on its own. Two boxes on one row, both
                      unticked, and apart from the Terms line: a yes to one is
                      no yes to the other, and mail is never a condition of
                      the account. "Product updates" is the scope Settings and
                      every newsletter footer state, so the three agree. */}
                  <div
                    class={styles.consentRow}
                    role="group"
                    aria-labelledby="register-mail-me"
                    data-testid="register-mail-row"
                  >
                    <span class={styles.mailPrefix} id="register-mail-me">
                      {AUTH_MODAL.mailMe}
                    </span>
                    <MercuryCheckbox
                      checked={wantsPracticeMail()}
                      onChange={setWantsPracticeMail}
                      testId="register-practice-mail-optin"
                    >
                      {AUTH_MODAL.practiceWeek}
                    </MercuryCheckbox>
                    <MercuryCheckbox
                      checked={wantsUpdates()}
                      onChange={setWantsUpdates}
                      testId="register-newsletter-optin"
                    >
                      {AUTH_MODAL.updates}
                    </MercuryCheckbox>
                  </div>
                </Show>

                <Show when={error() !== ''}>
                  <p
                    class={styles.errorNote}
                    id="auth-error"
                    role="alert"
                    data-testid="auth-error"
                  >
                    {error()}
                  </p>
                </Show>

                {/* One block, so a check that is not drawn leaves no gap
                    behind: Cloudflare draws it only when it needs a click.
                    It still runs as the dialog opens, and a tap that comes
                    before its token is held until the token arrives. */}
                <div class={styles.submitBlock}>
                  <Turnstile
                    onToken={handleToken}
                    appearance="interaction-only"
                    size="flexible"
                  />
                  <button
                    class={styles.submit}
                    type="submit"
                    // Not disabled while the check runs: a disabled button
                    // swallowed the tap. It takes the tap and says so.
                    disabled={busy()}
                    aria-busy={awaitingCheck() ? true : undefined}
                    data-testid="auth-submit"
                  >
                    {submitLabel()}
                  </button>
                </div>
                <Show when={confirming() && pane() === 'login'}>
                  <button
                    type="button"
                    class={styles.providerButton}
                    onClick={() => switchPane('email-code')}
                    disabled={busy()}
                    data-testid="auth-confirm-by-code"
                  >
                    {AUTH_MODAL.emailCode}
                  </button>
                </Show>
                <Show when={pane() === 'register'}>
                  <SignUpLegalLine class={styles.legal} />
                </Show>
              </form>

              <p class={styles.switchRow}>
                <Switch>
                  {/* Nothing else to offer: the address is the link's. */}
                  <Match
                    when={
                      confirming() &&
                      (pane() === 'login' ||
                        authModalConfirming()?.password === false)
                    }
                  >
                    {null}
                  </Match>
                  <Match when={pane() === 'login'}>
                    {withSlots(AUTH_MODAL.newHere(slots('create')), {
                      create: () =>
                        link(
                          'register',
                          AUTH_MODAL.createOne,
                          'auth-switch-register',
                        ),
                    })}
                  </Match>
                  <Match when={pane() === 'register'}>
                    {withSlots(AUTH_MODAL.haveOne(slots('signIn')), {
                      signIn: () =>
                        link(
                          'login',
                          RESET_PASSWORD.signIn,
                          'auth-switch-login',
                        ),
                    })}
                  </Match>
                  <Match when={pane() === 'forgot'}>
                    {withSlots(AUTH_MODAL.remembered(slots('back')), { back })}
                  </Match>
                  <Match when={pane() === 'email-code'}>
                    {withSlots(AUTH_MODAL.ratherPassword(slots('back')), {
                      back,
                    })}
                  </Match>
                </Switch>
              </p>
            </Match>
          </Switch>
        </div>
      </div>
    </Show>
  )
}
