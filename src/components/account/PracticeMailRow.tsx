// ============================================================
// PracticeMailRow — the switch for practice mails, in Settings, Account
// ============================================================
//
// A row of its own under product updates, because a yes to one is no yes to
// the other. The box shows what was asked for only while the server is asked,
// and then what it holds, so a change that didn't go through never stays on
// the screen as a consent.

import type { Component } from 'solid-js'
import { createSignal, Show } from 'solid-js'
import { MercuryCheckbox } from '@/components/MercuryCheckbox'
import { setPracticeMailOptIn } from '@/db/services/practice-mail-service'
import { failureLine } from '@/lib/no-answer-copy'
import { showNotification } from '@/stores/notifications-store'
import styles from './AccountSection.module.css'
import { PRACTICE_MAILS } from './practice-mails.messages'

export const PracticeMailRow: Component<{
  on: boolean
  disabled?: boolean
  /** Reads the account again, and with it `on`. */
  refresh: () => Promise<unknown>
}> = (props) => {
  /** The answer on its way to the server, or null. */
  const [asked, setAsked] = createSignal<boolean | null>(null)
  const [error, setError] = createSignal('')

  async function change(next: boolean): Promise<void> {
    setError('')
    setAsked(next)
    try {
      // The words beside the box go with the yes.
      await setPracticeMailOptIn(
        next
          ? {
              source: 'settings',
              words: `${PRACTICE_MAILS.title}. ${PRACTICE_MAILS.about}`,
            }
          : null,
      )
      await props.refresh()
      showNotification(
        next ? PRACTICE_MAILS.turnedOn : PRACTICE_MAILS.turnedOff,
        'info',
      )
    } catch (err) {
      await props.refresh().catch(() => undefined)
      setError(failureLine(err))
    } finally {
      setAsked(null)
    }
  }

  return (
    <div class={styles.accountField}>
      <MercuryCheckbox
        checked={asked() ?? props.on}
        disabled={asked() !== null || props.disabled}
        testId="practice-mail-optin"
        onChange={(next) => void change(next)}
      >
        {PRACTICE_MAILS.title}
      </MercuryCheckbox>
      <p class={styles.fieldHint}>{PRACTICE_MAILS.about}</p>
      <Show when={error() !== ''}>
        <p
          class={styles.errorNote}
          role="alert"
          data-testid="practice-mail-error"
        >
          {error()}
        </p>
      </Show>
    </div>
  )
}
