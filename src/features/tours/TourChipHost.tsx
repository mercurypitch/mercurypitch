// ============================================================
// TourChipHost — a tab's first-visit tour offer, by the page title
// ============================================================
//
// The coach's chip at the top of the main content column. It replaces the
// corner toast that offered a tab's tour, which landed over whatever the
// singer was doing. It floats there, from an anchor that takes no room, in
// the free room by the page title, or the nearest free spot (TourChip,
// chip-place.ts): showing it and taking it down move nothing on the page,
// and it covers no text, control or stage. Where a phone's column has no
// room at all (the Sing and Piano stages), it may stand in the top bar,
// between its title and its buttons. What it keeps from the toast, each
// pinned in TourChipHost.test.tsx:
//
// - One offer per tab, ever. `pitchperfect_page_tour_offered_<tab>` is
//   written, and tour_offer sent, once the chip has been seen (at least half
//   of it on screen: TourChip's onSeen), and never for a chip that was not:
//   Path restores its scroll below the chip, and an offer scrolled away
//   comes back on the next visit. Storage that cannot be written takes the
//   chip down as it is seen: the offer could never be recorded, so it would
//   come back on every visit. A Merc tour the chip started whose code did
//   not arrive hands the offer back: the key goes, and the chip that comes
//   back as Merc lets go is that same offer, spent by Not now or a tour
//   that starts but not by being seen, so a later visit (the page chunk
//   recovery reloads to is one) offers the tour again. A tour started by
//   another door (the showcase's end, First Light's Map) spends the offer
//   too (room-tour.ts), so the chip never offers a tour that was just shown.
// - Nothing while `paused` (First Light, the plan, What's New, the takeover
//   still deciding), while Merc has the screen (coachBusy: a Merc tour,
//   asked for or running, or the showcase), or while something is open over
//   the page the tour shows (a drill, Zen: src/lib/tour-screen.ts), whose
//   tour would point past it; the legacy spotlight is checked when an offer
//   is due. The pause is a memo, so a re-read that says the
//   same thing changes nothing. When it lifts, the offer waits a microtask:
//   First Light's Map lifts it in the same handler that starts a room's
//   tour, and the offer must not land on that tour.
// - One chip at a time. A tab change, the pause rising, and a page asking
//   for the offer to go (a drill or a stage replacing what the tour walks:
//   removeNotificationsByChannel on TOUR_OFFER_CHANNEL, which bumps
//   tourOfferRetired) each retire it.
//
// - Home's offer is the way back into One song for somebody who said "Not
//   now" to it (one-song-store.ts): the same chip, each time they come Home,
//   until they take it or close it.
//
// What is new:
//
// - A tab with a Merc tour (COACH_TOURS) offers it with Merc's line; any
//   other tab with a legacy page tour offers that, with the toast's own line.
//   Either starts through startRoomTour (room-tour.ts), as every door does.
// - A tab change ends a running Merc tour, reported as an exit at its step,
//   and the legacy spotlight starting ends one too: the two never run
//   together (R11).
// - A contextual tour (the stem mixer's, offerTourOnce) asks through
//   requestTourChip and shows in the same place, under the same rules.
// - The chip itself (src/components/coach/TourChip.tsx) loads with the first
//   offer, not with the app. Karaoke Night shows the same chip, which makes
//   it a chunk of its own, and most visits never see an offer. An offer
//   waits for it, so the offer is still written as the chip shows: one that
//   cannot load is not spent, and comes back on the next visit. The watch
//   that says the chip was seen lives in that chunk too.

import type { Component, JSX } from 'solid-js'
import { createComponent, createEffect, createMemo, createSignal, on, Show, } from 'solid-js'
import type { TourChipProps } from '@/components/coach/TourChip'
import { ONE_SONG_BACK } from '@/features/onboarding/one-song/one-song-back.messages'
import { TAB_HOME } from '@/features/tabs/constants'
import { coachActive, coachBusy } from '@/lib/coach-state'
import { trackTour } from '@/lib/guide-funnel'
import { tabName } from '@/lib/tab-names'
import type { TourKey } from '@/lib/tour-ids'
import { tourDetours } from '@/lib/tour-screen'
import { hasPageTour, pageTourKey, tourOfferRetired, walkthroughActive, } from '@/stores'
import { openOneSong } from '@/stores/onboarding-store'
import { keepOneSong, oneSongWaits } from '@/stores/one-song-store'
import type { ActiveTab } from '@/types'
import { COACH_TOURS } from './coach-tours'
import { startRoomTour, tourOfferKey } from './room-tour'
import styles from './TourChipHost.module.css'

