// ============================================================
// SignInSheet — the phone's one way in
// ============================================================
//
// One sheet, three ways in: Continue with Apple (iOS only, first, for App
// Store guideline 4.8), Continue with Google, and Email me a code. A password
// still works for accounts that have one, behind a quiet link. What the web
// dialog leads with stays off the phone: the password form as the first thing
// seen, the television's "Sign in with your phone" row (audit D2), the
// passkey button. The CAPTCHA is still there for the two ways the worker
// demands it (a code, a password), drawn only when Cloudflare needs a tap.
//
// The panes and what they do live in sign-in-flow.ts; this file draws them.
// Every in-app "Sign in" opens it (sign-in-state.ts), over whatever is on
// screen, and closing it leaves that screen exactly as it was.

import type { JSX } from 'solid-js'
import { createEffect, Match, on, onCleanup, onMount, Show, Switch, } from 'solid-js'
import './settings.css'
import { AppleMark } from '@/components/account/AppleMark'
import { GoogleMark } from '@/components/account/GoogleMark'
import { Sheet } from '@/components/mobile/Sheet'
import Turnstile from '@/components/shared/Turnstile'
import type { AuthResponse } from '@/db/services/auth-service'
import { buildVoiceprintHint } from '@/db/services/voiceprint-service'
import { appleSignInOffered, nativeGoogleSignInOffered, } from '@/features/account/sign-in-methods'
import { deviceNoun } from '@/lib/device-noun'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { PRIVACY_URL, TERMS_URL } from '@/lib/legal-links'
import { BackIcon, CloseIcon, MailIcon, WarnIcon } from '../icons'
import { CodeBoxes } from './CodeBoxes'
import { SIGN_IN } from './sign-in.messages'
import type { SignInFlow, SignInPane } from './sign-in-flow'
import { createSignInFlow } from './sign-in-flow'
import { afterSignIn } from './sign-in-landing'
import { closeSignIn, leaveSignIn, registerSignInPaneBack, signInOpen, takeSignInStartPane, } from './sign-in-state'

/** The title over each pane, read as it is shown. */
const TITLES: Record<SignInPane, () => string> = {
  methods: () => SIGN_IN.titleMethods,
  email: () => SIGN_IN.titleEmail,
  code: () => SIGN_IN.titleCode,
  password: () => SIGN_IN.titlePassword,
  twofa: () => SIGN_IN.titleTwofa,
}

/** The panes that talk to a worker route behind the CAPTCHA. */
const CAPTCHA_PANES: readonly SignInPane[] = ['email', 'code', 'password']

export interface SignInSheetProps {
  /** A session landed; after the sheet has closed and the account refreshed. */
  onSignedIn?: (auth: AuthResponse) => void
}

/** The failure under the pane, when there is one. Keep shows it too. */
export function FailureLine(props: { flow: SignInFlow }): JSX.Element {
  return (
    <Show when={props.flow.failure()} keyed>
      {(failure) =>
        failure.kind === 'network' ? (
          <div
            class="mp-set-note mp-set-note--warn"
            role="status"
            data-testid="signin-offline"
          >
            <WarnIcon size={20} />
            <p>
              <strong>{SIGN_IN.offlineTitle}</strong>{' '}
              {SIGN_IN.offlineBody(deviceNoun())}
            </p>
          </div>
        ) : (
          <p class="mp-signin__error" role="alert" data-testid="signin-error">
            {failure.text}
          </p>
        )
      }
    </Show>
  )
}

/**
 * "By continuing you accept the Terms and the Privacy policy.", each name a
 * link. Keep's small print says it too. A `lead`, a sentence of the
 * caller's own, goes first in the same run of text: in a text node of its
 * own, it would let the browser set the glyphs after it a fraction of a
 * pixel apart from where one run sets them.
 */
export function AcceptTerms(props: { lead?: string }): JSX.Element {
  const line = (): string => {
    const accept = SIGN_IN.accept(slots('terms', 'privacy'))
    return props.lead === undefined ? accept : `${props.lead} ${accept}`
  }
  return (
    <>
      {withSlots(line(), {
        terms: () => (
          <a href={TERMS_URL} target="_blank" rel="noopener noreferrer">
            {SIGN_IN.terms}
          </a>
        ),
        privacy: () => (
          <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer">
            {SIGN_IN.privacy}
          </a>
        ),
      })}
    </>
  )
}

