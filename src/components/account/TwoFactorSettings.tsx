// ============================================================
// TwoFactorSettings — turning a second factor on, and off again
// ============================================================
//
// Four states in one card, because the alternative is four places a person
// has to find: off, enrolling, holding fresh recovery codes, and on. The
// card never navigates; it swaps its own body, so the back button and the
// settings scroll position both keep meaning something.
//
// The recovery-code sheet is the one screen here that cannot be revisited.
// The server keeps only hashes, so codes exist in readable form for exactly
// as long as this component holds them — which is why leaving that state is
// a deliberate button and not a side effect of anything else.
//
// Renders nothing at all when the environment has no TOTP_KEK. A control
// that answers 503 is worse than no control: it reads as a broken account
// rather than a feature this deployment does not carry.

import type { Component, JSX } from 'solid-js'
import { createSignal, For, Match, onMount, Show, Switch } from 'solid-js'
import { AlertTriangle, CheckCircle, Copy, Download, Lock, } from '@/components/icons'
import { QrCode } from '@/components/QrCode'
import type { TwofaProof, TwofaSetup } from '@/db/services/auth-mfa-service'
import { disableTwofa, enableTwofa, fetchTwofaStatus, startTwofaSetup, TwofaReauthRequired, } from '@/db/services/auth-mfa-service'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import { failureLine } from '@/lib/no-answer-copy'
import { showNotification } from '@/stores/notifications-store'
import { CONFIRM_DIALOG } from '../confirm-dialog.messages'
import { AUTH_MODAL } from './auth-modal.messages'
import { TWO_FACTOR } from './two-factor.messages'
import styles from './TwoFactorSettings.module.css'

type Stage = 'loading' | 'absent' | 'off' | 'enrolling' | 'codes' | 'on'

/** What did not go through, kept as it was thrown. */
interface Failure {
  /** The way in to the setup, or a code that was sent. */
  readonly what: 'setup' | 'code'
  readonly error: unknown
}

/** Its line, in the language of the moment. */
function lineOf({ what, error }: Failure): string {
  if (what === 'code') return failureLine(error, ACCOUNT_ERRORS.codeNotMatched)
  if (error instanceof TwofaReauthRequired) {
    return failureLine(
      error,
      error.accepts.length === 0 ? TWO_FACTOR.signInAgain : TWO_FACTOR.confirm,
    )
  }
  return failureLine(error, TWO_FACTOR.notStarted)
}

/** Break the base32 into groups, the way authenticator apps print it. */
function grouped(secret: string): string {
  return (secret.match(/.{1,4}/g) ?? []).join(' ')
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Insecure origins and locked-down browsers both land here. The secret
    // is on screen either way, so this is a downgrade, not a failure.
    return false
  }
}

