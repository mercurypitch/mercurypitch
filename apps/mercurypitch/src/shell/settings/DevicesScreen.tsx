// ============================================================
// DevicesScreen — where this account is signed in
// ============================================================
//
// Pushed from the Account screen's Devices row (S6 step 4). This phone
// comes first and is named as this phone; every other device can be signed
// out from here, one at a time, and only that device's session ends. This
// phone has no button of its own: it signs out with the Account screen's
// Sign out, which asks first. A list that cannot be read says so and offers
// to try again, rather than showing an account signed in nowhere. The
// words are devices.messages.ts.

import type { JSX } from 'solid-js'
import { createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import type { AuthSession } from '@/db/services/auth-sessions-service'
import { fetchSessions, revokeSession, } from '@/db/services/auth-sessions-service'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import { deviceNoun } from '@/lib/device-noun'
import { failureLine } from '@/lib/no-answer-copy'
import { showNotification } from '@/stores/notifications-store'
import { ComputerIcon, PhoneIcon, WarnIcon } from '../icons'
import { DEVICES } from './devices.messages'
import { SettingsGroup } from './SettingsList'

/** "today", "yesterday", "3 days ago": precision nobody needs is noise. */
export function lastUsed(stamp: string, now = Date.now()): string {
  // The worker writes SQLite's "YYYY-MM-DD HH:MM:SS", in UTC, unmarked.
  const iso = stamp.includes('T') ? stamp : stamp.replace(' ', 'T')
  const seen = Date.parse(/(?:Z|[+-]\d\d:?\d\d)$/u.test(iso) ? iso : `${iso}Z`)
  if (Number.isNaN(seen)) return DEVICES.recently
  const days = Math.floor((now - seen) / 86_400_000)
  if (days <= 0) return DEVICES.today
  if (days === 1) return DEVICES.yesterday
  if (days < 30) return DEVICES.daysAgo(days)
  const months = Math.round(days / 30)
  return months === 1 ? DEVICES.aMonthAgo : DEVICES.monthsAgo(months)
}

/**
 * A session the server named for a computer. The worker's `deviceLabel`
 * ends every label with its platform ("Chrome on Mac", or "Linux" alone),
 * and it tests Android before Linux, so an Android phone never reads as a
 * computer here. Everything else (iPhone, iPad, Android, an unknown device)
 * keeps the phone.
 */
export function onComputer(label: string): boolean {
  return /(?:^|\son\s)(?:Mac|Windows|ChromeOS|Linux)$/u.test(label)
}

/** The worker's own words in a label (`deviceLabel`): the rest are names. */
const UNKNOWN = 'Unknown device'
const ON = ' on '

/**
 * A session's device in the app's language. The worker writes it in English:
 * a browser on a platform, or the one of the two it knows.
 */
export function deviceName(label: string): string {
  if (label === UNKNOWN) return DEVICES.unknownDevice
  const at = label.indexOf(ON)
  if (at === -1) return label
  return DEVICES.deviceName({
    browser: label.slice(0, at),
    system: label.slice(at + ON.length),
  })
}

/** This phone first, then the rest in the server's order (most recent). */
function thisPhoneFirst(sessions: readonly AuthSession[]): AuthSession[] {
  return [
    ...sessions.filter((session) => session.current),
    ...sessions.filter((session) => !session.current),
  ]
}

export function DevicesScreen(): JSX.Element {
  const [sessions, setSessions] = createSignal<AuthSession[] | null>(null)
  const [failed, setFailed] = createSignal(false)
  /** A read is out: Try again stays, so the focus on it stays too. */
  const [reading, setReading] = createSignal(false)
  let root: HTMLDivElement | undefined
  const [ending, setEnding] = createSignal<string | null>(null)
  let live = true
  onCleanup(() => {
    live = false
  })

  /** Read the list; true once it landed. */
  async function load(
    options: { userAction?: boolean } = {},
  ): Promise<boolean> {
    setReading(true)
    try {
      const list = await fetchSessions(options)
      if (live) {
        setSessions(thisPhoneFirst(list))
        setFailed(false)
      }
      return true
    } catch {
      if (live) setFailed(true)
      return false
    } finally {
      if (live) setReading(false)
    }
  }

  onMount(() => {
    void load()
  })

  /** Try again: read the list, and hand focus to it once it lands. */
  async function retry(): Promise<void> {
    if (reading()) return
    if (!(await load({ userAction: true }))) return
    root?.querySelector<HTMLElement>('[data-settings-focus]')?.focus()
  }

  async function signOutDevice(session: AuthSession): Promise<void> {
    if (ending() !== null) return
    setEnding(session.id)
    try {
      await revokeSession(session.id)
      showNotification(
        DEVICES.signedOut({ device: deviceName(session.label) }),
        'success',
      )
      await load()
    } catch (err) {
      showNotification(
        failureLine(err, ACCOUNT_ERRORS.deviceNotSignedOut),
        'error',
      )
    } finally {
      if (live) setEnding(null)
    }
  }

  return (
    <div class="mp-set" data-testid="devices-screen" ref={root}>
      <Show when={failed()}>
        <div class="mp-set-note mp-set-note--warn" role="status">
          <WarnIcon size={20} />
          <p>
            <strong>{DEVICES.failedLead}</strong>
            {` ${DEVICES.failedRest}`}
          </p>
        </div>
        {/* Not `disabled` while the read is out, and not taken away: either
            drops the focus it has. It stays until a read lands, then hands
            focus to the list that took its place. */}
        <button
          type="button"
          class="mp-set-button mp-set-button--secondary"
          data-testid="devices-retry"
          aria-disabled={reading() ? 'true' : undefined}
          onClick={() => {
            void retry()
          }}
        >
          {DEVICES.tryAgain}
        </button>
      </Show>
      <Show when={sessions()}>
        {(list) => (
          <SettingsGroup title={DEVICES.signedInOn} focusable>
            <For each={list()}>
              {(session) => (
                <div class="mp-set-row" data-device={session.id}>
                  <span
                    class="mp-set-row__icon"
                    data-device-icon={
                      onComputer(session.label) ? 'computer' : 'phone'
                    }
                  >
                    <Show
                      when={onComputer(session.label)}
                      fallback={<PhoneIcon />}
                    >
                      <ComputerIcon />
                    </Show>
                  </span>
                  <span class="mp-set-row__label">
                    {session.current
                      ? DEVICES.thisDevice(deviceNoun())
                      : deviceName(session.label)}
                    <span class="mp-set-row__sub">
                      {session.current
                        ? DEVICES.inUseNow({
                            device: deviceName(session.label),
                          })
                        : DEVICES.lastUsed({
                            when: lastUsed(session.lastSeenAt),
                          })}
                    </span>
                  </span>
                  <Show when={!session.current}>
                    <button
                      type="button"
                      class="mp-set-button mp-set-button--secondary mp-set-button--small"
                      disabled={ending() !== null}
                      onClick={() => void signOutDevice(session)}
                    >
                      {ending() === session.id
                        ? DEVICES.signingOut
                        : DEVICES.signOut}
                    </button>
                  </Show>
                </div>
              )}
            </For>
          </SettingsGroup>
        )}
      </Show>
    </div>
  )
}
