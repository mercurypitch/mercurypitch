// ============================================================
// How the layer ends: the way out, and past the line
// ============================================================
//
// Two ways to the end, and beat 9, the Cloud offer, on both
// (onboarding-offer.ts has its rules: once an install, held out of one in
// ten, never to a subscriber, and only with the store's price in hand):
//
//   the way out    Skip on the first note, or Back from any beat, which is
//                  Not now, once asked (skip-ask.tsx). The onboarding is over
//                  for good, its mic shut in the tap (owner, 20 Oct 2026).
//                  Then the offer when it is due, counted apart from the
//                  end's and never after a refused mic (S7b E5); else the
//                  alley at once. The layer waits on the asks before the
//                  offer, its Skip busy and the beat out of reach, and a
//                  second way out while they are out leaves at once. The
//                  range on its own goes back to Keep
//   past the line  its Continue, or Skip on it. The onboarding is over for
//                  good at once. Then Keep, where a skipped range or reveal
//                  left it for after the line, but not after a skipped line:
//                  nothing has been sung since that is worth an account; then
//                  the offer when it is due, never after a refused mic; then
//                  the last beat, pitch is one part of singing and three
//                  doors (NextView.tsx)
//
// WHAT COUNTS AS FINISHED is a line sung: counted done as the last beat, or
// the offer before it, comes up. A line skipped with none of it sung is not
// (owner, 22 Dec 2026): it is counted as a Not now, in the tap, though it goes
// on to the same last beat. Nor is Continue without the mic, which goes to the
// alley. Skip in another go at a line already sung is its Continue, Keep and
// all: that singer sang.
//
// Once the line has been sung, the way out finishes the onboarding too, from
// its score or from wherever Keep's "Find your range first" has taken the
// layer since: the end's offer, then the last beat. A sung line never ends as
// a Not now. On the last beat itself there is nothing left to go to, and the
// way out is the alley.

import type { Accessor } from 'solid-js'
import { createEffect, createSignal, on, onCleanup, untrack } from 'solid-js'
import { offerBeat } from './offer-beat'
import type { OnboardingEntry } from './onboarding-layer'
import { countFinished, leaveOnboarding, markFinished, markNotNow, markUnsung, } from './onboarding-layer'
import type { OfferSkip } from './onboarding-offer'
import type { OnboardingBeat } from './onboarding-words'

export interface LayerEndDeps {
  readonly entry: OnboardingEntry
  readonly leaving: () => boolean
  /** The beat on screen: the one the way out is taken from. */
  readonly beat: Accessor<OnboardingBeat>
  /** On to the offer's own beat, under its sheet. */
  readonly toOffer: () => void
  /** On to the last beat: where to go next. */
  readonly toNext: () => void
  /** Keep, where it was left for after the line; false when none is to come. */
  readonly keepLeft: () => boolean
  /** Every beat's mic shut, and nothing left to come by itself. */
  readonly shut: () => void
  /** The mic refused, or would not open, and not granted since. */
  readonly micRefused: () => boolean
  /** The line is scored: the offer's asks begin, to be in by its Continue. */
  readonly scored: () => boolean
  /** Merc, who goes with the offer, small by its art. */
  readonly merc: () => HTMLElement | null
}

export interface LayerEnd {
  /** The way out has been taken: never undone. */
  readonly exiting: () => boolean
  /** Its asks are out: the layer waits on them before it goes. */
  readonly deciding: Accessor<boolean>
  /** The beat it was taken from, for the layer's name under its offer. */
  readonly leftFrom: Accessor<OnboardingBeat | null>
  /** The line's Continue was tapped, and the offer is being decided. */
  readonly continuing: Accessor<boolean>
  /** The line is past, sung or skipped: what follows it comes next. */
  readonly lineDone: () => boolean
  /**
   * The offer has opened. Its free account opens Keep, whose "Find your
   * range first" runs the range here and brings Keep back after the reveal:
   * that Keep closing is the end, not a second line.
   */
  readonly offered: () => boolean
  /** The way out. */
  readonly notNow: () => void
  /** The line's Continue. */
  readonly continueLine: () => void
  /** Skip on the line: past it, unsung, or on as Continue goes once sung. */
  readonly skipLine: () => void
  /** Continue without the mic: the alley, and a finish only with a line sung. */
  readonly withoutMic: () => void
  /**
   * Past the line, with Keep behind it: the offer when it is due, else the
   * last beat, at once where nothing has to be asked first (`continuing` is
   * false then).
   */
  readonly finishLine: () => void
  /** The last beat, once the offer and what it handed over to have closed. */
  readonly showNext: () => void
}

