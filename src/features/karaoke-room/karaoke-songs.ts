// ============================================================
// The Karaoke room's songs: what is left, and how it is said (plan S8 §6.7)
// ============================================================
//
// The singer sees songs, never credits. Under the hood a song up to twelve
// minutes is one credit in the ledger, and the Mercury Pitch Cloud
// subscription grants a number of them each month into it (db-worker
// revenuecat.ts). "Songs left" is what `/api/billing/me` says the app can
// spend: the subscription's songs and a signed-in singer's free song of the
// month, never credits bought on the web (owner, S7 D9 and D5; the server
// decides, db-worker app-songs.ts). The balance is never read as songs
// here, so a worker that does not say `songs` leaves them unknown.
//
// Nothing here buys anything. The paywall is KaraokeImport's, and its
// Subscribe goes through the shell (nativeShellApi().karaokeSubscription).
//
// The words are messages (karaoke-songs.cloud.messages.ts): each line below
// reads its own as it is called, so it follows the app's language where it
// is drawn. The days are written by the language layer too (formatDay).

import { createSignal, untrack } from 'solid-js'
import { fetchBillingMe } from '@/db/services/billing-service'
import { ensureSingerIdentity } from '@/db/services/singer-identity'
import { checkStoreSubscription } from '@/db/services/store-subscription-check'
import { authVersion, getAuthToken, getUserId, } from '@/db/services/user-service'
import { deviceNoun } from '@/lib/device-noun'
import { formatDay } from '@/lib/i18n/format'
import type { KaraokeRestoreOutcome } from '@/stores/native-shell-store'
import { KARAOKE_SONGS } from './karaoke-songs.cloud.messages'
import { forgetPlanOfOthers, notePlan, planNoted } from './plan-note'

/**
 * The songs a month the subscription grants, until the server says (owner,
 * 27 Sep: 20). The server's `perPeriod` wins wherever it is known. The price
 * is never ours to state: the paywall shows the store's own.
 */
export const KARAOKE_PLAN = Object.freeze({
  songsPerMonth: 20,
  /** The most unused songs carry over to (owner, S7 D4: 50). */
  carryOverCap: 50,
})

/** The subscription's name, in the stores and in the app, in every language
 *  (owner, S7 D2). */
export const CLOUD_NAME = 'Mercury Pitch Cloud'

/**
 * The days a separated song waits on the server for this phone to collect
 * it. The stems' R2 bucket expires them one day after they are written
 * (docs/claude/RUNPOD.md, "Stem storage lifecycle": `--expire-days 1` on the
 * `runpod/` and `runpod-dev/` prefixes), so the confirm sheet asks for about
 * a day and promises no more (owner, 28 Sep). The sentence says the day in
 * words (`collectOne`, `collectMore`): another number here needs another
 * sentence there, in every language.
 */
export const STEMS_KEPT_DAYS = 1

/** When to open the app again for a song, within what the stems are kept. */
export function collectLine(count: number): string {
  return count === 1
    ? KARAOKE_SONGS.collectOne(deviceNoun())
    : KARAOKE_SONGS.collectMore(deviceNoun())
}

export interface KaraokeSongs {
  /** Songs that can still be separated, or null until the server has said. */
  readonly left: number | null
  /** A Karaoke subscription that has not ended. */
  readonly subscribed: boolean
  /** When the next songs arrive, while subscribed. */
  readonly renewsAt: string | null
  /** Songs a month grants. */
  readonly perPeriod: number
  /** The most songs carried over; absent until the server has said. */
  readonly cap?: number
  /** The month's free song among those left, 1 or 0, for a signed-in
   *  singer (owner, S7 D5); absent where the server does not say. */
  readonly free?: number
  /** Whether the server gives this singer a free song each month at all,
   *  spent or not (db-worker getsFreeSong); absent where it does not say. */
  readonly monthly?: boolean
}

const UNKNOWN: KaraokeSongs = Object.freeze({
  left: null,
  subscribed: false,
  renewsAt: null,
  perPeriod: KARAOKE_PLAN.songsPerMonth,
})