function MethodsPane(props: { flow: SignInFlow }): JSX.Element {
  const offered = (provider: 'apple' | 'google'): boolean =>
    !props.flow.unavailable().includes(provider) &&
    (provider === 'apple' ? appleSignInOffered() : nativeGoogleSignInOffered())
  return (
    <>
      <p class="mp-signin__lead">{SIGN_IN.everywhere(deviceNoun())}</p>
      <FailureLine flow={props.flow} />
      <div class="mp-signin__ways">
        <Show when={offered('apple')}>
          <button
            type="button"
            class="mp-provider mp-provider--apple"
            disabled={props.flow.busy()}
            onClick={() => void props.flow.continueWith('apple')}
            data-testid="signin-apple"
          >
            <AppleMark />
            {SIGN_IN.apple}
          </button>
        </Show>
        <Show when={offered('google')}>
          <button
            type="button"
            class="mp-provider mp-provider--google"
            disabled={props.flow.busy()}
            onClick={() => void props.flow.continueWith('google')}
            data-testid="signin-google"
          >
            <GoogleMark />
            {SIGN_IN.google}
          </button>
        </Show>
        <button
          type="button"
          class="mp-provider"
          disabled={props.flow.busy()}
          onClick={() => props.flow.go('email')}
          data-testid="signin-email"
        >
          <MailIcon size={18} />
          {SIGN_IN.emailCode}
        </button>
      </div>
      <button
        type="button"
        class="mp-signin__link"
        onClick={() => props.flow.go('password')}
        data-testid="signin-use-password"
      >
        {SIGN_IN.usePassword}
      </button>
      <p class="mp-signin__fine">
        <AcceptTerms lead={SIGN_IN.newHere} />
      </p>
    </>
  )
}

function EmailPane(props: { flow: SignInFlow }): JSX.Element {
  return (
    <form
      class="mp-signin__form"
      onSubmit={(e) => {
        e.preventDefault()
        if (props.flow.canSendCode()) void props.flow.sendCode()
      }}
    >
      <label class="mp-field">
        <span class="mp-field__label">{SIGN_IN.emailLabel}</span>
        <input
          class="mp-field__input"
          type="email"
          autocomplete="email"
          inputmode="email"
          value={props.flow.email()}
          onInput={(e) => props.flow.setEmail(e.currentTarget.value)}
          disabled={props.flow.busy()}
          data-testid="signin-email-input"
        />
      </label>
      <p class="mp-signin__caption">{SIGN_IN.emailCaption}</p>
      <FailureLine flow={props.flow} />
      <button
        type="submit"
        class="mp-set-button"
        disabled={!props.flow.canSendCode()}
        data-testid="signin-send-code"
      >
        {props.flow.busy() ? SIGN_IN.sending : SIGN_IN.sendCode}
      </button>
    </form>
  )
}

function CodePane(props: { flow: SignInFlow }): JSX.Element {
  return (
    <>
      <p class="mp-signin__lead">
        {withSlots(SIGN_IN.codeSent(slots('email')), {
          email: () => <strong>{props.flow.sentTo()}</strong>,
        })}
      </p>
      <form
        class="mp-signin__form"
        onSubmit={(e) => {
          e.preventDefault()
          if (props.flow.canSubmitCode()) void props.flow.submitCode()
        }}
      >
        <CodeBoxes
          value={props.flow.mailedCode()}
          onInput={props.flow.setMailedCode}
          label={SIGN_IN.codeLabel}
          disabled={props.flow.busy()}
          testId="signin-code-input"
        />
        <FailureLine flow={props.flow} />
        <button
          type="submit"
          class="mp-set-button"
          disabled={!props.flow.canSubmitCode()}
          data-testid="signin-code-submit"
        >
          {props.flow.busy() ? SIGN_IN.checking : SIGN_IN.signIn}
        </button>
      </form>
      {/* What else to try waits for a second ask: the first code may just
          be slow, and one that never comes looks the same from here. Both
          lines are one status, so a screen reader reads the advice too. */}
      <Show when={props.flow.resent()}>
        <div class="mp-signin__notes" role="status">
          <p class="mp-signin__caption">{SIGN_IN.codeResent}</p>
          <p class="mp-signin__caption">{SIGN_IN.codeStillNothing}</p>
        </div>
      </Show>
      <button
        type="button"
        class="mp-signin__link"
        disabled={!props.flow.canResendCode()}
        onClick={() => void props.flow.resendCode()}
        data-testid="signin-resend"
      >
        {SIGN_IN.sendAnother}
      </button>
    </>
  )
}