/**
 * What a legacy tour's line ("New to Home? Take a quick tour.") shrinks to
 * where it does not fit: words of it, so it stays the button's name. A draft.
 */
export const QUICK_TOUR_SHORT = 'Quick tour'

/** A contextual tour's offer: shown in the tab chip's place, once ever. */
export interface TourChipRequest {
  /** The tour, as the offer is reported. */
  key: TourKey
  /** Written as the chip shows, so the tour is offered once. */
  storageKey: string
  line: string
  /** Words of `line` it shrinks to where it does not fit. */
  short?: string
  onStart: () => void
}

interface Chip {
  /** A legacy or contextual tour's own line; a Merc tour's is the chip's. */
  line?: string
  short?: string
  start: () => void
  /** The chip has been on screen: spend the offer and report it. */
  seen: () => void
  /** Not now: an offer handed back is spent here, as it was not on sight. */
  dismissed?: () => void
}

const [request, setRequest] = createSignal<TourChipRequest | null>(null)

/** Offers a contextual tour (the stem mixer's) in the chip's place. */
export function requestTourChip(req: TourChipRequest): void {
  setRequest(req)
}

const [chipView, setChipView] = createSignal<Component<TourChipProps> | null>(
  null,
)
let chipLoading: Promise<boolean> | null = null

/**
 * Loads the chip, once: true when it is there to draw. A load that fails is
 * tried again by the next offer.
 */
export function warmTourChip(): Promise<boolean> {
  chipLoading ??= import('@/components/coach/TourChip').then(
    (chipModule) => {
      setChipView(() => chipModule.TourChip)
      return true
    },
    () => {
      chipLoading = null
      return false
    },
  )
  return chipLoading
}

/** The chip, once it has loaded; an offer is only made when it has. */
function LoadedTourChip(props: TourChipProps): JSX.Element {
  const view = chipView()
  return view === null ? null : createComponent(view, props)
}

/**
 * The coach's end (start.ts), loaded only when there is a Merc tour to end:
 * none has to be ended before one has started.
 */
const loadCoach = () => import('@/components/coach/start')

/** Ends the Merc tour that runs or is loading. With none, nothing loads. */
function endMercTour(): void {
  if (coachActive() === null) return
  void loadCoach().then((coach) => coach.endCoachTour())
}

/** True when the offer under `key` was made already, or cannot be recorded. */
function offeredAlready(key: string): boolean {
  try {
    return localStorage.getItem(key) === 'true'
  } catch {
    return true
  }
}

/** Records the offer under `key`; false when storage will not take it. */
function recordOffer(key: string): boolean {
  try {
    localStorage.setItem(key, 'true')
    return true
  } catch {
    return false
  }
}

/** Takes the offer under `key` back, so the tab offers its tour again. */
function returnOffer(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // Storage that will not change keeps the offer spent.
  }
}

/** The app's top bar, over the main column (App.tsx): the first header drawn. */
const appBar = (): Element | null => document.querySelector('header')

export interface TourChipHostProps {
  tab: () => ActiveTab
  /** Something else has the screen, or is still deciding whether it will. */
  paused: () => boolean
}

