// ============================================================
// The Cloud offer's state: whether it is up, who asked, and its caps
// ============================================================
//
// One offer, opened from several places (S7b §5): the Karaoke room's import
// gate, Settings' "See the plan", the onboarding's beat 9, and the
// onboarding's own Not now (owner, 20 Oct 2026), each counted by its own
// name. Each opens the same sheet (CloudOffer.tsx, mounted once by the
// native shell), so the caps live here, where every way in has to pass them.
//
// THE CAPS (S7 §5, kept by S7b §5) are for an offer the singer did not ask
// for. A tap on Import or on "See the plan" is the singer's own question and
// is always answered. An offer nobody asked for opens:
//   - at most once a session;
//   - never while a song plays, a run is paused mid-way or counting in, or
//     the microphone is listening;
//   - not for 7 days after a Not now, from any offer;
//   - never for a subscriber.
// No countdowns, struck-through prices or urgency words: that rule is the
// copy's, and CloudOffer.test.tsx reads the sheet for it.
//
// BEFORE ANY OFFER (S7 §3.9, E11). `askBeforeOffering` makes the singer's
// identity first (singer-identity.ts), then asks the server again and the
// store whether it holds the subscription: the store knows of a purchase
// before the server does, and a subscriber is never offered it again. It
// answers within three seconds; past that the offer opens on what is known.
//
// THE PRICE is the store's (S7b §4.3). `askCloudPlan` asks for it and keeps
// the answer (`cloudPlan`), so the onboarding, which opens no offer without
// one (onboarding-offer.ts), hands the sheet the price it saw.
//
// AFTER A SIGN-IN (TestFlight build 919). `settleCloudAfterSignIn` runs at
// the end of every way in (sign-in-landing.ts): a purchase this phone made
// signed out goes to the account through the store (karaoke-subscription.ts
// carryToAccount), and the server is asked again either way, so Settings
// and the room show the account as it now is, without a restart.
//
// SET ASIDE FOR A WAY IN (owner, 27 Dec 2026: signing up closed the offer,
// and it never came back). The free account under Subscribe, Sign in at the
// foot, and a Subscribe or a Restore purchase on a phone signed out of an
// account need the sign-in sheet or Keep, and one sheet is up at a time. So
// the offer is set aside with what was tapped (`setCloudOfferAside`), and
// comes back once that way in has ended (`returnToCloudOffer`): as it was
// when nobody signed in, and otherwise after asking whether the account is
// subscribed already, which it then says instead of a price. What was tapped
// goes on by itself only when our server answered: a Subscribe never goes to
// the store on a guess. Until it has answered, the next Subscribe on that
// offer asks it again first: the account may be paying already. An offer
// closed and opened again starts over, and there the store's own word holds
// a second purchase back (karaoke-subscription.ts paidAlready).

import { batch, createSignal } from 'solid-js'
import { ensureSingerIdentity } from '@/db/services/singer-identity'
import { trackEvent } from '@/lib/analytics'
import type { PremiumExerciseId } from '@/lib/domain/exercise-contracts'
import { ROOM_EVENTS } from '@/lib/free-taste'
import { micActive, singingCaptureActive } from '@/stores/mic-store'
import type { KaraokeCarryOutcome, KaraokeOffer, } from '@/stores/native-shell-store'
import { nativeRunControls, nativeShellApi } from '@/stores/native-shell-store'
import { showNotification } from '@/stores/notifications-store'
import { CLOUD_VIEW_EVENT } from './cloud-measure'
import type { KaraokeSongs } from './karaoke-songs'
import { awaitSubscription, karaokeSongs, refreshKaraokeSongs, songsAnswers, songsOnTheWay, } from './karaoke-songs'
import { KARAOKE_SONGS } from './karaoke-songs.cloud.messages'
import { planOnPhone } from './phone-plan'
import { planSignedOut } from './plan-note'

/**
 * Where an offer was opened from. The onboarding opens it at its end (beat
 * 9) and as its own Not now leaves (`onboarding-exit`), apart so the two
 * are counted apart. A premium room opens it in its own place once its free
 * taste is used (`room`, src/lib/free-taste.ts).
 */
export type CloudOfferSource =
  | 'import'
  | 'settings'
  | 'onboarding'
  | 'onboarding-exit'
  | 'room'

/** The offer itself, or what follows a yes from the store. */
export type CloudOfferView = 'offer' | 'subscribed'

/** Opened by the singer's own tap, so no cap applies. */
const ASKED_FOR: Readonly<Record<CloudOfferSource, boolean>> = {
  import: true,
  settings: true,
  onboarding: false,
  'onboarding-exit': false,
  room: true,
}

/** After a Not now, no offer nobody asked for, for this long (S7 §5). */
export const NOT_NOW_QUIET_MS = 7 * 24 * 60 * 60 * 1000