export const TwoFactorSettings: Component = () => {
  const [stage, setStage] = createSignal<Stage>('loading')
  const [codesLeft, setCodesLeft] = createSignal(0)
  const [setup, setSetup] = createSignal<TwofaSetup | null>(null)
  const [recoveryCodes, setRecoveryCodes] = createSignal<string[]>([])
  const [code, setCode] = createSignal('')
  const [disarming, setDisarming] = createSignal(false)
  const [busy, setBusy] = createSignal(false)
  const [failure, setFailure] = createSignal<Failure | null>(null)
  const error = (): string => {
    const failed = failure()
    return failed === null ? '' : lineOf(failed)
  }
  const [copied, setCopied] = createSignal('')
  const [needsProof, setNeedsProof] = createSignal<TwofaProof[] | null>(null)
  const [proof, setProof] = createSignal('')

  async function load(): Promise<void> {
    try {
      const status = await fetchTwofaStatus()
      if (!status.available) {
        setStage('absent')
        return
      }
      setCodesLeft(status.recoveryCodesLeft)
      setStage(status.enabled ? 'on' : 'off')
    } catch {
      // A status read that fails must not claim 2FA is off — someone who
      // believes that goes looking for a setting they already turned on.
      setStage('absent')
    }
  }

  onMount(() => {
    void load()
  })

  function flashCopied(what: string): void {
    setCopied(what)
    setTimeout(() => setCopied(''), 2000)
  }

  async function beginSetup(): Promise<void> {
    setBusy(true)
    setFailure(null)
    try {
      const trimmedProof = proof().trim()
      setSetup(
        trimmedProof === ''
          ? await startTwofaSetup()
          : await startTwofaSetup(trimmedProof),
      )
      setNeedsProof(null)
      setProof('')
      setCode('')
      setStage('enrolling')
    } catch (err) {
      if (err instanceof TwofaReauthRequired) setNeedsProof(err.accepts)
      setFailure({ what: 'setup', error: err })
    } finally {
      setBusy(false)
    }
  }

  async function turnOn(): Promise<void> {
    setBusy(true)
    setFailure(null)
    try {
      const trimmedCode = code().trim()
      const enrollCeremony = setup()?.ceremony ?? ''
      setRecoveryCodes(
        enrollCeremony === ''
          ? await enableTwofa(trimmedCode)
          : await enableTwofa(trimmedCode, enrollCeremony),
      )
      setCode('')
      setStage('codes')
    } catch (err) {
      setFailure({ what: 'code', error: err })
    } finally {
      setBusy(false)
    }
  }

  async function turnOff(): Promise<void> {
    setBusy(true)
    setFailure(null)
    try {
      await disableTwofa(code().trim())
      setCode('')
      setDisarming(false)
      showNotification(TWO_FACTOR.isOff, 'success')
      await load()
    } catch (err) {
      setFailure({ what: 'code', error: err })
    } finally {
      setBusy(false)
    }
  }

  function downloadCodes(): void {
    const body = [
      TWO_FACTOR.fileTitle,
      '',
      TWO_FACTOR.fileOnce,
      TWO_FACTOR.fileKeep,
      '',
      ...recoveryCodes(),
      '',
    ].join('\n')
    const url = URL.createObjectURL(new Blob([body], { type: 'text/plain' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'mercury-pitch-recovery-codes.txt'
    link.click()
    URL.revokeObjectURL(url)
  }

  async function finishCodes(): Promise<void> {
    setRecoveryCodes([])
    await load()
  }

  const codeField = (testid: string, submit: () => void): JSX.Element => (
    <input
      class={styles.codeInput}
      data-testid={testid}
      type="text"
      inputmode="numeric"
      autocomplete="one-time-code"
      placeholder="123456"
      value={code()}
      disabled={busy()}
      onInput={(e) => setCode(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          submit()
        }
      }}
    />
  )

  return (
    <Show when={stage() !== 'loading' && stage() !== 'absent'}>
      <div class={styles.block} data-testid="twofa-settings">
        <div class={styles.headerRow}>
          <span class={styles.label}>{TWO_FACTOR.title}</span>
          <Show when={stage() === 'on'}>
            <span class={styles.onPill} data-testid="twofa-on-pill">
              <CheckCircle />
              {TWO_FACTOR.on}
            </span>
          </Show>
        </div>

        <Show when={error() !== ''}>
          <p class={styles.error} data-testid="twofa-error">
            {error()}
          </p>
        </Show>

        <Switch>
          {/* ── Off ─────────────────────────────────────────── */}
          <Match when={stage() === 'off'}>
            <p class={styles.hint}>{TWO_FACTOR.what}</p>
            <Show when={needsProof()?.includes('password') === true}>
              <input
                class={`${styles.codeInput} ${styles.passwordInput}`}
                data-testid="twofa-proof"
                type="password"
                autocomplete="current-password"
                placeholder={TWO_FACTOR.password}
                aria-label={TWO_FACTOR.password}
                value={proof()}
                disabled={busy()}
                onInput={(e) => setProof(e.currentTarget.value)}
              />
            </Show>
            <Show when={needsProof()?.length === 0}>
              <p class={styles.subHint} data-testid="twofa-reauth-only">
                {TWO_FACTOR.signOutAndIn}
              </p>
            </Show>
            <button
              type="button"
              class={styles.primary}
              data-testid="twofa-setup-start"
              disabled={
                busy() ||
                needsProof()?.length === 0 ||
                (needsProof()?.includes('password') === true &&
                  proof().trim() === '')
              }
              onClick={() => void beginSetup()}
            >
              <Lock />
              {busy() ? TWO_FACTOR.starting : TWO_FACTOR.setUp}
            </button>
          </Match>

          {/* ── Enrolling ───────────────────────────────────── */}
          <Match when={stage() === 'enrolling' && setup() != null}>
            <p class={styles.hint}>{TWO_FACTOR.scan}</p>
            <div class={styles.qrWrap}>
              <QrCode
                value={setup()?.otpauthUri ?? ''}
                size={168}
                label={TWO_FACTOR.square}
              />
            </div>
            <div class={styles.secretRow}>
              <code class={styles.secret} data-testid="twofa-secret">
                {grouped(setup()?.secret ?? '')}
              </code>
              <button
                type="button"
                class={styles.ghost}
                data-testid="twofa-copy-secret"
                onClick={() => {
                  void copyToClipboard(setup()?.secret ?? '').then((ok) => {
                    if (ok) flashCopied('secret')
                  })
                }}
              >
                <Copy />
                {copied() === 'secret' ? TWO_FACTOR.copied : TWO_FACTOR.copy}
              </button>
            </div>
            <p class={styles.subHint}>{TWO_FACTOR.noCamera}</p>
            <div class={styles.actionRow}>
              {codeField('twofa-code', () => void turnOn())}
              <button
                type="button"
                class={styles.primary}
                data-testid="twofa-enable"
                disabled={busy() || code().trim().length < 6}
                onClick={() => void turnOn()}
              >
                {busy() ? AUTH_MODAL.checking : TWO_FACTOR.turnOn}
              </button>
              <button
                type="button"
                class={styles.ghost}
                data-testid="twofa-cancel-setup"
                disabled={busy()}
                onClick={() => {
                  setSetup(null)
                  setCode('')
                  setFailure(null)
                  setStage('off')
                }}
              >
                {CONFIRM_DIALOG.cancel}
              </button>
            </div>
          </Match>

          {/* ── The recovery codes, shown once ──────────────── */}
          <Match when={stage() === 'codes'}>
            <p class={styles.warnLine}>
              <AlertTriangle />
              {/* In English, as the last line under the codes: no message may
                  hold a dash (lib/i18n/catalog-rules.ts). */}
              Save these now — this is the only time they are shown.
            </p>
            <ul class={styles.codeSheet} data-testid="twofa-recovery-codes">
              <For each={recoveryCodes()}>
                {(one) => <li class={styles.recoveryCode}>{one}</li>}
              </For>
            </ul>
            <div class={styles.actionRow}>
              <button
                type="button"
                class={styles.ghost}
                data-testid="twofa-copy-codes"
                onClick={() => {
                  void copyToClipboard(recoveryCodes().join('\n')).then(
                    (ok) => {
                      if (ok) flashCopied('codes')
                    },
                  )
                }}
              >
                <Copy />
                {copied() === 'codes' ? TWO_FACTOR.copied : TWO_FACTOR.copy}
              </button>
              <button
                type="button"
                class={styles.ghost}
                data-testid="twofa-download-codes"
                onClick={downloadCodes}
              >
                <Download />
                {TWO_FACTOR.download}
              </button>
              <button
                type="button"
                class={styles.primary}
                data-testid="twofa-codes-done"
                onClick={() => void finishCodes()}
              >
                {TWO_FACTOR.saved}
              </button>
            </div>
            <p class={styles.subHint}>
              {TWO_FACTOR.eachOnce} Your other devices have been signed out —
              they got in on a password alone.
            </p>
          </Match>

          {/* ── On ──────────────────────────────────────────── */}
          <Match when={stage() === 'on'}>
            <p class={styles.hint}>
              {TWO_FACTOR.asks}{' '}
              <span
                class={codesLeft() <= 2 ? styles.codesLow : undefined}
                data-testid="twofa-codes-left"
              >
                {TWO_FACTOR.left(codesLeft())}
              </span>
            </p>
            <Show
              when={disarming()}
              fallback={
                <button
                  type="button"
                  class={styles.danger}
                  data-testid="twofa-disable-start"
                  onClick={() => {
                    setFailure(null)
                    setCode('')
                    setDisarming(true)
                  }}
                >
                  {TWO_FACTOR.turnOff}
                </button>
              }
            >
              <p class={styles.subHint}>{TWO_FACTOR.enterCode}</p>
              <div class={styles.actionRow}>
                {codeField('twofa-disable-code', () => void turnOff())}
                <button
                  type="button"
                  class={styles.danger}
                  data-testid="twofa-disable-confirm"
                  disabled={busy() || code().trim() === ''}
                  onClick={() => void turnOff()}
                >
                  {busy() ? AUTH_MODAL.checking : TWO_FACTOR.turnOff}
                </button>
                <button
                  type="button"
                  class={styles.ghost}
                  data-testid="twofa-disable-cancel"
                  disabled={busy()}
                  onClick={() => {
                    setDisarming(false)
                    setCode('')
                    setFailure(null)
                  }}
                >
                  {CONFIRM_DIALOG.cancel}
                </button>
              </div>
            </Show>
          </Match>
        </Switch>
      </div>
    </Show>
  )
}
