// ============================================================
// Starting the Google redirect sign-in
// ============================================================
//
// Three surfaces offer "Continue with Google" — the shared auth modal, the
// account panel in Settings, and Karaoke Night's standalone account UI — and
// each carried its own copy of the same five-line handler.
//
// The copies agreed, which is the problem rather than the reassurance:
// nothing made them agree. They were three chances to drift on the path that
// carries the device secret, three places to fix a message, and only one of
// the three had a test. (The one test even said the other two were "covered
// by their own files". They were not.)
//
// What genuinely differs between the three is where a failure is SHOWN — an
// inline field in the two modals, a notification in the panel. So this hands
// the failure back rather than taking a reporter to call: deciding how to
// show it stays with the component, and deciding *when there is something to
// show* stops being copied. It hands back which failure it was, and
// googleSignInLine has the words, so a line on screen is read in the language
// of the moment.

import { createSignal } from 'solid-js'
import { googleSignInUrl } from '@/db/services/auth-service'
import type { SignupContext } from '@/db/services/signup-context'
import { IS_PR_PREVIEW } from '@/lib/defaults'
import { GOOGLE_SIGN_IN } from './google-sign-in.messages'
import { leaveFor } from './page-leave'

/**
 * Versioned Workers previews cannot use Google's exact-match callback URI.
 * Email/password auth remains available there; dev and production keep Google.
 * In English alone: no visitor of the website opens a preview.
 */
export const GOOGLE_SIGN_IN_PR_PREVIEW_UNAVAILABLE =
  'Google sign-in is unavailable on pull request previews. Use email and password here, or test Google sign-in on dev.mercurypitch.com.'

export function getGoogleSignInUnavailableReason(
  isPrPreview: boolean,
): string | null {
  return isPrPreview ? GOOGLE_SIGN_IN_PR_PREVIEW_UNAVAILABLE : null
}

/** A message to show in place of Google sign-in, or `null` when available. */
export const googleSignInUnavailableReason =
  getGoogleSignInUnavailableReason(IS_PR_PREVIEW)

// The consent URL is FETCHED (see below), and on a slow connection that
// round trip took visible seconds during which the button gave no sign it
// had been pressed — so people pressed it again (owner report, 2026-08-17).
// One shared pending signal, because there are three buttons: each shows
// its own busy state, and a second press anywhere is ignored while the
// first is in flight. It stays true after a successful start on purpose —
// the page is about to unload, and re-enabling the button for that last
// instant invites the double-redirect this exists to prevent.
const [pending, setPending] = createSignal(false)
export const googleSignInPending = pending

/**
 * Why the redirect did not start: on a preview Google is not to be had, and
 * elsewhere the consent URL could not be fetched.
 */
export type GoogleSignInFailure = 'preview' | 'unreachable'

/** The line that says so. Read it where it is drawn. */
export function googleSignInLine(failure: GoogleSignInFailure): string {
  return failure === 'preview'
    ? GOOGLE_SIGN_IN_PR_PREVIEW_UNAVAILABLE
    : GOOGLE_SIGN_IN.unreachable
}

/** Test seam: in production the page unloads after a successful start. */
export function resetGoogleSignInPending(): void {
  setPending(false)
}

export interface GoogleSignInOptions {
  /**
   * Called once a Google request starts and before the consent URL is fetched.
   * A host can persist one narrow return intent here. Return a rollback which
   * removes it if fetching the URL or navigating to it fails.
   */
  prepareRedirect?: () => (() => void) | undefined
  /** For the welcome mail, should this sign-in create the account. */
  signup?: SignupContext
}

// The one production path where the page does NOT unload after a
// successful start: the singer reaches Google's consent screen and
// presses Back, and the browser restores this page from the back-forward
// cache — JavaScript state intact, pending stuck true, button dead.
// pageshow with `persisted` is exactly that restoration.
if (typeof window !== 'undefined') {
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) setPending(false)
  })
}

/**
 * Send the browser to Google's consent screen.
 *
 * Resolves to `null` once the navigation has been asked for, or to why it
 * could not be started (googleSignInLine has the line to show).
 *
 * Never rejects, deliberately. The URL is fetched rather than assembled — the
 * device secret that authorises absorbing this browser's anonymous progress
 * goes in a POST body, and a secret in a query string lands in browser
 * history, server logs and `Referer` headers. Fetching means an offline
 * device or a 500 can fail, and a click handler that throws leaves the button
 * looking dead.
 */
export async function startGoogleSignIn(
  options: GoogleSignInOptions = {},
): Promise<GoogleSignInFailure | null> {
  if (googleSignInUnavailableReason !== null) return 'preview'
  if (pending()) return null
  setPending(true)
  let rollbackRedirect: (() => void) | undefined
  try {
    rollbackRedirect = options.prepareRedirect?.() ?? undefined
    const url = await googleSignInUrl(options.signup)
    leaveFor(url)
    return null
  } catch {
    rollbackRedirect?.()
    setPending(false)
    return 'unreachable'
  }
}
