// ============================================================
// The confirm link, finished in the app
// ============================================================
//
// The button behind the mailed link hands the link over unused
// (consumeConfirmLink). A browser signed in to that account confirms it at
// once. Any other opens the sign-in window, which asks for the account's
// password or mails a code, and the sign-in that follows finishes the link.
//
// The window opens once per link. Closing it loses nothing: a sign-in later
// in the same visit still finishes the link, and so does the mail.

import type { ConfirmLinkOutcome } from '@/db/services/auth-confirm-link-service'
import { sendConfirmLink } from '@/db/services/auth-confirm-link-service'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { failureLine } from '@/lib/no-answer-copy'
import { confirmedGiftMessage } from '@/stores/launch-gift-store'
import { showNotification } from '@/stores/notifications-store'
import { openAuthModal } from '@/stores/ui-store'
import { VERIFY_EMAIL } from './verify-email.messages'

/** Say the address is confirmed. Confirming claims the launch gift
 *  (launch-gift-store), and then the toast says so instead. The gift is the
 *  web's: a native build folds it out here (src/lib/native-build.ts). */
export async function sayConfirmed(): Promise<void> {
  const gift = IS_NATIVE_BUILD ? null : await confirmedGiftMessage()
  if (gift !== null) showNotification(gift, 'success')
  else showNotification(VERIFY_EMAIL.confirmed, 'info')
}

/** Say the link did nothing, and why. */
export function sayLinkIsDead(reason: string): void {
  showNotification(
    reason === 'expired' ? VERIFY_EMAIL.expired : VERIFY_EMAIL.invalid,
    'error',
  )
}

let asked = false
let running: Promise<void> | null = null

async function finish(): Promise<void> {
  let outcome: ConfirmLinkOutcome | null
  try {
    outcome = await sendConfirmLink()
  } catch (err) {
    showNotification(failureLine(err, VERIFY_EMAIL.confirmFailed), 'error')
    return
  }
  if (outcome === null) return
  if (outcome.status === 'confirmed') {
    await sayConfirmed()
  } else if (outcome.status !== 'sign-in') {
    sayLinkIsDead(outcome.status)
  } else if (!asked) {
    asked = true
    openAuthModal('login', { confirming: outcome })
  }
}

/** Finish the link this page was opened with, if there is one. Every mount of
 *  the nudge calls it on every change of account; one runs at a time. */
export function followConfirmLink(): Promise<void> {
  running ??= finish().finally(() => {
    running = null
  })
  return running
}
