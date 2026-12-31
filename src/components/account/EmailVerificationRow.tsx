// ============================================================
// EmailVerificationRow — the Resend for an unconfirmed email, inside Account
// ============================================================
//
// The banner can be dismissed, and a phone keeps that dismissal for as long
// as the tab lives, so the way to resend the link has to live somewhere a
// person can always find it.

import { createSignal, Show } from 'solid-js'
import { resendVerificationEmail } from '@/db/services/auth-service'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import styles from './AccountSection.module.css'
import { EMAIL_CONFIRMATION } from './email-confirmation.messages'
import { VERIFY_EMAIL } from './verify-email.messages'

interface EmailVerificationRowProps {
  email: string
}

export function EmailVerificationRow(props: EmailVerificationRowProps) {
  const [state, setState] = createSignal<'idle' | 'sending' | 'sent' | 'error'>(
    'idle',
  )
  const resend = async (): Promise<void> => {
    if (state() === 'sending') return
    setState('sending')
    try {
      await resendVerificationEmail()
      setState('sent')
    } catch {
      setState('error')
    }
  }
  return (
    <div data-testid="account-email-verification">
      <div class={styles.fieldLabel}>{EMAIL_CONFIRMATION.title}</div>
      <p class={styles.fieldHint}>
        {withSlots(EMAIL_CONFIRMATION.text(slots('email')), {
          email: () => <strong>{props.email}</strong>,
        })}
      </p>
      <div class={styles.buttonRow}>
        <Show
          when={state() !== 'sent'}
          fallback={
            <span class={styles.mutedNote}>{EMAIL_CONFIRMATION.sent}</span>
          }
        >
          <button
            class={styles.authButton}
            type="button"
            disabled={state() === 'sending'}
            onClick={() => void resend()}
          >
            {state() === 'sending'
              ? VERIFY_EMAIL.sending
              : EMAIL_CONFIRMATION.resend}
          </button>
        </Show>
        <Show when={state() === 'error'}>
          <span class={styles.errorNote}>{EMAIL_CONFIRMATION.failed}</span>
        </Show>
      </div>
    </div>
  )
}
