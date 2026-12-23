// ============================================================
// Signing in to an account made somewhere else
// ============================================================
//
// Creating an account upgrades THIS device's row in place, so the
// account id and the device id are the same afterwards and everything
// local is already the account's. Signing in to an account that was
// made elsewhere is the other case: the id flips to a foreign one and
// the practice sitting in localStorage (the session history, the Ascent
// days) belongs to an identity nobody is signed in as any more.
//
// It is still on the device and it comes back the moment they sign out.
// But nothing said so, so the honest reading was "signing in deleted my
// history", and that is the reading a singer will act on.
//
// Carrying it across is a server job (two identities, one of which may
// already hold conflicting rows) and is deliberately not built yet. So
// this says what happened, and offers a person to ask. A notice that
// tells the truth beats a merge that guesses.
//
// Two exceptions, neither visible here. The Ascent DOES cross over,
// because settings sync unions it whenever the device's copy was made
// signed out (settings-progress.ts). The counts below still name it (the
// days are on the device either way), but the copy deliberately does not
// say the Ascent stayed behind. The exercise runs cross over too, and are
// not counted at all: the run list follows the account (practice-lists.ts),
// so once signed in the list on screen is the account's, runs from the
// singer's other devices included, and none of it stayed behind.
//
// The predicate is pure so the "only once per account" rule is testable
// without a Storage or a signed-in session.

import { LOCAL_PROGRESS } from '@/components/account/local-progress.messages'
import { getDeviceId, getUserId } from '@/db/services/user-service'
import { ENDOWED_DAY, pathProgress } from '@/features/path/path-progress'
import { contactFormUrl } from '@/lib/contact-links'
import { localDayString } from '@/lib/local-day'
import { storageGet, storageSet } from '@/lib/storage'
import { getSessionHistory } from '@/stores/practice-session-store'

const STORAGE_KEY = 'mercurypitch.localProgressNotice.v1'

export interface LocalProgress {
  sessions: number
  ascentDays: number
}

export const EMPTY_PROGRESS: LocalProgress = {
  sessions: 0,
  ascentDays: 0,
}

export function localProgressTotal(p: LocalProgress): number {
  return p.sessions + p.ascentDays
}

// ── The predicate ────────────────────────────────────────────────

export interface NoticeInputs {
  /** This browser's persisted id. '' when storage is blocked. */
  deviceId: string
  /** Who we are signed in as. Equals deviceId when signed out. */
  accountId: string
  /** Whether this account has already been told. */
  seen: boolean
  progress: LocalProgress
}

/**
 * Should the notice be shown? Pure.
 *
 * The signal is deviceId !== accountId: the device row was not the row
 * that became this account. Signed out the two are identical, so there
 * is nothing to check for a "signed in" flag separately.
 */
export function isNoticeDue(input: NoticeInputs): boolean {
  if (input.seen) return false
  if (input.deviceId === '' || input.accountId === '') return false
  if (input.deviceId === input.accountId) return false
  // Nothing was left behind, so there is nothing to explain.
  return localProgressTotal(input.progress) > 0
}

/**
 * What was left on the device, in words (local-progress.messages.ts).
 *
 * Counts only things a person did on purpose. Melodies are excluded:
 * the library ships with seeded samples, so a non-empty one is not
 * evidence of anything and would fire this notice on a fresh install.
 */
export function describeLocalProgress(p: LocalProgress): string {
  const sessions = p.sessions > 0 ? LOCAL_PROGRESS.sessions(p.sessions) : null
  const days = p.ascentDays > 0 ? LOCAL_PROGRESS.days(p.ascentDays) : null
  if (sessions !== null && days !== null) {
    return LOCAL_PROGRESS.both({ sessions, days })
  }
  return sessions ?? days ?? LOCAL_PROGRESS.nothing
}

/** The same count for whoever answers, who reads English. */
function progressForSupport({ sessions, ascentDays }: LocalProgress): string {
  const held: string[] = []
  if (sessions > 0) {
    held.push(
      sessions === 1 ? '1 practice session' : `${sessions} practice sessions`,
    )
  }
  if (ascentDays > 0) {
    held.push(
      ascentDays === 1
        ? '1 day of The Ascent'
        : `${ascentDays} days of The Ascent`,
    )
  }
  return held.join(' and ')
}

/**
 * A request the owner can act on, drafted for them: the two ids are the whole
 * job.
 *
 * This opens the contact form with the message already written, where it used
 * to open a mail client with our address in the link. Same bargain either way:
 * the singer reads what was drafted, and nothing is sent until they press send
 * themselves. The form has no subject line, so the ask is the first sentence.
 *
 * The note stays English in every language, as all that the app writes for
 * support does: the singer sends it, and whoever answers reads it.
 */
