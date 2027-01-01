// ============================================================
// Settings reset — what an account no longer brings back
// ============================================================
//
// A reset clears this device and leaves the account as it is, for the
// singer's other devices. The next pull then finds each setting gone here and
// the old one there, and would put it back. So the reset leaves a mark with
// the account's name and the time, and a setting the account has held since
// before it is not applied. One changed since, on any device, arrives as
// always, and one changed here goes to the account as it is here.
//
// The time is this device's, and the rows have the server's. So the first
// pull writes down the newest row it put aside, and from then on only times
// of the server are compared: a clock that is ahead costs what was changed
// before that pull, and nothing after it. One that is behind by more than the
// margin brings back what was changed in that time before the reset. And a
// change another device makes within the margin after the reset is missed if
// this device syncs for the first time later than that.
//
// What a singer made, answered or earned does come back (comesBack): this
// device would send its empty list with the first new scale, over the
// account's.

import type { UserSetting } from '@/db/entities'
import { getAuthToken, getUserId } from '@/db/services/user-service'

const RESET_KEY = 'mp_sync_reset'

interface ResetMark {
  /** The account that was signed in at the reset. */
  owner: string
  /** When the reset was, by this device's clock. */
  at: string
  /** The newest row the first pull after it put aside, by the server's. */
  upTo?: string
}

/** How far this device's clock may be behind the server's. It also covers a
 *  setting changed right before the reset and still on its way. */
const CLOCK_MARGIN_MS = 5 * 60_000

const COMES_BACK: ReadonlySet<string> = new Set([
  // Made by the singer, or answered.
  'pitchperfect_annotations',
  'pitchperfect_custom_scales',
  'pitchperfect_guitar_songs',
  'pitchperfect_plan_v1',
  // Seen, asked or counted already: nobody is asked twice for a reset.
  'pitchperfect_completion_count',
  'pitchperfect_compose_mobile_hint_shown',
  'pitchperfect_first_song_declined',
  'pitchperfect_last_sign_in',
  'pitchperfect_mic_off_hint_dismissed',
  'pitchperfect_mic_practice_offered',
  'pitchperfect_onboarding_done',
  'pitchperfect_onboarding_resume',
  'pitchperfect_returning_signin_dismissed',
  'pitchperfect_sing_coach_seen',
  'pitchperfect_survey_seen',
  'pitchperfect_welcome_version',
  // Measured, by microphone.
  'pitchperfect_mic_latency',
  'pitchperfect_mic_latency_route',
  'pitchperfect_mic_latency_route_spread',
  'pitchperfect_mic_latency_spread',
])

/** The exercises' bests and the days warmed up. By their ending, for a build
 *  without the exercises must not name them (assert-bundle.mjs). */
const EARNED = /_(?:bests|days)$/u

/**
 * Whether a synced key is no setting: a pull applies it after a reset too.
 * The list of what each key holds decides it (what-a-reset-takes.ts in the
 * tests), and a test compares the two.
 */
export const comesBack = (key: string): boolean =>
  COMES_BACK.has(key) || EARNED.test(key)

function readMark(): ResetMark | null {
  try {
    const mark = JSON.parse(
      localStorage.getItem(RESET_KEY) ?? 'null',
    ) as Partial<ResetMark> | null
    return typeof mark?.owner === 'string' &&
      !Number.isNaN(Date.parse(mark.at ?? ''))
      ? (mark as ResetMark)
      : null
  } catch {
    return null
  }
}

/**
 * Leave the mark, once a reset has cleared the storage. With nobody signed in
 * there is none to leave: an account that signs in later brings its settings,
 * as it does on a new device.
 */
export function markSettingsReset(): void {
  try {
    const token = getAuthToken()
    if (token === null || token === '') return
    const mark: ResetMark = {
      owner: getUserId(),
      at: new Date().toISOString(),
    }
    localStorage.setItem(RESET_KEY, JSON.stringify(mark))
  } catch {
    // The reset has done its work without it.
  }
}

/**
 * Which of `owner`'s rows a reset on this device has put aside, for one pull
 * that read them all. Another account's pull ends the mark: this device has
 * its settings now, and is not a reset one any more.
 */
export function putAsideByReset(
  owner: string,
  rows: readonly UserSetting[],
): (row: UserSetting) => boolean {
  const mark = readMark()
  if (mark === null) return () => false
  if (mark.owner !== owner) {
    localStorage.removeItem(RESET_KEY)
    return () => false
  }
  let { upTo } = mark
  if (upTo === undefined) {
    const latest = new Date(Date.parse(mark.at) + CLOCK_MARGIN_MS).toISOString()
    upTo = rows.reduce(
      (newest, { updatedAt }) =>
        updatedAt > newest && updatedAt <= latest ? updatedAt : newest,
      '',
    )
    try {
      localStorage.setItem(RESET_KEY, JSON.stringify({ ...mark, upTo }))
    } catch {
      // Storage is full: the next pull works it out again.
    }
  }
  const newest = upTo
  return (row) => !comesBack(row.key) && !(row.updatedAt > newest)
}
