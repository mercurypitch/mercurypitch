// ============================================================
// Auth confirm-link service: the app's half of POST /api/auth/verify-email
// ============================================================
//
// The page behind the mailed link hands it to the app unused, as #everify=….
// This module takes it out of the address, holds it, and sends it back with
// the session the app has. What the singer sees of it is
// components/account/confirm-link.ts.

import { fetchWithDeadline } from '@/db/api-fetch'
import { accountError } from '@/lib/account-error'
import { authChanged, handleAuthResponse, requireBaseUrl } from './auth-service'
import { getAuthToken } from './user-service'

/** What became of a confirm link the app was handed. */
export type ConfirmLinkOutcome =
  | { status: 'confirmed' }
  /** Nobody is signed in to the link's account here. Names its address, and
   *  whether it has a password to ask for. */
  | { status: 'sign-in'; email: string; password: boolean }
  | { status: 'expired' }
  | { status: 'invalid' }

/** The link the confirm page handed over, until it is used or dead. In memory
 *  only: whoever leaves the page opens the link in the mail again. */
let confirmLink: string | null = null

/** Take the link out of the address (#everify=…). Runs at startup, beside
 *  consumeEmailVerifyRedirect, and only where the sign-in window is mounted:
 *  the answer may be to ask for the password. */
export function consumeConfirmLink(): void {
  const hash = window.location.hash
  if (!hash.startsWith('#everify=')) return
  confirmLink = new URLSearchParams(hash.slice(1)).get('everify')
  history.replaceState(
    null,
    '',
    window.location.pathname + window.location.search,
  )
}

/** This visit came to confirm an address, and hasn't yet. */
export function confirmLinkWaiting(): boolean {
  return confirmLink !== null
}

/** Finish the confirm link with the session held, if there is a link. Throws
 *  when nobody answered; the link is good for another try then. */
export async function sendConfirmLink(): Promise<ConfirmLinkOutcome | null> {
  if (confirmLink === null) return null
  const token = getAuthToken()
  const res = await fetchWithDeadline(
    `${requireBaseUrl()}/api/auth/verify-email`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token == null || token === ''
          ? {}
          : { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify({ token: confirmLink }),
    },
    { userAction: true },
  )
  if (res.status === 409) {
    // Somebody signed in while this was on its way: ask again as them.
    if (getAuthToken() !== token) return sendConfirmLink()
    const asked = (await res.json()) as { email: string; password: boolean }
    return { status: 'sign-in', email: asked.email, password: asked.password }
  }
  if (res.status === 410) {
    confirmLink = null
    const { error } = (await res.json()) as { error?: string }
    return { status: error === 'expired' ? 'expired' : 'invalid' }
  }
  await handleAuthResponse(res)
  if (!res.ok) {
    throw await accountError(res, `Confirming failed (${res.status})`)
  }
  confirmLink = null
  authChanged()
  return { status: 'confirmed' }
}