export function progressHandoffUrl(
  deviceId: string,
  accountId: string,
  p: LocalProgress,
): string {
  const message = [
    'Move my practice history to my account.',
    '',
    'I signed in and my earlier practice stayed on my old device identity.',
    `What is on the device: ${progressForSupport(p)}.`,
    '',
    'Please can you move it across?',
    '',
    '--- for Mercury Pitch, please leave this in ---',
    `device: ${deviceId}`,
    `account: ${accountId}`,
  ].join('\n')
  return contactFormUrl('support', message)
}

// ── Persistence ──────────────────────────────────────────────────

type SeenMap = Record<string, number>

/**
 * When this device first saw each account — the line between "practice that
 * was here before you signed in" and "practice you have done since".
 *
 * The local stores are one device-wide list each, with no idea who was signed
 * in when a row was written. So practice finished AFTER signing in landed in
 * the lists the notice counts, the notice became due mid-practice, and a modal
 * about lost history opened over the drill result the singer was reading —
 * including, at 390x844, over the "Stay here" button the countdown tells them
 * to press. The cutoff is what makes "earlier" mean earlier.
 */
const FIRST_SEEN_KEY = 'mercurypitch.localProgressNotice.firstSeen.v1'

function readSeen(): SeenMap {
  // storageGet hands back the RAW STRING when the value will not parse, so
  // the shape still has to be checked here — spreading a string into the
  // next write would persist one key per character.
  const raw = storageGet<unknown>(STORAGE_KEY)
  if (typeof raw !== 'object' || raw === null) return {}
  return raw as SeenMap
}

/** Keyed per account: signing in to a SECOND account earns its own telling. */
export function noticeSeen(accountId: string): boolean {
  return readSeen()[accountId] !== undefined
}

/**
 * Blocked storage means the notice may repeat next sign-in — storageSet
 * warns and moves on. That is the acceptable failure; the alternative is
 * losing the dismissal AND showing an error about losing it.
 */
export function markNoticeSeen(
  accountId = getUserId(),
  now = Date.now(),
): void {
  storageSet(STORAGE_KEY, { ...readSeen(), [accountId]: now })
}

function readFirstSeen(): SeenMap {
  const raw = storageGet<unknown>(FIRST_SEEN_KEY)
  if (typeof raw !== 'object' || raw === null) return {}
  return raw as SeenMap
}

/**
 * When this device first saw `accountId`, stamping now if it never has.
 *
 * Called on the first render after a sign-in, so "now" is within a second or
 * two of the sign-in itself — close enough to divide a history whose rows are
 * minutes and days apart. Blocked storage means no stamp sticks and the
 * cutoff is this moment every time, which is the same reading, just
 * recomputed.
 */
export function accountFirstSeenAt(
  accountId: string,
  now = Date.now(),
): number {
  const stored = readFirstSeen()
  const seen = stored[accountId]
  if (typeof seen === 'number' && Number.isFinite(seen)) return seen
  storageSet(FIRST_SEEN_KEY, { ...stored, [accountId]: now })
  return now
}

// ── Wiring ───────────────────────────────────────────────────────

/**
 * What this device held before `before`, read synchronously from local stores.
 *
 * Rows carry `completedAt` in epoch milliseconds and Ascent days are
 * `YYYY-MM-DD`, so both compare directly against the cutoff. The Ascent's
 * seeded `ENDOWED_DAY` is not a date and is not a day anybody practiced, so it
 * counts as nothing here — otherwise merely opening The Ascent after signing
 * in would raise a notice about practice that never happened.
 */
export function summarizeLocalProgress(
  before: number = Number.POSITIVE_INFINITY,
): LocalProgress {
  const ascent = pathProgress()
  const cutoffDay = Number.isFinite(before)
    ? localDayString(new Date(before))
    : null
  const ascentDays =
    ascent === null
      ? 0
      : Object.values(ascent.weekDays).reduce(
          (n, days) =>
            n +
            (days ?? []).filter((day) => {
              if (day === ENDOWED_DAY) return false
              return cutoffDay === null || day < cutoffDay
            }).length,
          0,
        )
  return {
    sessions: getSessionHistory().filter((s) => s.completedAt < before).length,
    ascentDays,
  }
}

/** What was on the device when this account signed in here. */
export function localProgressAtSignIn(accountId = getUserId()): LocalProgress {
  return summarizeLocalProgress(accountFirstSeenAt(accountId))
}

export function localProgressNoticeDue(): boolean {
  const accountId = getUserId()
  const deviceId = getDeviceId()
  // Checked before the stamp so that being signed out — where the two ids are
  // the same — never writes one, and signing in later still divides the
  // history at the moment it happened.
  if (deviceId === '' || accountId === '' || deviceId === accountId) {
    return false
  }
  return isNoticeDue({
    deviceId,
    accountId,
    seen: noticeSeen(accountId),
    progress: localProgressAtSignIn(accountId),
  })
}
