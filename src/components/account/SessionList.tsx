// ============================================================
// SessionList — where this account is signed in
// ============================================================
//
// Signing out used to revoke every token the account held at once, so there
// was nothing to list and nothing to end selectively. Migration 0038 gives
// each device its own row; this is the half of it a person can see.
//
// Deliberately quiet: no polling, no live "active now" indicator. It loads
// when the settings pane opens and refreshes after an action, because a list
// of devices is something people read on purpose, not something they watch.

import type { Component } from 'solid-js'
import { createSignal, For, onMount, Show } from 'solid-js'
import { DeviceSync, Smartphone } from '@/components/icons'
import type { AuthSession } from '@/db/services/auth-sessions-service'
import { fetchSessions, revokeSession, } from '@/db/services/auth-sessions-service'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import { failureLine } from '@/lib/no-answer-copy'
import { showNotification } from '@/stores/notifications-store'
import { HEADER_ACCOUNT } from './header-account.messages'
import { SESSION_LIST } from './session-list.messages'
import styles from './SessionList.module.css'

/** "Last used today", "Last used 3 days ago": precision nobody needs is noise. */
function lastUsed(iso: string): string {
  const seen = Date.parse(`${iso.replace(' ', 'T')}Z`)
  if (Number.isNaN(seen)) return SESSION_LIST.recently
  const days = Math.floor((Date.now() - seen) / 86_400_000)
  if (days <= 0) return SESSION_LIST.today
  if (days === 1) return SESSION_LIST.yesterday
  if (days < 30) return SESSION_LIST.daysAgo(days)
  const months = Math.round(days / 30)
  return months === 1 ? SESSION_LIST.aMonthAgo : SESSION_LIST.monthsAgo(months)
}

/** What did not go through, kept as it was thrown. */
interface Failure {
  readonly what: 'load' | 'end'
  readonly error: unknown
}

/** Its line, in the language of the moment. */
function lineOf({ what, error }: Failure): string {
  return failureLine(
    error,
    what === 'load'
      ? SESSION_LIST.notLoaded
      : ACCOUNT_ERRORS.deviceNotSignedOut,
  )
}

export const SessionList: Component = () => {
  const [sessions, setSessions] = createSignal<AuthSession[]>([])
  const [busy, setBusy] = createSignal('')
  const [failure, setFailure] = createSignal<Failure | null>(null)
  const error = (): string => {
    const failed = failure()
    return failed === null ? '' : lineOf(failed)
  }

  async function load(): Promise<void> {
    try {
      setSessions(await fetchSessions())
      setFailure(null)
    } catch (err) {
      // A failure here must not look like "you are signed in nowhere", which
      // is the one reading that would make someone panic.
      setFailure({ what: 'load', error: err })
    }
  }

  onMount(() => {
    void load()
  })

  async function endOne(session: AuthSession): Promise<void> {
    setBusy(session.id)
    try {
      await revokeSession(session.id)
      showNotification(
        SESSION_LIST.signedOut({ device: session.label }),
        'success',
      )
      await load()
    } catch (err) {
      setFailure({ what: 'end', error: err })
    } finally {
      setBusy('')
    }
  }

  return (
    <div class={styles.block} data-testid="session-list">
      <div class={styles.headerRow}>
        <span class={styles.label}>{SESSION_LIST.title}</span>
      </div>

      <Show when={error() !== ''}>
        <p class={styles.error} data-testid="session-list-error">
          {error()}
        </p>
      </Show>

      <Show when={sessions().length > 0}>
        <ul class={styles.list}>
          <For each={sessions()}>
            {(session) => (
              <li class={styles.row}>
                <span class={styles.rowIcon} aria-hidden="true">
                  <Show
                    when={/iPhone|iPad|Android/i.test(session.label)}
                    fallback={<DeviceSync size={16} />}
                  >
                    <Smartphone size={16} />
                  </Show>
                </span>
                <span class={styles.rowText}>
                  <span class={styles.rowTitle}>
                    <span class={styles.deviceName}>{session.label}</span>
                    <Show when={session.current}>
                      <span class={styles.currentPill}>
                        {SESSION_LIST.thisDevice}
                      </span>
                    </Show>
                  </span>
                  <span class={styles.rowMeta}>
                    {lastUsed(session.lastSeenAt)}
                  </span>
                </span>
                {/* The current device signs out with the ordinary Sign out
                    button, so offering it here as well would be two controls
                    for one act — and the more dangerous one to misclick. */}
                <Show when={!session.current}>
                  <button
                    type="button"
                    class={styles.rowAction}
                    disabled={busy() !== ''}
                    onClick={() => void endOne(session)}
                  >
                    {busy() === session.id
                      ? SESSION_LIST.signingOut
                      : HEADER_ACCOUNT.signOut}
                  </button>
                </Show>
              </li>
            )}
          </For>
        </ul>
      </Show>

      <p class={styles.hint}>{SESSION_LIST.hint}</p>
    </div>
  )
}