/** How long the offer waits for the identity, the server and the store. */
export const BEFORE_OFFER_MS = 3_000

/** When the last Not now was said, on this phone; settings sync skips it. */
const NOT_NOW_KEY = 'mp:cloud-offer-not-now'

export interface CloudOfferState {
  readonly source: CloudOfferSource
  readonly view: CloudOfferView
  /** The room that opened it, for `room`: the sheet names it. */
  readonly room?: PremiumExerciseId
  /** Back from a sign-in, and asking how the account stands. */
  readonly checking?: boolean
  /** Back from a sign-in that Subscribe or Restore purchase asked for: the
   *  tap to go on with. Taken once (`takeCloudOfferTap`). */
  readonly goOn?: CloudOfferTap
  /** Our server did not say how the account stands after the sign-in: until
   *  it has, Subscribe asks it again before the store. */
  readonly unanswered?: boolean
  /** And a Subscribe went no further for it. */
  readonly stopped?: boolean
}

/** A tap that needed a sign-in first. */
export type CloudOfferTap = 'subscribe' | 'restore'

/** An offer set aside while the singer signs in, and the tap it waits on. */
interface OfferAside {
  readonly offer: CloudOfferState
  readonly tap: CloudOfferTap | null
}

const [current, setCurrent] = createSignal<CloudOfferState | null>(null)

/** The offer that is up, or null. Reactive. */
export const cloudOffer = current

const [aside, setAside] = createSignal<OfferAside | null>(null)

const [guest, setGuest] = createSignal<Node | null>(null)

/**
 * Who stands by the offer's art while it is up, or null (S7b beat 9): the
 * onboarding's Merc, small beside the two lights, on the offer it opened.
 * The one Merc is moved into the sheet, not copied, and the sheet lets him
 * go as the offer closes. Reactive.
 */
export const cloudOfferGuest = guest

/** Merc by the art of the offer just opened; null to let him go. */
export function setCloudOfferGuest(node: Node | null): void {
  setGuest(node)
}

/** Whether the offer's sheet is up. Reactive. */
export function cloudOfferOpen(): boolean {
  return current() !== null
}

/**
 * Whether an offer is up, or set aside for a sign-in and coming back. What
 * goes on once the offer is over (the onboarding) waits for both. Reactive.
 */
export function cloudOfferHeld(): boolean {
  return current() !== null || aside() !== null
}

const [plan, setPlan] = createSignal<KaraokeOffer | null>(null)

/**
 * The month's plan at the store's own price, as the store last gave it, or
 * null before it has given one. The sheet opens on it, so an offer opened
 * once its price was in hand (the onboarding's, onboarding-offer.ts) shows
 * that price from its first frame instead of asking again. Reactive.
 */
export const cloudPlan = plan

/** Whether there is a store here to ask for a price at all. */
export function cloudPriceAskable(): boolean {
  return nativeShellApi()?.karaokeSubscription?.offer !== undefined
}

/**
 * Ask the store for the plan and its price: the plan, or null when it has
 * none to sell yet or there is no store. Rejects when the store cannot say.
 * Its answer is kept (cloudPlan), a plan or none.
 */
export async function askCloudPlan(): Promise<KaraokeOffer | null> {
  const ask = nativeShellApi()?.karaokeSubscription?.offer
  if (ask === undefined) {
    setPlan(null)
    return null
  }
  const found = await ask()
  setPlan(found)
  return found
}

/** Offers nobody asked for, this session. */
let unaskedThisSession = 0

/** Where storage is blocked, the session still remembers a Not now. */
let notNowThisSession: number | null = null

function lastNotNow(): number | null {
  try {
    const raw = localStorage.getItem(NOT_NOW_KEY)
    const at = raw === null ? Number.NaN : Number(raw)
    if (Number.isFinite(at)) return at
  } catch {
    // Blocked storage: fall back to this session's.
  }
  return notNowThisSession
}

function rememberNotNow(at: number): void {
  notNowThisSession = at
  try {
    localStorage.setItem(NOT_NOW_KEY, String(at))
  } catch {
    // Blocked storage: this session remembers.
  }
}

/**
 * The singer is singing, or about to: a song plays, a run is paused
 * mid-way or counting in, or the microphone is listening.
 */
export function singingNow(): boolean {
  const run = nativeRunControls()
  return (
    (run?.isPlaying() ?? false) ||
    (run?.isPaused() ?? false) ||
    (run?.isCountingIn?.() ?? false) ||
    micActive() ||
    singingCaptureActive()
  )
}

/** Why an offer nobody asked for would not open now. */
export type UnaskedRefusal = 'subscribed' | 'session' | 'not-now' | 'singing'

