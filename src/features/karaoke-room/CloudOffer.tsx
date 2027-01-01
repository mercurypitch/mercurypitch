// ============================================================
// CloudOffer — paywall B v2, "The path" (plan S7b §4)
// ============================================================
//
// The one place the app offers Mercury Pitch Cloud (owner, S7 D2). Opened by
// the import gate, by Settings' "See the plan" and later by the onboarding,
// through cloud-offer-store.ts, and drawn once by the native shell.
//
// LAYOUT (§4.1). A labelled "Not now" at the top right, there and tappable
// from the first frame. The two-lights art across the top, the kicker and
// the title, the three numbered steps (pick, split, sing: a real sequence,
// so the numbers stay), the plan row with the store's own price in the
// largest price type, one full-width Subscribe, the renewal terms, and the
// small links (CloudOfferLinks.tsx). Above the plan, one sentence says
// what is free without the subscription (`staysFree`): the owner put it
// back for 1.0, so the offer itself says the app is there to use without
// subscribing. The art gives up the two lines it takes.
//
// THE WORDS are messages (cloud-offer.cloud.messages.ts), and what each line
// promises is in its note there: read it before changing one, and the
// stores' rules with it. A line that waits to be read (the status line's) is
// kept as what reads it, so it follows the app's language while it is up.
//
// THE PRICE'S OWN SLOT (§4.3). The price, a placeholder while the store is
// asked, or Retry when it could not say. The store's other answers (none to
// sell, pending, failed, restored) are today's sentences, unchanged, on a
// line reserved under the plan row. The block they sit in is held at the
// foot of the sheet, so whatever is said there, Subscribe never moves.
// Subscribe can be tapped only with the price in view (App Store 3.1.2),
// and the renewal terms are there only with it: "Renews every month" over
// no price at all promised a renewal of nothing anybody could buy. A price
// the store gave before the sheet opened (cloudPlan, the onboarding's) is
// in the slot from the first frame.
//
// WHO IS ASKED WHAT (§4.3). Without an account, a text button under
// Subscribe offers the free song an account brings; it hands over to the
// account sheet the shell names (`onAccount`). It names the confirmed email
// because the server does (getsFreeSong, db-worker songs-allowance.ts;
// owner, 16 Oct): Apple, Google and an emailed code confirm it as the
// account is made, and a password account made on the web waits for its
// confirm link. A signed-in singer whose free
// song is used is told when the next one comes, above the plan; one the
// server gives none a month (`monthly` false) is never told that, and is
// asked to confirm their email only when /api/auth/me says it is not
// confirmed yet, which is what the server's rule asks (getsFreeSong). After a
// purchase on a phone without an account, Sign in opens the sign-in sheet
// the shell names (`onSignIn`): the singer has paid, so it is no offer.
// Sign in at the foot is for a singer whose account may have the plan
// already, from another phone or store: buying comes first here, and without
// it they could pay twice (owner, 1 Jan 2027, D-122).
//
// SUBSCRIBE WHEN THE STORE HAS IT (TestFlight build 919). A purchase this
// phone made signed out goes to the account signed in now, and the sheet
// says what follows a yes (`moved`). One filed under another account stays
// there, and the status line says so and names Restore purchase.
//
// MOTION (§4.4). About 1.2 s: the sheet rises, the art opens, the words and
// the steps arrive in turn while the line between the steps draws, then the
// plan, then Subscribe, and one light sweeps across it once. Transform and
// opacity only. Reduced motion: everything present, one 150 ms fade.
//
// MERC, SMALL BY THE ART, on the offer the onboarding opens (S7b beat 9):
// its one Merc, handed over through cloud-offer-store.ts (cloudOfferGuest),
// stands beside the two lights once the art has opened. Decorative, as he
// is everywhere: the hero is hidden from a screen reader.
//
// A NIGHT SURFACE IN EVERY THEME. The art is a dark stage and its fade ends
// on Obsidian, so the sheet keeps its own dark palette in the light theme
// as well (cloud-offer.module.css).

