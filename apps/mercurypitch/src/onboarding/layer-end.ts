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
//   past the line  its Continue. The onboarding is done for good at once.
//                  Then Keep, where a skipped range or reveal left it for
//                  after the line; then the offer when it is due; then the
//                  landing
//
// Once the line is done, the way out finishes the onboarding too, wherever
// Keep's "Find your range first" has taken the layer since: counted done,
// the end's offer, the end's landing. A sung line never ends as a Not now,
// nor in the alley.

import type { Accessor } from 'solid-js'
import { createEffect, createSignal, on, onCleanup, untrack } from 'solid-js'
import { offerBeat } from './offer-beat'
import type { OnboardingEntry } from './onboarding-layer'
import { countFinished, leaveOnboarding, markFinished, markNotNow, } from './onboarding-layer'
import type { OfferSkip } from './onboarding-offer'
import type { OnboardingBeat } from './onboarding-words'

export interface LayerEndDeps {
  readonly entry: OnboardingEntry
  readonly leaving: () => boolean
  /** The beat on screen: the one the way out is taken from. */
  readonly beat: Accessor<OnboardingBeat>
  /** On to the offer's own beat, under its sheet. */
  readonly toOffer: () => void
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
  /** The line's Continue was tapped: what follows the line comes next. */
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
  /** Past the line, with Keep behind it: the offer when due, else the end. */
  readonly finishLine: () => void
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
  let offered = false
  const [deciding, setDeciding] = createSignal(false)
  const [leftFrom, setLeftFrom] = createSignal<OnboardingBeat | null>(null)
  const [continuing, setContinuing] = createSignal(false)

  let offerAsks: Promise<OfferSkip | null> | null = null
  createEffect(
    on(
      deps.scored,
      (scored) => {
        if (scored) offerAsks ??= beat9.prepare(price)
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

  const finishLine = (): void => {
    if (untrack(continuing) || untrack(deps.leaving) || exiting) return
    setContinuing(true)
    const asks = offerAsks ?? beat9.prepare(price)
    // The way out while the asks are out takes over: its offer, not this one.
    const stands = (): boolean => !untrack(deps.leaving) && !exiting
    void beat9.open(asks, stands).then((opened) => {
      setContinuing(false)
      setDeciding(false)
      if (!stands()) return
      if (!opened) {
        leaveOnboarding('finished')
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
   * tap while they are out goes on at once.
   */
  const finishOnNotNow = (): void => {
    if (untrack(deciding)) {
      leaveOnboarding('finished')
      return
    }
    deps.shut()
    setDeciding(true)
    if (!untrack(continuing)) finishLine()
  }

  const notNow = (): void => {
    if (deps.entry !== 'onboarding' || exiting) {
      leaveOnboarding('not-now')
      return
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
    finishLine,
  }
}
