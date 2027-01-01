// ============================================================
// The earlier-practice notice: whether it is up, and what holds it back
// ============================================================
//
// local-progress-notice.ts decides whether an account is owed the notice, and
// LocalProgressNotice.tsx draws it. Whether it is on screen is asked from
// outside too: the app's Back closes it before it moves anything under it.
//
// HELD BACK IN THE APP (owner, 27 Dec 2026). On a phone a sign-in happens over
// other things: the onboarding, the Cloud offer on its way back, the ask about
// voiceprints. The notice came up over them the moment the session landed,
// and over the onboarding, which makes the page under it inert, it was drawn
// on top and could not be tapped. So the shell says when something of its own
// is up (`holdProgressNotice`), and the notice waits its turn. The web holds
// nothing back.
//
// It is still counted from the sign-in: due or not is asked first, which
// stamps when this phone first saw the account, so practice done while it
// waits is never called earlier practice.

import { createSignal } from 'solid-js'
import { authVersion, getUserId } from '@/db/services/user-service'
import { localProgressNoticeDue, markNoticeSeen } from './local-progress-notice'

// What the notice says, handed on here: the component then has one way into
// this feature, as before.
export {
  describeLocalProgress,
  localProgressAtSignIn,
  localProgressTotal,
  progressHandoffUrl,
} from './local-progress-notice'

// Dismissal has to move the UI now; the storage write is what makes it stick,
// and reading storage back is not reactive. Keyed by account rather than a
// boolean, so signing out and into a SECOND account made elsewhere still gets
// told.
const [dismissedFor, setDismissedFor] = createSignal('')

const [hold, setHold] = createSignal<(() => boolean) | null>(null)

/** Whether the notice is on screen. Reactive. */
export function progressNoticeUp(): boolean {
  // Subscribe to sign-in/out so the notice appears without a reload.
  authVersion()
  const due = dismissedFor() !== getUserId() && localProgressNoticeDue()
  return due && hold()?.() !== true
}

/** Read and closed: this account is not told again. */
export function dismissProgressNotice(): void {
  markNoticeSeen()
  setDismissedFor(getUserId())
}

/**
 * Hold the notice back while `when` says so (reactive). One holder, the
 * native shell; it returns its own release.
 */
export function holdProgressNotice(when: () => boolean): () => void {
  setHold(() => when)
  return () => {
    setHold((now) => (now === when ? null : now))
  }
}

/** Tests: dismissed for nobody, held by nobody. */
export function resetProgressNoticeForTests(): void {
  setDismissedFor('')
  setHold(null)
}