import type { Accessor, JSX } from 'solid-js'
import { createEffect, createMemo, createResource, createSignal, For, Match, on, onCleanup, onMount, Show, Switch, untrack, } from 'solid-js'
import { Sheet } from '@/components/mobile/Sheet'
import { Spinner } from '@/components/shared/Spinner'
import { readMe } from '@/db/services/auth-me-service'
import { accountHeld } from '@/db/services/auth-service'
import { trackEvent } from '@/lib/analytics'
import { deviceNoun } from '@/lib/device-noun'
import { isAppleTouchDevice } from '@/lib/device-tier'
import type { PremiumExerciseId } from '@/lib/domain/exercise-contracts'
import { EXERCISE_WARM_UP_PATH } from '@/lib/domain/exercise-contracts'
import { FREE_RUNS, ROOM_EVENTS } from '@/lib/free-taste'
import { exerciseName } from '@/stores/exercise-names'
import type { KaraokeOffer } from '@/stores/native-shell-store'
import { nativeShellApi } from '@/stores/native-shell-store'
import heroArt from './assets/paywall-two-lights.webp'
import { PURCHASE_EVENT } from './cloud-measure'
import { CLOUD_OFFER } from './cloud-offer.cloud.messages'
import styles from './cloud-offer.module.css'
import type { CloudOfferTap } from './cloud-offer-store'
import { askCloudPlan, closeCloudOffer, cloudOffer, cloudOfferGuest, cloudPlan, cloudPriceAskable, recheckCloudOffer, setCloudOfferAside, showCloudSubscribed, takeCloudOfferTap, } from './cloud-offer-store'
import { CloudOfferLinks } from './CloudOfferLinks'
import { awaitSubscription, CLOUD_NAME, confirmEmailForFreeSong, freeSongUsed, freeSongWithheld, KARAOKE_PLAN, karaokeSongs, nextFreeSongLine, noSongsLeftLine, refreshKaraokeSongs, restoreNote, songsOnTheWay, } from './karaoke-songs'
import { KARAOKE_SONGS } from './karaoke-songs.cloud.messages'
import { askPlanDate, planDate } from './plan-runs-out'

/**
 * The line under the title when a room opened the offer: the taste just
 * used, and what the subscription opens. The room is named as its bar names
 * it (exercise-names.ts).
 */
function roomOfferLine(id: PremiumExerciseId): string {
  const had =
    id === EXERCISE_WARM_UP_PATH
      ? CLOUD_OFFER.roomWarmUp
      : CLOUD_OFFER.roomRuns(FREE_RUNS[id] === 1 ? 'one' : 'more', {
          room: exerciseName(id),
        })
  return `${had} ${CLOUD_OFFER.roomOpens}`
}

/** The store a purchase waits on, where the phone says which. */
function storeHere(): 'store' | 'appStore' | 'googlePlay' {
  if (typeof navigator === 'undefined') return 'store'
  if (isAppleTouchDevice(navigator)) return 'appStore'
  if (/\bAndroid\b/u.test(navigator.userAgent)) return 'googlePlay'
  return 'store'
}

/**
 * When a Subscribe still waiting earns its second line. The store's yes can
 * take seconds after the password, most of all in the sandbox TestFlight
 * buys in: the owner waited about 10 s on a button that only greyed out
 * (mp-v0.8.41).
 */
export const SLOW_PURCHASE_MS = 8000

/** What the status line says while a Subscribe waits on the store. */
export function purchaseWaitLine(slow: boolean): string {
  return slow
    ? CLOUD_OFFER.stillWaiting(storeHere())
    : CLOUD_OFFER.waiting(storeHere())
}

/** What the status line says, kept as what reads it: a Solid setter handed
 *  a bare function would call it. */
interface Note {
  readonly read: () => string
}

/** Offline, Subscribe and Restore say so before they ask anything. */
const OFFLINE: Note = { read: () => CLOUD_OFFER.offline }

/** No connection at all, as the browser knows it. */
function isOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false
}

/** One step of the path: what happens, then the detail it needs. */
export interface CloudStep {
  readonly title: string
  readonly detail: string
}