export function TourChipHost(props: TourChipHostProps): JSX.Element {
  const [chip, setChip] = createSignal<Chip | null>(null)
  const pausedNow = createMemo(
    () =>
      props.paused() || coachBusy() || tourDetours([props.tab()]).length > 0,
  )
  // The tabs whose offer a Merc tour that did not load handed back, by key.
  const handedBack = new Set<string>()

  // Either kind of tour, started as every door starts one; a Merc tour that
  // loads after the singer has left its tab does not start, and one whose
  // code did not arrive hands its offer back.
  const startTour = (tab: ActiveTab): void => {
    // Asked once the tour has loaded, outside any tracking.
    const stillOnTab = (): boolean => props.tab() === tab
    const key = tourOfferKey(tab)
    startRoomTour(tab, stillOnTab, () => {
      handedBack.add(key)
      returnOffer(key)
    })
  }

  // Spends the offer under `key` once the chip is seen, and reports it for
  // `tour` (none to report for a tab without a key); storage that will not
  // take it takes the chip down.
  const spend = (key: string, tour: TourKey | null) => (): void => {
    if (!recordOffer(key)) setChip(null)
    else if (tour !== null) trackTour('tour_offer', tour)
  }

  const showWayBack = (tab: ActiveTab): void => {
    if (chipView() === null) {
      void warmTourChip().then((ready) => {
        if (ready) offer(tab)
      })
      return
    }
    setChip({
      line: ONE_SONG_BACK.line,
      short: ONE_SONG_BACK.short,
      start: openOneSong,
      seen: () => undefined,
      dismissed: () => keepOneSong('over'),
    })
  }

  const offer = (tab: ActiveTab): void => {
    // The microtask path can find the singer elsewhere already, or a
    // contextual offer on screen that came due as the pause lifted: that
    // one stays, and this tab's offer is not spent where nobody saw it.
    if (props.tab() !== tab || pausedNow() || chip() !== null) return
    if (walkthroughActive()) return
    // Whoever said "Not now" to One song has the way back to it here, until
    // they take it or close it. Home's own tour is offered after that.
    if (tab === TAB_HOME && oneSongWaits()) {
      showWayBack(tab)
      return
    }
    const entry = COACH_TOURS[tab]
    if (entry === undefined && !hasPageTour(tab)) return
    const key = tourOfferKey(tab)
    if (offeredAlready(key)) return
    // The chip first, then the offer, so it is written as the chip is seen.
    if (chipView() === null) {
      void warmTourChip().then((ready) => {
        if (ready) offer(tab)
      })
      return
    }
    const line = entry
      ? undefined
      : `New to ${tabName(tab)}? Take a quick tour.`
    const short = entry ? undefined : QUICK_TOUR_SHORT
    const start = (): void => startTour(tab)
    if (handedBack.has(key)) {
      // The offer handed back, shown again: seen already, and reported.
      setChip({
        line,
        short,
        start,
        seen: () => undefined,
        dismissed: () => {
          handedBack.delete(key)
          recordOffer(key)
        },
      })
      return
    }
    setChip({
      line,
      short,
      start,
      // The offer does not depend on a key to report; only the report does.
      seen: spend(key, entry ? entry.key : pageTourKey(tab)),
    })
  }

  // A tab change ends a Merc tour on the tab left behind.
  createEffect(on(() => props.tab(), endMercTour, { defer: true }))
  // The legacy spotlight and a Merc tour never run together.
  createEffect(
    on(walkthroughActive, (active) => {
      if (active) endMercTour()
    }),
  )
  // A drill or a stage replaced what the offered tour walks.
  createEffect(on(tourOfferRetired, () => setChip(null), { defer: true }))

  createEffect(
    on([() => props.tab(), pausedNow], ([tab, isPaused], prev) => {
      setChip(null)
      if (isPaused) return
      // Just after a pause lifts, a microtask later: a contextual offer
      // that came due with it goes first.
      const offerHere = (): void => offer(tab)
      if (prev?.[1] === true) queueMicrotask(offerHere)
      else offerHere()
    }),
  )

  // A contextual offer shows when nothing holds the screen, and the chip is
  // there to draw: its load makes this run again.
  createEffect(
    on([request, pausedNow, chipView], ([req, isPaused, view]) => {
      if (req === null || isPaused) return
      if (view === null) {
        void warmTourChip()
        return
      }
      setRequest(null)
      if (walkthroughActive() || offeredAlready(req.storageKey)) return
      setChip({
        line: req.line,
        short: req.short,
        start: req.onStart,
        seen: spend(req.storageKey, req.key),
      })
    }),
  )

  // Keyed: each offer is a chip of its own, watched for being seen anew.
  // The slot is the chip's anchor in the column, and takes no room in it.
  return (
    <Show when={chip()} keyed>
      {(shown) => {
        let slot: HTMLDivElement | undefined
        return (
          <div ref={slot} class={styles.slot}>
            <LoadedTourChip
              line={shown.line}
              short={shown.short}
              room={{
                column: () => slot?.parentElement ?? null,
                bar: appBar,
              }}
              onSeen={shown.seen}
              onStart={() => {
                setChip(null)
                shown.start()
              }}
              onDismiss={() => {
                setChip(null)
                shown.dismissed?.()
              }}
            />
          </div>
        )
      }}
    </Show>
  )
}