/**
 * What the server said, and whose session it was asked with. Signing out does
 * not restart the app, so what is known must not outlive that session.
 */
interface Known {
  readonly who: string | null
  readonly songs: KaraokeSongs
}

/** Whose session is on this phone: null signed out, where the server names
 *  nobody. An account made of the phone's own identity has the same id, so
 *  the id alone would not tell. */
export function songsOwner(): string | null {
  const token = getAuthToken()
  return token === null || token === '' ? null : getUserId()
}

const [known, setKnown] = createSignal<Known>({ who: null, songs: UNKNOWN })

/** Whether the server has said anything of whoever is on this phone now.
 *  Nobody signed in has nothing to be said about. Reactive, on the session
 *  too. */
export function songsHeard(): boolean {
  authVersion()
  return known().who === songsOwner()
}

/** What is known of the songs of whoever is on this phone now. Reactive,
 *  like songsHeard. Until the server has said, a plan it named before the
 *  app last stopped still stands, with no count of the songs. */
export function karaokeSongs(): KaraokeSongs {
  if (songsHeard()) return known().songs
  const noted = planNoted(songsOwner())
  return noted === null
    ? UNKNOWN
    : { ...UNKNOWN, subscribed: true, renewsAt: noted.renewsAt }
}

/** How many times the server has answered, this session. */
let answers = 0

/**
 * How many times the server has said how the songs stand. What is known
 * stands when it does not answer, so a caller that has to know the
 * difference (an offer about to go on to the store by itself) counts.
 */
export function songsAnswers(): number {
  return answers
}

/**
 * Ask the server again. `identify` first gives this phone the identity a
 * separation needs (anonymous until the singer signs in), which is right at
 * the moment of an import and too eager on the way into the room. What is
 * known stands when the server does not answer. `userAction`: a person
 * pressed for this read just now (Restore purchase), so it goes even while
 * the API is out of reach (api-reachability.ts).
 */
export async function refreshKaraokeSongs(
  options: { identify?: boolean; userAction?: boolean } = {},
): Promise<KaraokeSongs> {
  if (options.identify === true) await ensureSingerIdentity()
  const who = songsOwner()
  forgetPlanOfOthers(who)
  const me = await fetchBillingMe(undefined, undefined, {
    userAction: options.userAction === true,
  })
  // No answer, or one about somebody who has signed out meanwhile.
  if (me === null || who !== songsOwner()) {
    return untrack(karaokeSongs)
  }
  answers += 1
  const next: KaraokeSongs =
    me.songs === undefined
      ? UNKNOWN
      : {
          left: me.songs.left,
          subscribed: me.songs.subscribed,
          renewsAt: me.songs.renewsAt,
          perPeriod: me.songs.perPeriod,
          cap: me.songs.cap,
          ...(me.songs.free === undefined ? {} : { free: me.songs.free }),
          ...(me.songs.monthly === undefined
            ? {}
            : { monthly: me.songs.monthly }),
        }
  setKnown({ who, songs: next })
  notePlan(next, who)
  return next
}

const [onTheWay, setOnTheWay] = createSignal(false)

/**
 * The store has said yes to a purchase or a restore, and the server has not
 * heard yet: it hears from RevenueCat's webhook, usually within seconds.
 * Meanwhile the room says the songs are on their way rather than showing
 * the paywall again.
 */
export const songsOnTheWay = onTheWay

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

/** The reads before the server is asked to check with the store itself:
 *  about nine seconds, by when the webhook has mostly come. */
const READS_BEFORE_CHECK = 4

/**
 * Ask the server again until it says subscribed, a few times, and settle
 * for what it last said. `refresh` is how to ask (refreshKaraokeSongs);
 * `asked` counts from 0, so a press can send its own first ask as itself.
 *
 * A webhook can be late or lost, so after READS_BEFORE_CHECK reads the
 * server asks RevenueCat, once, and is read again right away.
 */