/**
 * The three steps (§4.2), naming the device in hand. Android has no Files
 * app to name, so its first step says where the song comes from instead.
 * Each word is read as it is drawn, so the list stands as the language
 * changes.
 */
export function cloudSteps(platform?: string): readonly CloudStep[] {
  return [
    {
      get title() {
        return platform === 'android'
          ? CLOUD_OFFER.pickFromDevice(deviceNoun())
          : CLOUD_OFFER.pickFromFiles
      },
      get detail() {
        return CLOUD_OFFER.pickDetail
      },
    },
    {
      get title() {
        return CLOUD_OFFER.split
      },
      get detail() {
        return CLOUD_OFFER.splitDetail
      },
    },
    {
      get title() {
        return CLOUD_OFFER.sing(deviceNoun())
      },
      get detail() {
        return CLOUD_OFFER.singDetail
      },
    },
  ]
}

/** The store's price for the offer, asked for when it opens. */
type Price =
  | { readonly kind: 'asking' }
  | { readonly kind: 'priced'; readonly offer: KaraokeOffer }
  /** No store here, or none with a plan to sell yet. */
  | { readonly kind: 'unavailable' }
  /** The store could not say: Retry asks again. */
  | { readonly kind: 'failed' }

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/** The phone's reduced-motion setting, kept current while mounted. */
function reducedMotion(): Accessor<boolean> {
  const [reduced, setReduced] = createSignal(false)
  onMount(() => {
    if (typeof window.matchMedia !== 'function') return
    const query = window.matchMedia(REDUCED_MOTION_QUERY)
    setReduced(query.matches)
    const onChange = (event: MediaQueryListEvent): void => {
      setReduced(event.matches)
    }
    query.addEventListener('change', onChange)
    onCleanup(() => {
      query.removeEventListener('change', onChange)
    })
  })
  return reduced
}

const CloseGlyph = (): JSX.Element => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
  </svg>
)

/**
 * The song from step 1 to step 2: the voice and the music braided (the
 * colours are the stem mixer's, Vocal amber and Instrumental blue).
 */
const SongStrand = (): JSX.Element => (
  <svg
    class={styles.strand}
    viewBox="0 0 16 24"
    preserveAspectRatio="none"
    fill="none"
    stroke-width="2"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <path
      d="M8 0C11 2.5 11 5.5 8 8C5 10.5 5 13.5 8 16C11 18.5 11 21.5 8 24"
      stroke="#3b82f6"
      vector-effect="non-scaling-stroke"
    />
    <path
      d="M8 0C5 2.5 5 5.5 8 8C11 10.5 11 13.5 8 16C5 18.5 5 21.5 8 24"
      stroke="#f59e0b"
      vector-effect="non-scaling-stroke"
    />
  </svg>
)

/** From step 2 to step 3: the voice leaves, the music goes on alone. */
const MusicStrand = (): JSX.Element => (
  <svg
    class={styles.strand}
    viewBox="0 0 16 24"
    preserveAspectRatio="none"
    fill="none"
    stroke-width="2"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="cloud-voice-leaves" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f59e0b" />
        <stop offset="1" stop-color="#f59e0b" stop-opacity="0.05" />
      </linearGradient>
    </defs>
    <path
      d="M8 0C9 6 13 10 16 18"
      stroke="url(#cloud-voice-leaves)"
      vector-effect="non-scaling-stroke"
    />
    <path d="M8 0V24" stroke="#3b82f6" vector-effect="non-scaling-stroke" />
  </svg>
)

export interface CloudOfferProps {
  /** The platform the app runs on ('ios', 'android'); Files is iOS's word. */
  readonly platform?: string
  /**
   * Open the account sheet for the free account under Subscribe. The shell
   * names it; without one, the sign-in sheet every in-app "Sign in" opens.
   */
  readonly onAccount?: () => void
  /**
   * Sign in, once a purchase is made on a phone without an account. The
   * shell names it; without one, the same sign-in sheet.
   */
  readonly onSignIn?: () => void
  /**
   * Sign in first: the foot's Sign in, or Subscribe or Restore purchase on a
   * phone signed out of an account. The offer is set aside meanwhile, and
   * whoever opens the way in brings it back (returnToCloudOffer).
   */
  readonly onSignInFirst?: () => void
}