export function createLayerEnd(deps: LayerEndDeps): LayerEnd {
  // This install's group (none in a build without Cloud), drawn as its
  // onboarding first opens, so every install that starts it has one.
  const beat9 = offerBeat()
  if (deps.entry === 'onboarding') beat9.group()
  // The offer's price, asked now: it makes no identity, so it can be, and
  // the offer then waits on the store only when the store is slow.
  const price = deps.entry === 'onboarding' ? beat9.price() : null

  let exiting = false
  let lineDone = false
  /** The line has been sung and scored, whatever is made of it since. */
  let sung = false
  let offered = false
  /** The last beat has been asked for: nothing comes after it. */
  let last = false
  const [deciding, setDeciding] = createSignal(false)
  const [leftFrom, setLeftFrom] = createSignal<OnboardingBeat | null>(null)
  const [continuing, setContinuing] = createSignal(false)

  let offerAsks: Promise<OfferSkip | null> | null = null
  createEffect(
    on(
      deps.scored,
      (scored) => {
        if (!scored) return
        sung = true
        offerAsks ??= beat9.prepare(price)
      },
      { defer: true },
    ),
  )

  /** The offer is up: Merc goes with it. */
  const showOffer = (): void => {
    offered = true
    beat9.setGuest(deps.merc())
    deps.toOffer()
  }
  onCleanup(() => {
    // A layer gone with the offer still up takes its Merc back from it.
    const guest = beat9.guest()
    if (guest !== null && guest === deps.merc()) beat9.setGuest(null)
  })

  const showNext = (): void => {
    if (last || untrack(deps.leaving)) return
    last = true
    setContinuing(false)
    setDeciding(false)
    countFinished()
    deps.toNext()
  }

  const finishLine = (): void => {
    if (untrack(continuing) || untrack(deps.leaving) || exiting || last) return
    // Nothing to ask: on at once, not by way of a button shown working.
    if (untrack(deps.micRefused) || beat9.skipNow() !== null) {
      showNext()
      return
    }
    setContinuing(true)
    // At its score the line shows its Continue working. Left in another go at
    // it, it has none, and a mic to tap: the layer waits out of reach.
    if (!untrack(deps.scored)) setDeciding(true)
    const asks = offerAsks ?? beat9.prepare(price)
    // The way on while the asks are out takes over: no offer over it.
    const stands = (): boolean => !untrack(deps.leaving) && !exiting && !last
    void beat9.open(asks, stands).then((opened) => {
      if (!stands()) return
      setContinuing(false)
      setDeciding(false)
      if (!opened) {
        showNext()
        return
      }
      countFinished()
      showOffer()
    })
  }

  const continueLine = (): void => {
    if (untrack(continuing) || untrack(deps.leaving) || exiting) return
    lineDone = true
    markFinished()
    if (!deps.keepLeft()) finishLine()
  }

  /**
   * The way out once the line is done: it finishes the onboarding.
   * Continue's own asks, when they are out already, decide for both; a second
   * tap while they are out goes on to the last beat at once, and from the
   * last beat to the alley.
   */
  const finishOnNotNow = (): void => {
    if (last) {
      leaveOnboarding('finished')
      return
    }
    if (untrack(deciding)) {
      showNext()
      return
    }
    deps.shut()
    setDeciding(true)
    if (!untrack(continuing)) finishLine()
  }

  const skipLine = (): void => {
    if (untrack(deps.leaving) || exiting || last) return
    if (sung && !untrack(continuing)) {
      deps.shut()
      continueLine()
      return
    }
    lineDone = true
    if (!sung) markUnsung()
    finishOnNotNow()
  }

  const withoutMic = (): void => {
    if (sung) countFinished()
    leaveOnboarding('without-mic')
  }

  const notNow = (): void => {
    if (deps.entry !== 'onboarding' || exiting) {
      leaveOnboarding('not-now')
      return
    }
    if (sung && !lineDone) {
      lineDone = true
      markFinished()
    }
    if (lineDone) {
      finishOnNotNow()
      return
    }
    exiting = true
    const refused = untrack(deps.micRefused)
    deps.shut()
    markNotNow()
    if (refused || beat9.skipNow() !== null) {
      leaveOnboarding('not-now')
      return
    }
    setLeftFrom(untrack(deps.beat))
    setDeciding(true)
    const asks = offerAsks ?? beat9.prepare(price)
    const stands = (): boolean => !untrack(deps.leaving)
    void beat9.open(asks, stands, 'onboarding-exit').then((opened) => {
      setDeciding(false)
      if (!stands()) return
      if (opened) showOffer()
      else leaveOnboarding('not-now')
    })
  }

  return {
    exiting: () => exiting,
    deciding,
    leftFrom,
    continuing,
    lineDone: () => lineDone,
    offered: () => offered,
    notNow,
    continueLine,
    skipLine,
    withoutMic,
    finishLine,
    showNext,
  }
}