export async function awaitSubscription(
  refresh: (asked: number) => Promise<KaraokeSongs>,
  options: {
    tries?: number
    everyMs?: number
    wait?: (ms: number) => Promise<void>
  } = {},
): Promise<KaraokeSongs> {
  const { tries = 10, everyMs = 3_000, wait = sleep } = options
  setOnTheWay(true)
  try {
    let heard = await refresh(0)
    for (let asked = 1; asked < tries && !heard.subscribed; asked += 1) {
      if (asked === READS_BEFORE_CHECK) {
        await checkStoreSubscription().catch(() => undefined)
      } else {
        await wait(everyMs)
      }
      heard = await refresh(asked)
    }
    return heard
  } finally {
    setOnTheWay(false)
  }
}

export function resetKaraokeSongsForTests(next: KaraokeSongs = UNKNOWN): void {
  setKnown({ who: songsOwner(), songs: next })
}

/** Within this month's grant, where "18 of 20" reads true. */
function withinMonth(state: KaraokeSongs): state is KaraokeSongs & {
  left: number
} {
  return (
    state.subscribed && state.left !== null && state.left <= state.perPeriod
  )
}

/**
 * The chip on the import row (S7b §4.3), where Import goes straight to
 * Files: "14 of 20 songs left" within a subscriber's month, "Your free song
 * this month" for a signed-in singer's one, and the plain count otherwise
 * (songs carried over, review access). Null where Import opens the offer or
 * the note instead, and while nothing is known.
 */
export function importChip(state: KaraokeSongs): string | null {
  const left = state.left
  if (left === null || left === 0) return null
  if (withinMonth(state)) {
    return KARAOKE_SONGS.chipOfMonth(left, { total: state.perPeriod })
  }
  if (!state.subscribed && state.free === 1 && left === 1) {
    return KARAOKE_SONGS.chipFree
  }
  return KARAOKE_SONGS.chip(left)
}

/** The line under Import a song (mock 4b, 4c); the songs left are its chip. */
export function importLine(state: KaraokeSongs): string {
  return state.left === 0 && !state.subscribed
    ? KARAOKE_SONGS.importWithCloud(deviceNoun())
    : KARAOKE_SONGS.importFiles
}

/** The Options row: its label and its value, or null while nothing is known. */
export function songsOptionRow(
  state: KaraokeSongs,
): { label: string; value: string } | null {
  if (state.left === null) return null
  if (withinMonth(state)) {
    return {
      label: KARAOKE_SONGS.rowOfMonth,
      value: KARAOKE_SONGS.rowOfMonthLeft(state.left, {
        total: state.perPeriod,
      }),
    }
  }
  return {
    label: KARAOKE_SONGS.row,
    value:
      state.left === 0
        ? KARAOKE_SONGS.rowNone
        : KARAOKE_SONGS.rowLeft(state.left),
  }
}

/** The confirm sheet's cost line for `count` songs (plan §6.2). */
export function confirmCostLine(state: KaraokeSongs, count: number): string {
  const after = state.left === null ? null : Math.max(0, state.left - count)
  const uses = withinMonth(state)
    ? KARAOKE_SONGS.usesOfMonth(count, { total: state.perPeriod })
    : KARAOKE_SONGS.uses(count)
  return after === null ? uses : `${uses} ${KARAOKE_SONGS.leftAfter(after)}`
}

/** "27 October", in the app's language: the day in the device's own time. */
export function formatRenewal(iso: string | null): string | null {
  if (iso === null) return null
  const when = new Date(iso)
  if (Number.isNaN(when.getTime())) return null
  return formatDay(when, { day: 'numeric', month: 'long' })
}

/** What the date of a subscription is: the next month's, its last day, or
 *  not known (plan-runs-out.ts). */
export type PlanDate = 'renews' | 'ends' | 'unknown'

/**
 * What a subscriber with none left is told instead of the offer (S7b
 * §4.3), after words that say none are left: when the next songs come. Not
 * that they used them, since a subscription moved here leaves its songs on
 * the account it came from. No day while the store has not said whether the
 * subscription renews on it.
 */