export function CloudOffer(props: CloudOfferProps): JSX.Element {
  const [price, setPrice] = createSignal<Price>({ kind: 'asking' })
  const [note, setNote] = createSignal<Note | null>(null)
  const [buying, setBuying] = createSignal(false)
  /** The store has taken longer than SLOW_PURCHASE_MS to answer. */
  const [slow, setSlow] = createSignal(false)
  const [restoring, setRestoring] = createSignal(false)
  const reduced = reducedMotion()

  const view = () => cloudOffer()?.view ?? null
  /** The premium room that opened it, its free taste used, or undefined. */
  const room = () => cloudOffer()?.room
  const title = (): string =>
    room() === undefined ? CLOUD_OFFER.title : CLOUD_OFFER.roomTitle
  // A memo: back from a sign-in the offer's state changes while it is up,
  // and only an offer that opens starts over.
  const offering = createMemo((): boolean => view() === 'offer')
  /** Which opening of the offer this is, for an answer that comes late. */
  let opening = 0

  // A signed-in singer the server gives no free song a month is asked to
  // confirm their email only when that is what stands in the way: the
  // account is read each time the offer opens for one. An account that
  // cannot be read is told nothing.
  const [askToConfirm] = createResource(
    () => offering() && freeSongWithheld(karaokeSongs(), accountHeld()),
    async (): Promise<boolean> => {
      const read = await readMe()
      return read.status === 'ok' && confirmEmailForFreeSong(read.me.user)
    },
  )

  /** Back from a sign-in, asking how the account stands. */
  const checking = (): boolean => cloudOffer()?.checking === true

  const openAccount = (): void => {
    if (props.onAccount === undefined) {
      closeCloudOffer('done')
      nativeShellApi()?.openSignIn?.()
      return
    }
    setCloudOfferAside(null)
    props.onAccount()
  }

  /** The way in, then `tap` goes on, where a tap needed it. */
  const signInFirst = (tap: CloudOfferTap | null, asked: number): void => {
    // Not now while the store was still starting: no sheet opens after it.
    if (asked !== opening || !offering()) return
    if (props.onSignInFirst === undefined) {
      closeCloudOffer('done')
      nativeShellApi()?.openSignIn?.()
      return
    }
    setCloudOfferAside(tap)
    props.onSignInFirst()
  }

  /** The foot's Sign in: the offer comes back, or says who is subscribed. */
  const signIn = (): void => {
    setNote(isOffline() ? OFFLINE : null)
    if (!isOffline()) signInFirst(null, opening)
  }

  const signInAfterPurchase = (): void => {
    closeCloudOffer('done')
    if (props.onSignIn === undefined) nativeShellApi()?.openSignIn?.()
    else props.onSignIn()
  }

  // The latest ask for the price is the one that stands.
  let asks = 0
  const askPrice = (): void => {
    if (!cloudPriceAskable()) {
      setPrice({ kind: 'unavailable' })
      return
    }
    asks += 1
    const mine = asks
    setPrice({ kind: 'asking' })
    void askCloudPlan().then(
      (found) => {
        if (mine !== asks) return
        setPrice(
          found === null
            ? { kind: 'unavailable' }
            : { kind: 'priced', offer: found },
        )
      },
      () => {
        if (mine === asks) setPrice({ kind: 'failed' })
      },
    )
  }

  createEffect(
    on(offering, (now) => {
      if (!now) return
      opening += 1
      setNote(null)
      // The store gave a price before the sheet opened: that one, at once.
      const known = untrack(cloudPlan)
      if (known !== null) setPrice({ kind: 'priced', offer: known })
      else if (untrack(price).kind !== 'priced') askPrice()
    }),
  )

  const priced = (): KaraokeOffer | null => {
    const now = price()
    return now.kind === 'priced' ? now.offer : null
  }

  /** Subscribe is at work: at the store, or on its way there again after the
   *  sign-in it needed. */
  const working = (): boolean =>
    buying() || (checking() && cloudOffer()?.goOn === 'subscribe')

  /** What the status line says: the store at work, its last answer, or why
   *  there is no price. */
  const said = (): string => {
    // While the store works, the line says so (purchaseWaitLine).
    if (buying()) return purchaseWaitLine(slow())
    const told = note()
    if (told !== null) return told.read()
    switch (price().kind) {
      case 'unavailable':
        return CLOUD_OFFER.notAvailable
      case 'failed':
        return CLOUD_OFFER.priceFailed
      default:
        return ''
    }
  }

  /** `again`: the same tap, going on after the sign-in it needed. */
  const subscribe = async (again = false): Promise<void> => {
    const api = nativeShellApi()?.karaokeSubscription
    const asked = opening
    setNote(null)
    // Offline, the store cannot answer: say so now, not after a wait.
    if (isOffline()) {
      setNote(OFFLINE)
      return
    }
    if (!again) trackEvent('cloud_subscribe_tap')
    if (cloudOffer()?.unanswered === true) {
      void recheckCloudOffer('subscribe')
      return
    }
    setBuying(true)
    const slowTimer = setTimeout(() => setSlow(true), SLOW_PURCHASE_MS)
    const outcome =
      api === undefined
        ? 'unavailable'
        : await api.subscribe().catch(() => 'failed' as const)
    clearTimeout(slowTimer)
    setSlow(false)
    setBuying(false)
    trackEvent(PURCHASE_EVENT[outcome])
    // Bought from a room's offer: the room's last step to the subscription.
    const from = room()
    if (outcome === 'purchased' && from !== undefined) {
      trackEvent(ROOM_EVENTS[from].trial)
    }
    switch (outcome) {
      case 'purchased':
      case 'moved':
        showCloudSubscribed()
        return
      case 'held-elsewhere':
        // It never moves by itself, since a phone can be shared (owner rule
        // D2): Restore purchase, in this sheet's footer, moves it.
        setNote({
          read: () =>
            accountHeld()
              ? CLOUD_OFFER.heldElsewhere
              : CLOUD_OFFER.heldElsewhereSignIn,
        })
        return
      case 'pending':
        setNote({ read: () => CLOUD_OFFER.pending })
        return
      case 'cancelled':
        return
      case 'sign-in':
        signInFirst('subscribe', asked)
        return
      case 'no-server':
        setNote({ read: () => CLOUD_OFFER.noServer })
        return
      case 'unavailable':
        setNote({ read: () => CLOUD_OFFER.notAvailable })
        return
      case 'failed':
        setNote(
          isOffline() ? OFFLINE : { read: () => CLOUD_OFFER.purchaseFailed },
        )
    }
  }

  const restore = async (): Promise<void> => {
    const api = nativeShellApi()?.karaokeSubscription
    const asked = opening
    setNote(null)
    if (isOffline()) {
      setNote(OFFLINE)
      return
    }
    setRestoring(true)
    const outcome =
      api === undefined
        ? 'unavailable'
        : await api.restore().catch(() => 'failed' as const)
    setRestoring(false)
    if (outcome === 'sign-in') {
      signInFirst('restore', asked)
      return
    }
    // The singer may have closed the offer meanwhile; nothing opens by itself.
    if (outcome === 'restored') {
      if (asked === opening && offering()) showCloudSubscribed()
      else
        void awaitSubscription(async () =>
          refreshKaraokeSongs({ identify: true }),
        )
      return
    }
    setNote({ read: () => restoreNote(outcome) })
  }

  // Back from the sign-in a tap needed: the tap goes on by itself.
  createEffect(
    on(
      () => cloudOffer()?.goOn !== undefined && !checking(),
      (ready) => {
        if (!ready) return
        const tap = takeCloudOfferTap()
        if (tap === 'subscribe') void subscribe(true)
        else if (tap === 'restore') void restore()
      },
    ),
  )

  // Or it does not: our server never said whether the account is subscribed,
  // and a purchase waits for that, or for another tap.
  createEffect(
    on(
      () => cloudOffer()?.stopped === true,
      (stopped) => {
        if (stopped) setNote({ read: () => CLOUD_OFFER.noServer })
      },
    ),
  )

  // Its answer came after the offer was back: the account is subscribed.
  createEffect(
    on(
      () => cloudOffer()?.unanswered === true && karaokeSongs().subscribed,
      (late) => {
        if (late) showCloudSubscribed(false)
      },
    ),
  )

  // None left: whether more come on the day is the store's to say.
  createEffect(() => {
    const songs = karaokeSongs()
    if (view() === 'subscribed' && songs.subscribed && songs.left === 0) {
      void askPlanDate()
    }
  })

  /** What the subscribed sheet says of the songs: here, or coming. */
  const songsArrival = (): string => {
    const songs = karaokeSongs()
    // Restored with the month's songs used, or moved here from an account,
    // which keeps them.
    if (songs.subscribed && songs.left === 0) {
      return `${CLOUD_OFFER.noneLeft} ${noSongsLeftLine(songs, planDate())}`
    }
    if (songs.subscribed) return CLOUD_OFFER.songsHere(songs.perPeriod)
    return songsOnTheWay() ? CLOUD_OFFER.songsComing : CLOUD_OFFER.songsLate
  }

  /** The same, and the account that keeps them, where there is none. */
  const doneLine = (): string =>
    accountHeld()
      ? songsArrival()
      : `${songsArrival()} ${CLOUD_OFFER.keepWithAccount(deviceNoun())}`

  const panelClass = (): string =>
    offering()
      ? `${styles.night} ${styles.panel} ${reduced() ? styles.still : styles.moving}`
      : styles.night

  return (
    <Sheet
      isOpen={view() !== null}
      close={() => {
        closeCloudOffer(offering() ? 'not-now' : 'done')
      }}
      ariaLabel={offering() ? title() : CLOUD_OFFER.subscribed}
      snap={offering() ? 'tall' : 'content'}
      class={panelClass()}
      backdropClass={styles.scrim}
    >
      <Switch>
        <Match when={offering()}>
          <div class={styles.offer} data-testid="cloud-offer">
            <button
              type="button"
              class={styles.notNow}
              onClick={() => {
                closeCloudOffer('not-now')
              }}
            >
              {CLOUD_OFFER.notNow}
            </button>
            <div class={styles.hero} aria-hidden="true">
              <div class={styles.heroBloom}>
                <img class={styles.heroArt} src={heroArt} alt="" />
              </div>
              <Show when={cloudOfferGuest()}>
                {(guest) => (
                  <div class={styles.heroGuest} data-testid="cloud-offer-guest">
                    {guest()}
                  </div>
                )}
              </Show>
            </div>
            <div class={styles.head}>
              <p class={styles.kicker}>{CLOUD_NAME}</p>
              <h2 class={styles.title}>{title()}</h2>
              <Show when={room()}>
                {(id) => (
                  <p class={styles.roomLine} data-testid="cloud-offer-room">
                    {roomOfferLine(id())}
                  </p>
                )}
              </Show>
            </div>
            <ol class={styles.path}>
              <For each={cloudSteps(props.platform)}>
                {(step, index) => (
                  <li class={styles.step}>
                    <span class={styles.stepMark} aria-hidden="true">
                      {index() + 1}
                    </span>{' '}
                    <span class={styles.stepText}>
                      <span class={styles.stepTitle}>{step.title}</span>{' '}
                      <span class={styles.stepDetail}>{step.detail}</span>
                    </span>
                    {index() === 0 ? <SongStrand /> : null}
                    {index() === 1 ? <MusicStrand /> : null}
                  </li>
                )}
              </For>
            </ol>
            <div class={styles.deal}>
              <p class={styles.staysFree}>{CLOUD_OFFER.staysFree}</p>
              <Show when={freeSongUsed(karaokeSongs(), accountHeld())}>
                <p class={styles.freeLine}>{nextFreeSongLine()}</p>
              </Show>
              <Show
                when={
                  freeSongWithheld(karaokeSongs(), accountHeld()) &&
                  askToConfirm() === true
                }
              >
                <p class={styles.freeLine}>{KARAOKE_SONGS.confirmEmail}</p>
              </Show>
              <div class={styles.plan}>
                <p class={styles.planText}>
                  <span class={styles.planTitle}>
                    {KARAOKE_SONGS.perMonth(karaokeSongs().perPeriod)}
                  </span>{' '}
                  <span class={styles.planDetail}>
                    {CLOUD_OFFER.carryOver(
                      karaokeSongs().cap ?? KARAOKE_PLAN.carryOverCap,
                    )}
                  </span>
                </p>
                <div class={styles.priceSlot} data-testid="cloud-price">
                  <Switch>
                    <Match when={checking() ? null : priced()}>
                      {(offer) => (
                        <>
                          <span class={styles.amount}>{offer().priceText}</span>{' '}
                          <span class={styles.per}>{CLOUD_OFFER.perMonth}</span>
                        </>
                      )}
                    </Match>
                    <Match when={checking() || price().kind === 'asking'}>
                      <span class={styles.asking}>
                        <span class={styles.srOnly}>
                          {CLOUD_OFFER.askingPrice}
                        </span>
                      </span>
                    </Match>
                    <Match when={price().kind === 'failed'}>
                      <button
                        type="button"
                        class={styles.retry}
                        onClick={askPrice}
                      >
                        {CLOUD_OFFER.retry}
                      </button>
                    </Match>
                  </Switch>
                </div>
              </div>
              <p class={styles.status} role="status">
                {said()}
              </p>
              <button
                type="button"
                class={styles.subscribe}
                disabled={priced() === null || checking() || buying()}
                aria-busy={working() ? 'true' : undefined}
                onClick={() => void subscribe()}
              >
                <Show when={working()} fallback={CLOUD_OFFER.subscribe}>
                  <span class={styles.subscribeBusy}>
                    <Spinner size={18} />
                    {CLOUD_OFFER.subscribing}
                  </span>
                </Show>
              </button>
              <Show when={!accountHeld()}>
                <button
                  type="button"
                  class={styles.freeAccount}
                  onClick={openAccount}
                >
                  {CLOUD_OFFER.freeAccount}
                </button>
              </Show>
            </div>
            <div class={styles.fine}>
              {/* Terms for a renewal only with the price it renews at. */}
              <Show when={priced()}>
                <p class={styles.terms} data-testid="cloud-terms">
                  {CLOUD_OFFER.terms}
                </p>
              </Show>
              <CloudOfferLinks
                signedOut={!accountHeld()}
                busy={restoring() || buying() || checking()}
                restoring={restoring()}
                onSignIn={signIn}
                onRestore={() => void restore()}
              />
            </div>
          </div>
        </Match>
        <Match when={view() === 'subscribed'}>
          <div class={styles.done} data-testid="cloud-subscribed">
            <div class={styles.doneHead}>
              <h2 class={styles.doneTitle}>{CLOUD_OFFER.subscribed}</h2>
              <button
                type="button"
                class={styles.doneClose}
                aria-label={CLOUD_OFFER.close}
                onClick={() => {
                  closeCloudOffer('done')
                }}
              >
                <CloseGlyph />
              </button>
            </div>
            <p class={styles.doneText}>{doneLine()}</p>
            <div class={styles.doneActions}>
              <Show when={!accountHeld()}>
                <button
                  type="button"
                  class={styles.subscribe}
                  onClick={signInAfterPurchase}
                >
                  {CLOUD_OFFER.signIn}
                </button>
              </Show>
              <button
                type="button"
                class={styles.doneSecondary}
                onClick={() => {
                  closeCloudOffer('done')
                }}
              >
                {accountHeld() ? CLOUD_OFFER.done : CLOUD_OFFER.later}
              </button>
            </div>
          </div>
        </Match>
      </Switch>
    </Sheet>
  )
}