function PasswordPane(props: { flow: SignInFlow }): JSX.Element {
  return (
    <>
      <form
        class="mp-signin__form"
        onSubmit={(e) => {
          e.preventDefault()
          if (props.flow.canSubmitPassword()) void props.flow.submitPassword()
        }}
      >
        <label class="mp-field">
          <span class="mp-field__label">{SIGN_IN.emailLabel}</span>
          <input
            class="mp-field__input"
            type="email"
            autocomplete="username"
            inputmode="email"
            value={props.flow.email()}
            onInput={(e) => props.flow.setEmail(e.currentTarget.value)}
            disabled={props.flow.busy()}
            data-testid="signin-password-email"
          />
        </label>
        <label class="mp-field">
          <span class="mp-field__label">{SIGN_IN.passwordLabel}</span>
          <input
            class="mp-field__input"
            type="password"
            autocomplete="current-password"
            value={props.flow.password()}
            onInput={(e) => props.flow.setPassword(e.currentTarget.value)}
            disabled={props.flow.busy()}
            data-testid="signin-password-input"
          />
        </label>
        <FailureLine flow={props.flow} />
        <button
          type="submit"
          class="mp-set-button"
          disabled={!props.flow.canSubmitPassword()}
          data-testid="signin-password-submit"
        >
          {props.flow.busy() ? SIGN_IN.signingIn : SIGN_IN.signIn}
        </button>
      </form>
      <button
        type="button"
        class="mp-signin__link"
        onClick={() => props.flow.go('email')}
        data-testid="signin-forgot"
      >
        {SIGN_IN.forgot}
      </button>
    </>
  )
}

function SecondFactorPane(props: { flow: SignInFlow }): JSX.Element {
  return (
    <>
      <p class="mp-signin__lead">{SIGN_IN.twofaLead}</p>
      <form
        class="mp-signin__form"
        onSubmit={(e) => {
          e.preventDefault()
          if (props.flow.canSubmitSecondFactor()) {
            void props.flow.submitSecondFactor()
          }
        }}
      >
        <CodeBoxes
          value={props.flow.secondFactor()}
          onInput={props.flow.setSecondFactor}
          label={SIGN_IN.twofaLabel}
          acceptsRecoveryCode
          disabled={props.flow.busy()}
          testId="signin-twofa-input"
        />
        <FailureLine flow={props.flow} />
        <button
          type="submit"
          class="mp-set-button"
          disabled={!props.flow.canSubmitSecondFactor()}
          data-testid="signin-twofa-submit"
        >
          {props.flow.busy() ? SIGN_IN.checking : SIGN_IN.continue}
        </button>
      </form>
    </>
  )
}

export function SignInSheet(props: SignInSheetProps) {
  const flow = createSignInFlow({
    // An account made here adopts the takes this describes (below), so its
    // first mail may name the twin (spec REQ-VPR-022).
    signup: () => ({ voiceprintHint: buildVoiceprintHint() }),
    onSignedIn: (auth) => {
      closeSignIn()
      // The takes and the history: sign-in-landing.ts, shared with Keep.
      afterSignIn(auth)
      props.onSignedIn?.(auth)
    },
  })

  // Every open starts on the ways in, or on the email pane when Keep's Use
  // email asked for it; a close strands nothing in flight.
  createEffect(
    on(signInOpen, (open) => {
      if (!open) {
        flow.abandon()
        return
      }
      flow.start()
      const asked = takeSignInStartPane()
      if (asked !== null && flow.pane() === 'methods') flow.go(asked)
    }),
  )

  onMount(() => {
    onCleanup(registerSignInPaneBack(() => flow.back()))
  })

  const captcha = (): boolean => CAPTCHA_PANES.includes(flow.pane())

  return (
    <Sheet isOpen={signInOpen()} close={leaveSignIn} ariaLabel={SIGN_IN.sheet}>
      <div class="mp-signin" data-testid="signin-sheet" data-pane={flow.pane()}>
        <div class="mp-signin__head">
          <Show
            when={flow.pane() !== 'methods'}
            fallback={<span class="mp-signin__spacer" />}
          >
            <button
              type="button"
              class="mp-iconbtn"
              aria-label={SIGN_IN.back}
              onClick={() => flow.back()}
              data-testid="signin-back"
            >
              <BackIcon />
            </button>
          </Show>
          <h2 class="mp-signin__title">{TITLES[flow.pane()]()}</h2>
          <button
            type="button"
            class="mp-iconbtn"
            aria-label={SIGN_IN.close}
            onClick={leaveSignIn}
            data-testid="signin-close"
          >
            <CloseIcon />
          </button>
        </div>
        <Switch>
          <Match when={flow.pane() === 'methods'}>
            <MethodsPane flow={flow} />
          </Match>
          <Match when={flow.pane() === 'email'}>
            <EmailPane flow={flow} />
          </Match>
          <Match when={flow.pane() === 'code'}>
            <CodePane flow={flow} />
          </Match>
          <Match when={flow.pane() === 'password'}>
            <PasswordPane flow={flow} />
          </Match>
          <Match when={flow.pane() === 'twofa'}>
            <SecondFactorPane flow={flow} />
          </Match>
        </Switch>
        {/* One widget for the three panes behind the CAPTCHA, so stepping
            from the address to the code keeps it rather than starting a
            fresh challenge. */}
        <Show when={captcha()}>
          <Turnstile
            onToken={flow.setTurnstileToken}
            appearance="interaction-only"
          />
        </Show>
      </div>
    </Sheet>
  )
}