export function noSongsLeftLine(
  state: KaraokeSongs,
  date: PlanDate = 'renews',
): string {
  const day = formatRenewal(state.renewsAt)
  if (day === null || date === 'unknown') {
    return KARAOKE_SONGS.usedUp(state.perPeriod)
  }
  return date === 'ends'
    ? KARAOKE_SONGS.usedUpEnds({ day })
    : KARAOKE_SONGS.usedUpUntil(state.perPeriod, { day })
}

/**
 * When a signed-in singer's next free song comes: the 1st of next month.
 * The server counts the month in UTC (songMonth, db-worker
 * songs-allowance.ts), so the date is read in UTC too and is the 1st
 * wherever the phone is.
 */
export function nextFreeSongOn(now: Date = new Date()): string {
  const next = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1),
  )
  return formatDay(next, { day: 'numeric', month: 'long', timeZone: 'UTC' })
}

/** The offer's line above the plan, once the month's free song is used. */
export function nextFreeSongLine(now: Date = new Date()): string {
  return KARAOKE_SONGS.nextFree({ day: nextFreeSongOn(now) })
}

/**
 * A signed-in singer without a subscription whose month's free song is
 * used: the server counts it among the songs left (owner, S7 D5), so none
 * left means it is spent. Not for a singer the server says gets none a
 * month (`monthly` false): none left is then not a song spent, and no next
 * one is coming. An older server that does not say is read as before.
 */
export function freeSongUsed(state: KaraokeSongs, account: boolean): boolean {
  return (
    account && !state.subscribed && state.left === 0 && state.monthly !== false
  )
}

/**
 * A signed-in singer without a subscription the server gives no free song a
 * month (`monthly` false). Only the server's word counts: an older server
 * that does not say withholds nothing here.
 */
export function freeSongWithheld(
  state: KaraokeSongs,
  account: boolean,
): boolean {
  return account && !state.subscribed && state.monthly === false
}

/** The account, as /api/auth/me describes it. */
interface FreeSongAccount {
  readonly authProvider: string
  readonly email: string | null
  readonly emailVerified: boolean
}

/**
 * Whether confirming its email is what stands between this account and the
 * month's free song. The server gives it to an account that is not
 * anonymous, has an email and has confirmed it, without a subscription
 * (db-worker songs-allowance.ts getsFreeSong); the subscription is the
 * caller's to rule out (freeSongWithheld).
 */
export function confirmEmailForFreeSong(user: FreeSongAccount): boolean {
  return (
    user.authProvider !== 'anonymous' &&
    user.email !== null &&
    user.email !== '' &&
    !user.emailVerified
  )
}

/** Settings, Karaoke: the subscription's status line (plan §9). `date` is
 *  what its date means (plan-runs-out.ts); not known, no day is named.
 *  `heard`: whether the server has said (songsHeard). */
export function subscriptionStatusLine(
  state: KaraokeSongs,
  date: PlanDate = 'renews',
  heard = true,
): string {
  if (!state.subscribed) {
    return heard ? KARAOKE_SONGS.notSubscribed : KARAOKE_SONGS.notChecked
  }
  const day = formatRenewal(state.renewsAt)
  if (day === null || date === 'unknown') return KARAOKE_SONGS.subscribed
  return date === 'ends'
    ? KARAOKE_SONGS.runsUntil({ day })
    : KARAOKE_SONGS.renews({ day })
}

/**
 * What the store answered to Restore purchases, in the paywall and in
 * Settings alike (plan §6.7, §9), so the two can never say it differently.
 * `sign-in` has no line: both open the sign-in sheet for it.
 */
export function restoreNote(
  outcome: Exclude<KaraokeRestoreOutcome, 'sign-in'>,
): string {
  switch (outcome) {
    case 'restored':
      return KARAOKE_SONGS.restored
    case 'nothing':
      return KARAOKE_SONGS.nothingToRestore
    case 'unavailable':
      return KARAOKE_SONGS.purchasesUnavailable
    case 'no-server':
      return KARAOKE_SONGS.restoreNoServer
    case 'failed':
      return KARAOKE_SONGS.restoreFailed
  }
}