/** Why an offer nobody asked for would not open now, or null when it may. */
export function unaskedRefusal(
  now: number = Date.now(),
): UnaskedRefusal | null {
  // Signed out of an account that has it, or on a phone whose store account
  // pays for it, too: signing in is the way to it.
  if (
    karaokeSongs().subscribed ||
    songsOnTheWay() ||
    planSignedOut() ||
    planOnPhone()
  ) {
    return 'subscribed'
  }
  if (unaskedThisSession > 0) return 'session'
  const quietFrom = lastNotNow()
  if (quietFrom !== null && now - quietFrom < NOT_NOW_QUIET_MS) {
    return 'not-now'
  }
  if (singingNow()) return 'singing'
  return null
}

/** Ask the server until it has heard of the subscription the store sold. */
function waitForSongs(): Promise<KaraokeSongs> {
  return awaitSubscription(async () => refreshKaraokeSongs({ identify: true }))
}

/**
 * Open the offer, or what follows a yes from the store. An offer nobody
 * asked for passes the caps first and answers false when one holds it back.
 */
export function openCloudOffer(
  source: CloudOfferSource,
  view: CloudOfferView = 'offer',
  now: number = Date.now(),
): boolean {
  if (view === 'offer' && !ASKED_FOR[source]) {
    if (unaskedRefusal(now) !== null) return false
    unaskedThisSession += 1
  }
  setAside(null)
  setCurrent({ source, view })
  // A phone that pays already is shown no offer, so none is counted.
  if (view === 'offer' && !planOnPhone()) trackEvent(CLOUD_VIEW_EVENT[source])
  if (view === 'subscribed' && !karaokeSongs().subscribed) void waitForSongs()
  return true
}

/**
 * The offer in a premium room's place, its free taste used: opened by the
 * singer's tap on the room, so no cap applies. Counted as the offer's view
 * and as the room's own step on the way to it.
 */
export function openRoomOffer(room: PremiumExerciseId): void {
  setAside(null)
  setCurrent({ source: 'room', view: 'offer', room })
  if (planOnPhone()) return
  trackEvent(CLOUD_VIEW_EVENT.room)
  trackEvent(ROOM_EVENTS[room].offer)
}

/**
 * The store said yes: ask the server until it has heard, and say what
 * follows where the offer is still up. Closed meanwhile, nothing opens. A
 * caller that has already asked (a restore) passes `wait: false`.
 */
export function showCloudSubscribed(wait = true): void {
  const open = current()
  if (open !== null) setCurrent({ ...offerOf(open), view: 'subscribed' })
  if (wait) void waitForSongs()
}

/**
 * Close the offer. Not now (its button, Back, the backdrop, a swipe) keeps
 * offers nobody asked for away for a week; anything else does not.
 */
export function closeCloudOffer(
  how: 'not-now' | 'done',
  now: number = Date.now(),
): void {
  const open = current()
  setCurrent(null)
  setGuest(null)
  if (how === 'not-now' && open?.view === 'offer') rememberNotNow(now)
}

/** The offer as it opened: nothing of a sign-in, or of a tap, in it. */
function offerOf({ source, room }: CloudOfferState): CloudOfferState {
  return { source, view: 'offer', ...(room === undefined ? {} : { room }) }
}

/**
 * Set the offer aside while the singer signs in, with the tap that needed
 * it; null for the free account and for Sign in, which are no tap to go on
 * with. Its guest stays its own.
 */
export function setCloudOfferAside(tap: CloudOfferTap | null): void {
  const open = current()
  if (open === null) return
  batch(() => {
    setAside({ offer: offerOf(open), tap })
    setCurrent(null)
  })
}

/** The singer went somewhere else from the way in: the offer is over. */
export function dropCloudOfferAside(): void {
  if (aside() === null) return
  batch(() => {
    setAside(null)
    setGuest(null)
  })
}

/**
 * The way in the offer was set aside for has ended: the offer is back. Not
 * counted again as shown, and no cap applies: it is the one already up.
 * After a sign-in it asks first (askHow), and a singer who has the
 * subscription is told so, never offered it again.
 */
export async function returnToCloudOffer(signedIn: boolean): Promise<void> {
  const kept = aside()
  if (kept === null) return
  const { offer, tap } = kept
  if (signedIn) {
    await askHow(offer, tap)
    return
  }
  batch(() => {
    setAside(null)
    setCurrent(offer)
  })
}

/** Ask how the account stands with the offer up: one landed meanwhile, or
 *  our server has not said yet and `tap` waits for it. */
export async function recheckCloudOffer(
  tap: CloudOfferTap | null = null,
): Promise<void> {
  const open = current()
  if (open === null || open.view !== 'offer' || open.checking === true) return
  await askHow(offerOf(open), tap)
}

