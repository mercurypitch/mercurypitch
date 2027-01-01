// ============================================================
// PasskeySettings — the passkeys this account can sign in with
// ============================================================
//
// Renders nothing unless BOTH halves are true: the deployment has a
// relying-party id (PR previews on workers.dev never can), and this browser
// has an authenticator. A passkey button that opens a dialog saying no reads
// as the site being broken, so it is better never shown.
//
// Adding one from a stale session asks for a code first. That is not
// belt-and-braces: a passkey skips the second-factor challenge and survives a
// password reset, so it is a stronger credential than the session that would
// otherwise be creating it.

import type { Component } from 'solid-js'
import { createSignal, For, onMount, Show } from 'solid-js'
import { Key, Trash2 } from '@/components/icons'
import type { Passkey, PasskeyProof } from '@/db/services/auth-passkey-service'
import { addPasskey, fetchPasskeys, PasskeyReauthRequired, passkeysAvailable, removePasskey, } from '@/db/services/auth-passkey-service'
import { failureLine } from '@/lib/no-answer-copy'
import { describeWebAuthnError, platformAuthenticatorAvailable, } from '@/lib/webauthn'
import { showNotification } from '@/stores/notifications-store'
import { CONFIRM_DIALOG } from '../confirm-dialog.messages'
import { PASSKEYS } from './passkeys.messages'
import styles from './PasskeySettings.module.css'
import { TWO_FACTOR } from './two-factor.messages'

/** "used today", "used 3 days ago": the scale of the device list beside it. */
function when(iso: string | null): string {
  if (iso === null) return PASSKEYS.never
  const seen = Date.parse(`${iso.replace(' ', 'T')}Z`)
  if (Number.isNaN(seen)) return PASSKEYS.recently
  const days = Math.floor((Date.now() - seen) / 86_400_000)
  if (days <= 0) return PASSKEYS.today
  if (days === 1) return PASSKEYS.yesterday
  if (days < 30) return PASSKEYS.daysAgo(days)
  const months = Math.round(days / 30)
  return months === 1 ? PASSKEYS.aMonthAgo : PASSKEYS.monthsAgo(months)
}

/** What did not go through, kept as it was thrown. */
interface Failure {
  readonly what: 'load' | 'add' | 'remove'
  readonly error: unknown
}

/** Its line, in the language of the moment. */
function lineOf({ what, error }: Failure): string {
  if (what === 'load') return failureLine(error, PASSKEYS.notLoaded)
  if (error instanceof PasskeyReauthRequired) {
    return failureLine(
      error,
      error.accepts.length === 0
        ? PASSKEYS.signInAgain(what)
        : PASSKEYS.confirm(what),
    )
  }
  return what === 'add'
    ? describeWebAuthnError(error)
    : failureLine(error, PASSKEYS.notRemoved)
}

