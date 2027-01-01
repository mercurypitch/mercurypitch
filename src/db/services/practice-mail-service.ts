// ============================================================
// Practice Mail Service — toggle practice mails from Settings or Home
// ============================================================
//
// Sends the answer to POST /api/practice-mails/preference. The stored state
// arrives on /api/auth/me (`user.practiceMailOptIn` and
// `user.practiceMailPrompted`), so a caller reads it from there after a write.
// Apart from auth-service.ts so that the first paint doesn't carry it.

import { fetchWithDeadline } from '@/db/api-fetch'
import { AccountError, notSignedIn } from '@/lib/account-error'
import { API_BASE_URL } from '@/lib/defaults'
import { getAuthToken } from './user-service'

/** A yes: where it was given, and the words the person said yes to. */
export interface PracticeMailYes {
  source: 'settings' | 'home'
  words: string
}

/**
 * Record a yes to practice mails, or a no (null).
 *
 * Throws on anything but a 2xx, so that a caller goes back to what the server
 * holds and never shows a consent it didn't accept.
 */
export async function setPracticeMailOptIn(
  yes: PracticeMailYes | null,
): Promise<void> {
  const base = API_BASE_URL
  const token = getAuthToken()
  if (base == null || base === '') {
    throw new Error('practice-mails: VITE_API_BASE_URL is not configured')
  }
  if (token == null || token === '') throw notSignedIn()

  const res = await fetchWithDeadline(
    `${base}/api/practice-mails/preference`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify(
        yes === null ? { optIn: false } : { optIn: true, ...yes },
      ),
    },
    // A person answered.
    { userAction: true },
  )
  if (!res.ok) {
    throw yes === null
      ? new AccountError('Could not turn practice mails off', {
          own: 'practiceMailsNotOff',
        })
      : new AccountError('Could not turn practice mails on', {
          own: 'practiceMailsNotOn',
        })
  }
}