/** The offer up and asking how the account stands, then `tap` goes on. */
async function askHow(
  offer: CloudOfferState,
  tap: CloudOfferTap | null,
): Promise<void> {
  const back: CloudOfferState = {
    ...offer,
    checking: true,
    ...(tap === null ? {} : { goOn: tap }),
  }
  batch(() => {
    setAside(null)
    setCurrent(back)
  })
  const answersBefore = songsAnswers()
  // A person's own press, a sign-in or a Subscribe, led here: it is sent even
  // while the app holds back after a request nobody answered.
  const { songs, storeHolds } = await askBeforeOffering(undefined, {
    userAction: true,
  })
  // Closed meanwhile, or another offer is up: nothing opens by itself.
  if (current() !== back) return
  if (storeHolds || songs.subscribed) {
    setCurrent({ ...offer, view: 'subscribed' })
    if (!songs.subscribed) void waitForSongs()
    return
  }
  const answered = songsAnswers() > answersBefore
  const stands = answered ? offer : { ...offer, unanswered: true }
  if (tap === null) setCurrent(stands)
  // A restore can't charge, so it goes on without our server's word.
  else if (answered || tap === 'restore') setCurrent({ ...stands, goOn: tap })
  else setCurrent({ ...stands, stopped: true })
}

/** The tap to go on with, once: null when there is none, or not yet. */
export function takeCloudOfferTap(): CloudOfferTap | null {
  const open = current()
  if (open?.goOn === undefined || open.checking === true) return null
  const { goOn, ...rest } = open
  setCurrent(rest)
  return goOn
}

/** What is known just before an offer opens. */
export interface OfferFacts {
  /** What the server says now, or what was known before it. */
  readonly songs: KaraokeSongs
  /** The store holds the subscription for this singer. */
  readonly storeHolds: boolean
}

/**
 * Before an offer opens: the singer's identity (E11), the server's word on
 * the songs, and the store's on the subscription. Within BEFORE_OFFER_MS;
 * past that, what is known and no store, while the asks carry on. A
 * caller with an ask of its own before these passes its `deadline`, which
 * stands in for that wait, so the two share one (onboarding-offer.ts).
 * `userAction` is for an ask the singer's own press made (api-fetch.ts).
 */
export async function askBeforeOffering(
  deadline?: Promise<void>,
  options: { readonly userAction?: boolean } = {},
): Promise<OfferFacts> {
  const ask = (async (): Promise<OfferFacts> => {
    await ensureSingerIdentity()
    const storeSubscribed =
      nativeShellApi()?.karaokeSubscription?.storeSubscribed
    const [songs, storeHolds] = await Promise.all([
      refreshKaraokeSongs(options),
      storeSubscribed === undefined
        ? Promise.resolve(false)
        : storeSubscribed().catch(() => false),
    ])
    return { songs, storeHolds }
  })()
  let timer: ReturnType<typeof setTimeout> | undefined
  const wait =
    deadline ??
    new Promise<void>((resolve) => {
      timer = setTimeout(resolve, BEFORE_OFFER_MS)
    })
  const late = wait.then(
    (): OfferFacts => ({ songs: karaokeSongs(), storeHolds: false }),
  )
  try {
    return await Promise.race([ask, late])
  } finally {
    clearTimeout(timer)
  }
}

/**
 * After a sign-in: a subscription this phone bought signed out goes to the
 * account, and the server is asked again, until it has heard of the move.
 * Without a store (or one that has nothing of this phone's) it only asks
 * the server, so what Settings shows is the account's, not the phone's.
 */
export async function settleCloudAfterSignIn(): Promise<KaraokeCarryOutcome> {
  const carry = nativeShellApi()?.karaokeSubscription?.carryToAccount
  const carried =
    carry === undefined
      ? 'nothing'
      : await carry().catch(() => 'failed' as const)
  if (carried === 'moved') {
    showNotification(KARAOKE_SONGS.carried, 'success')
    await waitForSongs()
  } else {
    await refreshKaraokeSongs()
  }
  return carried
}

/**
 * "Replay the onboarding" (the Developer screen, test builds only): the
 * caps on an offer nobody asked for start over, nothing offered this
 * session and no Not now kept, so its beat 9 can open again.
 */
export function forgetUnaskedOffers(): void {
  unaskedThisSession = 0
  notNowThisSession = null
  try {
    localStorage.removeItem(NOT_NOW_KEY)
  } catch {
    // Nothing was kept.
  }
}

/** Tests: nothing open, nothing offered this session, no Not now kept. */
export function resetCloudOfferForTests(): void {
  setCurrent(null)
  setAside(null)
  setGuest(null)
  setPlan(null)
  forgetUnaskedOffers()
}