export const PasskeySettings: Component = () => {
  const [usable, setUsable] = createSignal(false)
  const [passkeys, setPasskeys] = createSignal<Passkey[]>([])
  const [busy, setBusy] = createSignal('')
  const [failure, setFailure] = createSignal<Failure | null>(null)
  const error = (): string => {
    const failed = failure()
    return failed === null ? '' : lineOf(failed)
  }
  // What the server will accept as a fresh proof, once it has asked for one.
  // Empty array = it asked and this account has nothing to give (a Google
  // identity with no second factor), which is a different screen entirely.
  const [needsProof, setNeedsProof] = createSignal<PasskeyProof[] | null>(null)
  const [proof, setProof] = createSignal('')
  const [pendingDelete, setPendingDelete] = createSignal<Passkey | null>(null)

  /** A code field, a password field, or neither. */
  const proofKind = (): PasskeyProof | null => {
    const accepts = needsProof()
    if (accepts === null || accepts.length === 0) return null
    // Code first when both are on offer: six digits is less to type than a
    // password, and the account holding one is the security-minded case.
    return accepts.includes('code') ? 'code' : 'password'
  }

  onMount(() => {
    void (async () => {
      const [serverSide, browserSide] = await Promise.all([
        passkeysAvailable(),
        platformAuthenticatorAvailable(),
      ])
      if (!serverSide || !browserSide) return
      setUsable(true)
      try {
        setPasskeys(await fetchPasskeys())
      } catch (err) {
        setFailure({ what: 'load', error: err })
      }
    })()
  })

  async function add(): Promise<void> {
    setBusy('add')
    setFailure(null)
    try {
      setPasskeys(await addPasskey(proof().trim()))
      setPendingDelete(null)
      setNeedsProof(null)
      setProof('')
      showNotification(PASSKEYS.added, 'success')
    } catch (err) {
      if (err instanceof PasskeyReauthRequired) {
        setPendingDelete(null)
        setNeedsProof(err.accepts)
      }
      setFailure({ what: 'add', error: err })
    } finally {
      setBusy('')
    }
  }

  async function remove(passkey: Passkey): Promise<void> {
    setBusy(passkey.id)
    setFailure(null)
    try {
      const trimmedProof = proof().trim()
      setPasskeys(
        trimmedProof === ''
          ? await removePasskey(passkey.id)
          : await removePasskey(passkey.id, trimmedProof),
      )
      setPendingDelete(null)
      setNeedsProof(null)
      setProof('')
      showNotification(PASSKEYS.removed({ name: passkey.name }), 'success')
    } catch (err) {
      if (err instanceof PasskeyReauthRequired) {
        setPendingDelete(passkey)
        setNeedsProof(err.accepts)
      }
      setFailure({ what: 'remove', error: err })
    } finally {
      setBusy('')
    }
  }

  function cancelPendingDelete(): void {
    setPendingDelete(null)
    setNeedsProof(null)
    setProof('')
    setFailure(null)
  }

  return (
    <Show when={usable()}>
      <div class={styles.block} data-testid="passkey-settings">
        <div class={styles.headerRow}>
          <span class={styles.label}>{PASSKEYS.title}</span>
        </div>

        <Show when={error() !== ''}>
          <p class={styles.error} data-testid="passkey-error">
            {error()}
          </p>
        </Show>

        <Show when={passkeys().length > 0}>
          <ul class={styles.list}>
            <For each={passkeys()}>
              {(passkey) => (
                <li class={styles.row}>
                  <span class={styles.rowIcon} aria-hidden="true">
                    <Key />
                  </span>
                  <span class={styles.rowText}>
                    <span class={styles.rowTitle}>{passkey.name}</span>
                    <span class={styles.rowMeta}>
                      {when(passkey.lastUsedAt)}
                      {/* Worth saying plainly: a device-bound key is gone with
                          the device, and somebody choosing their only way in
                          should know which kind they have. */}
                      {` · ${passkey.backedUp ? PASSKEYS.synced : PASSKEYS.thisDeviceOnly}`}
                    </span>
                  </span>
                  <button
                    type="button"
                    class={styles.rowAction}
                    aria-label={PASSKEYS.remove({ name: passkey.name })}
                    disabled={busy() !== ''}
                    onClick={() => void remove(passkey)}
                    data-testid={`passkey-remove-${passkey.id}`}
                  >
                    <Trash2 />
                  </button>
                </li>
              )}
            </For>
          </ul>
        </Show>

        <Show when={proofKind() !== null}>
          <input
            class={styles.proofInput}
            classList={{ [styles.passwordInput]: proofKind() === 'password' }}
            type={proofKind() === 'password' ? 'password' : 'text'}
            inputmode={proofKind() === 'password' ? 'text' : 'numeric'}
            autocomplete={
              proofKind() === 'password' ? 'current-password' : 'one-time-code'
            }
            placeholder={
              proofKind() === 'password' ? TWO_FACTOR.password : '123456'
            }
            aria-label={
              proofKind() === 'password' ? TWO_FACTOR.password : PASSKEYS.code
            }
            value={proof()}
            disabled={busy() !== ''}
            onInput={(e) => setProof(e.currentTarget.value)}
            data-testid="passkey-proof"
          />
        </Show>

        {/* Nothing to present: no password and no second factor. Signing in
            again is the one thing that does work, so say that instead of
            offering a box nobody can fill. */}
        <Show when={needsProof()?.length === 0}>
          <p class={styles.hint} data-testid="passkey-reauth-only">
            {PASSKEYS.signOutAndIn(pendingDelete() !== null ? 'remove' : 'add')}
          </p>
        </Show>

        <Show
          when={pendingDelete()}
          fallback={
            <button
              type="button"
              class={styles.addButton}
              disabled={
                busy() !== '' ||
                needsProof()?.length === 0 ||
                (proofKind() !== null && proof().trim() === '')
              }
              onClick={() => void add()}
              data-testid="passkey-add"
            >
              <Key />
              {busy() === 'add' ? PASSKEYS.waiting : PASSKEYS.add}
            </button>
          }
        >
          {(target) => (
            <div class={styles.headerRow}>
              <button
                type="button"
                class={styles.addButton}
                disabled={
                  busy() !== '' ||
                  needsProof()?.length === 0 ||
                  (proofKind() !== null && proof().trim() === '')
                }
                onClick={() => {
                  const item = target()
                  void remove(item)
                }}
                data-testid="passkey-confirm-remove"
              >
                <Trash2 />
                {busy() === target().id
                  ? PASSKEYS.removing
                  : PASSKEYS.confirmRemove({ name: target().name })}
              </button>
              <button
                type="button"
                class={styles.rowAction}
                disabled={busy() !== ''}
                onClick={cancelPendingDelete}
                data-testid="passkey-cancel-remove"
              >
                {CONFIRM_DIALOG.cancel}
              </button>
            </div>
          )}
        </Show>

        <p class={styles.hint}>
          {/* In English: no message may hold a dash
              (lib/i18n/catalog-rules.ts). */}
          Sign in with your fingerprint, face or device PIN — no password and no
          code. {PASSKEYS.safe}
        </p>
      </div>
    </Show>
  )
}
