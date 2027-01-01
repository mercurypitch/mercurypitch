// ============================================================
// NativeOnboarding: the native app's own onboarding, over the Sing room
// ============================================================
//
// One full-screen layer (onboarding-layer.ts says when it is up) on a dark
// stage, whatever the theme, like the premium rooms. Its beats, in S7b's
// order, as each lands:
//
//   first-note  beats 2 and 3 (useFirstNote.ts): one note, named. The name
//               stays up a moment, and the range comes by itself on the mic
//               the note opened. On a phone that already keeps a range
//               (saved-range.ts) there is a choice instead: See my voice,
//               its reveal, or Find my range again
//   range       beat 4 (useRange.ts): a slide down, a slide up, the range.
//               That stays up a moment too, and the reveal comes by itself
//   reveal      beat 5 (useReveal.ts): the voiceprint card, the twin, Share,
//               and Find my range again, which keeps the last range until it
//               has measured another
//   keep        beat 7 (KeepView.tsx): Keep, the account offer, the shell's
//               own sheet over this layer (account-offer.ts). After the
//               reveal it shows the voiceprint, its card flown in. After a
//               skipped range, or a reveal skipped past, it comes after the
//               line instead; with no range it is Save your progress, whose
//               "Find your range first" runs beat 4 here and comes back to
//               Keep: an account asked for after one note sung was asked for
//               too early
//   line        beat 8 (useLine.ts, LineView.tsx): one line, sung by Merc
//               and then by the singer, in the key of the range the reveal
//               showed (from C4 after a skipped range), scored by the
//               Karaoke engine
//   offer       beat 9: the Cloud offer, the shell's own sheet over this
//               layer (CloudOffer.tsx), once an install, held out of one
//               install in ten, never to a subscriber, and only with the
//               store's price in hand (onboarding-offer.ts).
//               Merc goes with it, small by its art (cloudOfferGuest). The
//               layer's way out brings it too, from any beat
//   next        the last beat (NextView.tsx): pitch is one part of singing,
//               and three doors to the rest of it, the Warm-up, the Ear Lab
//               and the Karaoke room. The door picked is where the onboarding
//               lands (onboarding-landing.ts, beat 10)
//
// NO BUTTON ASKS FOR WHAT COMES ANYWAY. The note and the range each ended on
// a button, Find my range and See my voice, with Skip for now under one of
// them and Not now at the top: nine taps, two of them for nothing, and a way
// out offered beside every way on (the owner's walk, December 2026). A tap is
// asked for only to open the mic and to choose. Apple's rule about a screen
// before the mic's system alert (skip-ask.tsx) is about the first note alone.
//
// SKIP, top right, small, is one rule: past this step, to the next
// (LayerTop.tsx). On a result it cuts its moment short. On the range it
// leaves the range for later: Merc says what comes instead, and it does. On
// the reveal it goes to the line, Keep left for after it. On a range being
// found again it goes back to the one there was. On the line it goes to the
// last beat, which has no Skip of its own. On the first note, with no voice
// yet for anything after it, it is the way out, as Back is from any beat:
// asked first until the range is measured (skip-ask.tsx), and then the
// layer's end (layer-end.ts, which has the Cloud offer both ways to the end
// may bring). A phone that keeps a range has its voice: it goes to the line.
//
// Keep comes only to a phone with no account yet (signed in, or signed out
// of one, the layer goes straight on), and only after a range measured, or
// after the line: a refused mic never gets that far, so it gets no offer of
// either kind (S7b E5). Skip stands aside while Keep or the Cloud offer is
// up: the sheet's own Not now is the way out, and Keep's goes on to the line.
// Once Keep has closed, and the sign-in sheet or the voiceprint ask it
// handed over to has closed too, the layer goes on: to the line, or past it
// once it has been sung. The line's Continue opens the Keep left for later,
// else the Cloud offer when beat 9's rules allow it, and the last beat comes
// once the offer and whatever it handed over to have closed; else straight
// away. A refused mic, or one that would not open, goes on in one tap
// (Continue without the mic, REQ-NFL-043) to the alley, with no offer.
//
// Opened on its own from Keep's "Find your range first" over anything
// else, the layer starts on the range and goes back to Keep.
//
// The beats share one capture, so the mic the first note opened is the one
// the range listens on, and one Merc, who moves from beat to beat with the
// singer instead of landing again on each. One live region reads Merc's
// lines across the beats, so a beat's first line is read as it arrives. The
// focus stays in the layer (layer-focus.ts).
//
// Merc says his lines aloud where nobody is singing, one voice for all the
// beats (merc-words.ts): at rest whichever the beat shows (aloud.ts), and
// ahead of each thing he shows. The Sing door's tap starts the clock he
// speaks on (onboarding-layer.ts, expectOnboarding).
//
// A beat gives way to the next by a View Transition, or by a cross-fade
// where the WebView has none or a sheet comes up with the next beat, Merc
// moves across from his old place to his new one, and what two beats share
// travels between them: the note to its rung, the ladder into the card
// (beat-swap.ts).
//
// Each beat is counted as it shows and as it is done (S7b §7,
// layer-counts.ts): the onboarding's own, not the range on its own.
//
// NativeShell loads this file lazily, and only on a build with the
// onboarding (NATIVE_ONBOARDING), so a build without it carries none of it.

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, Match, on, onCleanup, Switch, untrack, } from 'solid-js'
import './beat-swap.css'
import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import { SILENT_VOICE } from '@/components/room-kit/room-constants'
import surface from '@/components/room-kit/RoomSurface.module.css'
import { useExerciseCapture } from '@/components/room-kit/useExerciseCapture'
import { canDrawReveal, createRevealAhead, twinMatch, } from '@/features/twin-reveal/reveal-loader'
import type { RangeResult } from '@/lib/mirror/metrics'
import type { StageInsets } from '@/lib/twin-reveal/reveal-frame'
import { onboardingShown } from '../shell/run-shell-store'
import { noAccountYet, offerOpen, openKeep, openKeepFromReveal, } from '../shell/settings/account-offer'
import { keepableVoiceprint } from '../shell/settings/keep-voiceprint'
import { signInOpen } from '../shell/settings/sign-in-state'
import { voiceprintAskAsking } from '../shell/settings/voiceprint-ask'
import { aloud } from './aloud'
import type { SwapDone, SwapMorph } from './beat-swap'
import { BEATS_CLASS, createBeatSwap, GHOST_ATTR, MERC_CLASS, } from './beat-swap'
import { FirstNoteView, noteSays } from './FirstNoteView'
import { KeepView } from './KeepView'
import { createLayerCounts } from './layer-counts'
import { createLayerEnd } from './layer-end'
import { holdLayerFocus } from './layer-focus'
import { LayerTop, stepOf } from './LayerTop'
import { lineFacts } from './line-score'
import { lineSaysText, LineView } from './LineView'
import { createMercWords } from './merc-words'
import { MercOrStill } from './MercOrStill'
import { createMicRefused } from './mic-refused'
import { createMoment, createSkipGuard, RANGE_MOMENT_MS } from './moment'
import styles from './NativeOnboarding.module.css'
import { NextView } from './NextView'
import { offerBeat } from './offer-beat'
import { ONBOARDING_COPY } from './onboarding-copy'
import { leaveOnboarding, onboardingEntry, registerLayerNotNow, registerLayerRange, } from './onboarding-layer'
import type { LayerWords, OnboardingBeat } from './onboarding-words'
import { layerSays, layerTitle } from './onboarding-words'
import { rangeSays, RangeView } from './RangeView'
import { savedRange } from './saved-range'
import { createSkipAsk, micAnsweredSince } from './skip-ask'
import { lineTonic } from './sung-line'
import { TwinRevealView } from './TwinRevealView'
import { LANDED_MS, ONBOARDING_AUDIO_OWNER, useFirstNote } from './useFirstNote'
import { useLine } from './useLine'
import { useRange } from './useRange'
import { useReveal } from './useReveal'

/** Merc's word on a skipped range has its moment, then the line comes, ms. */
export const SKIP_BEAT_MS = 1600

export type { OnboardingBeat } from './onboarding-words'

/** What two beats share, and so travels from one to the other (beat-swap.ts). */
const MORPHS: Partial<
  Record<`${OnboardingBeat}>${OnboardingBeat}`, SwapMorph>
> = {
  'first-note>range': 'note',
  'range>reveal': 'range',
  'reveal>range': 'range',
}

/** Merc on the last beat: he points the way, and sings nothing. */
const POINTING = {
  mercState: () => 'point' as const,
  mercVoice: () => SILENT_VOICE,
  still: prefersReducedMotion,
}

/**
 * A sheet the layer waits under: Keep, the Cloud offer, or what either
 * handed over to (the sign-in sheet, the voiceprint ask, Keep from the
 * offer's free account).
 */
function sheetUp(): boolean {
  return (
    offerOpen() || signInOpen() || voiceprintAskAsking() || offerBeat().up()
  )
}

export function NativeOnboarding(): JSX.Element {
  const leaving = () => !onboardingShown()
  // Read once: the layer is mounted fresh for each opening.
  const entry = untrack(onboardingEntry)
  const capture = useExerciseCapture(ONBOARDING_AUDIO_OWNER, 'Onboarding')
  /**
   * A range this phone already keeps, measured from Keep before the first
   * Sing door: the first note ends on it rather than on a second measuring.
   * Only the onboarding opens on the first note; the range on its own
   * measures. Read once: the layer is mounted fresh for each opening.
   */
  const saved = savedRange()
  const firstRun = entry === 'onboarding' && saved === null
  /** What Merc says aloud, across the beats. */
  const mercWords = createMercWords({ clock: capture.runningAudio })
  onCleanup(() => mercWords.dispose())
  const note = useFirstNote({ capture, goesOn: firstRun, words: mercWords })
  const range = useRange({
    capture,
    anchor: () => note.state().note?.midi ?? null,
    words: mercWords,
  })
  const reveal = useReveal()
  /** The twin's card, fetched and printed before the reveal is due. */
  const ahead = createRevealAhead()
  const printTwin = (measured: RangeResult): void => {
    const match = twinMatch(measured)
    if (match !== null) ahead.prepare(match)
  }

  const [beat, setBeat] = createSignal<OnboardingBeat>(
    entry === 'range' ? 'range' : 'first-note',
  )
  /** How the last beat gave way, for the probe. */
  const [swapped, setSwapped] = createSignal<SwapDone | 'none'>('none')
  let root: HTMLDivElement | undefined
  /** Where the beats draw: no box of its own, so each lays out in the layer. */
  let beats: HTMLDivElement | undefined
  /** The beat on screen: the root its view draws in the layer. */
  const beatOnScreen = (): HTMLElement | undefined => {
    for (const child of beats?.children ?? []) {
      if (
        child instanceof HTMLElement &&
        child.classList.contains(styles.beat) &&
        !child.hasAttribute(GHOST_ATTR)
      ) {
        return child
      }
    }
    return undefined
  }
  /**
   * The beat asked for. A View Transition draws it a frame after it is
   * asked for, so whatever decides what comes next reads this, never the
   * beat drawn: Keep's "Find your range first" closes Keep and asks for
   * the range in one tap, and Keep's close, checked once that tap is over,
   * must see the range coming, not Keep still drawn.
   */
  let headed: OnboardingBeat = untrack(beat)
  const skipGuard = createSkipGuard()
  /**
   * On to `next` (beat-swap.ts), or `back` to a beat already seen: by a
   * cross-fade when a sheet comes up with it or goes down before it, so the
   * sheet answers from its first frame and closes over what comes after it;
   * else by a View Transition, where the WebView has one. The last beat asked
   * for wins: a transition's late draw of a beat since left draws nothing.
   * Merc moves from his place to the next beat's, but never over the reveal's
   * cards: into the reveal or out of it he goes and comes with the beat.
   */
  const go = (next: OnboardingBeat, back = false): void => {
    if (headed === next) return
    const from = headed
    headed = next
    skipGuard.changed()
    // Left before the twin came in: its beat is called off, so no cheer and
    // no tap in the hand land on Keep or the beat after it.
    if (from === 'reveal') reveal.leave()
    const sheet = [from, next].some((at) => at === 'keep' || at === 'offer')
    // The turning card's night has nothing to share with a beat, and fills the
    // screen: it fades, and does not slide.
    const night =
      [from, next].includes('reveal') &&
      canDrawReveal() &&
      twinMatch(untrack(revealed)) !== null
    swaps.swap(
      () => {
        if (headed === next) setBeat(next)
      },
      sheet || night ? 'fade' : 'view',
      {
        flies: next !== 'reveal' && from !== 'reveal',
        back,
        morph: MORPHS[`${from}>${next}`],
      },
    )
  }
  /** How far along the run is: the furthest step reached (LayerTop.tsx). */
  const step = createMemo<number>(
    (reached) => Math.max(reached, stepOf(beat())),
    1,
  )

  const [skipped, setSkipped] = createSignal(false)
  /** The range is being found again: the reveal is there to go back to. */
  const [refinding, setRefinding] = createSignal(false)
  /** The range the reveal shows: the one just measured, or the one kept. */
  const [revealed, setRevealed] = createSignal<RangeResult | null>(null)
  const line = useLine({
    capture,
    // The range the reveal showed, or the one this phone keeps, read as each
    // take starts; from C4 when there is none.
    tonic: () => lineTonic(revealed() ?? saved),
    words: mercWords,
  })
  const count = createLayerCounts({
    entry,
    beat,
    onKeep: () => headed === 'keep',
    note,
    range,
    line,
  })
  let skipTimer: ReturnType<typeof setTimeout> | undefined
  onCleanup(() => clearTimeout(skipTimer))

  /** Every beat's mic shut, and nothing left to come by itself. */
  const shut = (): void => {
    clearTimeout(skipTimer)
    skipTimer = undefined
    note.leave()
    range.leave()
    line.leave()
    reveal.leave()
  }
  // Leaving shuts the mic at once; the layer only fades after.
  createEffect(
    on(
      leaving,
      (gone) => {
        if (gone) shut()
      },
      { defer: true },
    ),
  )

  /** The named note has had its moment: the range, on the mic it left open. */
  const toRange = (): void => {
    range.arrive()
    go('range')
    // Lost on the way (the app left, the mic died): the range waits for a tap.
    if (note.handOn()) range.start()
  }

  /** The range asked for: its mic opened inside this tap. */
  const findRange = (): void => {
    setSkipped(false)
    range.arrive()
    go('range', headed === 'reveal')
    range.start()
  }
  /** Find my range again, on the reveal: this range stays until a new one is in. */
  const findAgain = (): void => {
    setRefinding(true)
    findRange()
  }

  /** Keep has come up in this layer: the line's Continue brings no second. */
  let keepShown = false

  /**
   * Beat 8, the sung line: after Keep, after the reveal on a phone with an
   * account, or straight after Merc's word on a skipped range. Once it has
   * been sung (Keep came after it, or back from Find your range first),
   * the line as it was left, its Continue shown working while what comes
   * after it is decided: under Keep the stage is empty and its Not now
   * stands aside, and that blank, out-of-reach screen stayed up for as long
   * as beat 9's asks were out. With nothing to ask, straight on past it. A
   * layer on its way out brings none.
   */
  const toLine = (): void => {
    if (untrack(leaving)) return
    if (end.exiting()) {
      leaveOnboarding('not-now')
      return
    }
    if (end.lineDone()) {
      end.finishLine()
      if (untrack(end.continuing)) go('line')
      return
    }
    go('line')
    line.arrive()
  }

  /**
   * Beat 7: Keep over the layer, for a phone with no account yet. After the
   * reveal its card flies in; after a skipped range there is none. A phone
   * with an account goes straight on to the line.
   */
  const toKeep = (after: 'reveal' | 'skip'): void => {
    if (untrack(leaving)) return
    if (!noAccountYet()) {
      toLine()
      return
    }
    keepShown = true
    go('keep')
    if (after === 'reveal') openKeepFromReveal()
    else openKeep()
    count(
      keepableVoiceprint() === null
        ? 'native_onboarding_keep_view_progress'
        : 'native_onboarding_keep_view_voiceprint',
    )
  }

  /** Merc has had his word on a skipped range: what comes instead of it. */
  const afterSkip = (): void => {
    clearTimeout(skipTimer)
    skipTimer = undefined
    if (keepShown) toKeep('skip')
    else toLine()
  }
  /**
   * The range left for later, its mic shut in the tap: Merc's word, then the
   * line; Keep comes after it (the line's Continue), with the range there to
   * find from it. A range Keep's Find your range first ran goes back to Keep.
   */
  const skipRange = (): void => {
    range.leave()
    setSkipped(true)
    count('native_onboarding_range_skipped')
    // A layer on its way out brings no line: Merc's word still ends while
    // it fades.
    skipTimer = setTimeout(afterSkip, SKIP_BEAT_MS)
  }

  const showReveal = (shown: RangeResult | null, back = false): void => {
    if (shown === null || headed === 'reveal') return
    const seen = untrack(revealed) === shown
    setRefinding(false)
    setRevealed(shown)
    go('reveal', back)
    reveal.arrive(seen)
  }
  /** The range just measured has had its moment: the voice it makes. */
  const seeVoice = (): void => showReveal(untrack(range.state).range)
  /** See my voice on the first note: the range this phone already keeps. */
  const savedWays =
    saved === null
      ? undefined
      : { onSee: () => showReveal(saved), onFindAgain: findAgain }

  /**
   * Continue without the mic, after a refusal or a mic that would not open:
   * the onboarding's one way on (REQ-NFL-043), with no offer of either kind
   * (S7b E5), to the alley rather than the Warm-up's path, whose one button
   * would ask for the mic again (onboarding-layer.ts `without-mic`). The
   * range on its own has none: its Not now goes back to Keep.
   */
  const withoutMic =
    entry === 'onboarding'
      ? (): void => {
          count('native_onboarding_without_mic')
          end.withoutMic()
        }
      : undefined

  /** The reveal's way on is to Keep: with an account, there is none to come. */
  const keeps = (): boolean => entry === 'range' || noAccountYet()
  /** The reveal's way on: Keep in the onboarding, back to Keep from it. */
  const continueOn = (): void => {
    count('native_onboarding_reveal_complete')
    if (entry === 'onboarding') toKeep('reveal')
    else leaveOnboarding('finished')
  }

  // Keep's "Find your range first", over this layer's beat 7: this layer's
  // own range, inside Keep's tap. Keep brings itself back after the reveal.
  if (entry === 'onboarding') onCleanup(registerLayerRange(findRange))

  // Keep has closed, and so has what it handed over to: on to the line, or
  // past it once it has been sung (toLine). The Cloud offer has closed, and
  // so has what it handed over to: on to the last beat. Checked once the tap
  // that closed the sheet is over, because a sheet's ways close it and open
  // what comes next in the one tap (Use email, a sign-in and its voiceprint
  // ask, Find your range first, the offer's free account).
  createEffect(
    on(
      [beat, sheetUp],
      ([now, up]) => {
        if ((now !== 'keep' && now !== 'offer') || up) return
        queueMicrotask(() => {
          if (untrack(sheetUp)) return
          if (end.exiting()) leaveOnboarding('not-now')
          else if (headed === 'keep' && !end.offered()) toLine()
          else if (headed === 'keep' || headed === 'offer') end.showNext()
        })
      },
      { defer: true },
    ),
  )

  /** The mic refused, or would not open, and has not opened since (S7b E5). */
  const micRefused = createMicRefused([note.state, range.state, line.state])

  const end = createLayerEnd({
    entry,
    leaving,
    beat,
    toOffer: () => go('offer'),
    toNext: () => go('next'),
    keepLeft: () => {
      if (keepShown || !noAccountYet()) return false
      toKeep('skip')
      return true
    },
    shut,
    micRefused,
    scored: () => line.state().phase === 'done',
    merc: () => mercEl() ?? null,
  })

  const micAnswered = micAnsweredSince(micRefused)
  const skipAsk = createSkipAsk({
    due: () =>
      firstRun &&
      !end.lineDone() &&
      !end.exiting() &&
      !end.deciding() &&
      !skipped() &&
      !micRefused() &&
      revealed() === null &&
      (beat() === 'first-note' ||
        (beat() === 'range' && range.state().phase !== 'done')),
    where: beat,
    leave: end.notNow,
    count,
  })

  /** A range just measured, on its way to the reveal by itself. */
  const measured = (): boolean =>
    headed === 'range' && untrack(range.state).phase === 'done'
  /** The range being found again is left for the one there was. */
  const keepLast = (): void => {
    range.leave()
    showReveal(untrack(revealed) ?? saved, true)
  }
  onCleanup(
    registerLayerNotNow(() => {
      if (!untrack(refinding)) skipAsk.notNow()
      else if (measured()) seeVoice()
      else keepLast()
    }),
  )

  /** Skip on the first note: named, or not needed, on; else the way out. */
  const skipNote = (): void => {
    const named = note.state().phase === 'heard'
    if (saved === null) {
      if (named) toRange()
      else skipAsk.notNow()
    } else if (micRefused()) skipAsk.notNow()
    else {
      // This phone has its voiceprint: what is left is the line.
      note.leave()
      toLine()
    }
  }

  /** Skip, top right: past this step, to the next (LayerTop.tsx). */
  const skipStep = (): void => {
    if (skipGuard.settling()) return
    skipGuard.changed()
    if (end.exiting() || untrack(end.deciding)) skipAsk.notNow()
    else if (skipTimer !== undefined) afterSkip()
    else if (measured()) seeVoice()
    else if (untrack(refinding)) keepLast()
    else if (headed === 'first-note') skipNote()
    else if (entry === 'range') skipAsk.notNow()
    else if (headed === 'reveal') toLine()
    else if (headed === 'range' && !micRefused()) skipRange()
    else if (headed === 'line') end.skipLine()
    else skipAsk.notNow()
  }

  // Each result has its moment, and the next beat comes by itself: not under
  // the question, nor over a layer on its way out.
  const settled = (): boolean =>
    !leaving() && !end.deciding() && !skipAsk.asking()
  createMoment(
    () =>
      firstRun &&
      settled() &&
      beat() === 'first-note' &&
      note.state().phase === 'heard',
    toRange,
  )
  createMoment(
    () => settled() && beat() === 'range' && range.state().phase === 'done',
    seeVoice,
    RANGE_MOMENT_MS,
  )

  // The twin's card: its code comes with the range's beat, and it is printed
  // as the range locks, the mic shut and its moment on screen.
  createEffect(() => {
    if (beat() === 'range') ahead.fetch()
    const { phase, range: locked } = range.state()
    if (phase === 'done' && locked !== null) untrack(() => printTwin(locked))
  })
  /** The beat on screen's controller: Merc's state and voice are its. */
  const active = () => {
    switch (beat()) {
      case 'range':
        return range
      case 'reveal':
      case 'keep':
        return reveal
      case 'line':
      case 'offer':
        return line
      case 'next':
        return POINTING
      default:
        return note
    }
  }

  /** What the layer says now: its name, and Merc's line (onboarding-words.ts). */
  const words = (): LayerWords => ({
    beat: beat(),
    deciding: end.deciding(),
    skipped: skipped(),
    keepShown,
    lineDone: end.lineDone(),
    revealed: revealed() !== null,
    leftFrom: end.leftFrom(),
    lineSays: () => lineSaysText(line),
    rangeSays: () => rangeSays(range),
    noteSays: () => noteSays(note),
  })
  const said = (): string | null =>
    reveal.turning() ? null : layerSays(words())
  const title = (): string => layerTitle(words())

  /** The line on screen that Merc says aloud, or null: he keeps quiet. */
  const saidAloud = createMemo(() => {
    const { score, phase, tune } = line.state()
    return aloud({
      beat: beat(),
      covered: !settled() || reveal.turning(),
      skipped: skipped(),
      note: { phase: note.state().phase, line: note.line() },
      rangeLine: range.line(),
      melody: {
        says: line.says(),
        ready: phase === 'ready',
        tune,
        facts: score === null ? null : lineFacts(score, line.tune()),
      },
    })
  })
  createEffect(() => mercWords.rest(saidAloud()))
  // The lines he is waited for, in before they are due: once he has landed,
  // or at once where the range comes first.
  const loading = setTimeout(
    () => {
      mercWords.load()
      // The range this phone keeps is one tap away.
      if (saved !== null) printTwin(saved)
    },
    entry === 'range' ? 0 : LANDED_MS,
  )
  onCleanup(() => clearTimeout(loading))

  /** What the layer's row and the phone's edges keep of the reveal's stage. */
  const stageInsets = (): StageInsets => {
    const row = root?.firstElementChild
    if (root === undefined || row == null) return { top: 0, bottom: 0 }
    const edge = parseFloat(getComputedStyle(root).paddingBottom)
    return {
      top:
        row.getBoundingClientRect().bottom - root.getBoundingClientRect().top,
      bottom: Number.isFinite(edge) ? edge : 0,
    }
  }

  /** Keep or the Cloud offer is up over the layer: its own row stands aside. */
  const underSheet = (): boolean => beat() === 'keep' || beat() === 'offer'

  // One Merc for every beat: made once here, and placed by each beat. His
  // still where he cannot be drawn (MercOrStill.tsx).
  const merc = (
    <MercOrStill
      state={() => active().mercState()}
      voice={() => active().mercVoice()}
      still={() => active().still()}
      rings={false}
      class={`${styles.mercView} ${MERC_CLASS}`}
      testId="onboarding-merc"
    />
  )
  const mercEl = (): HTMLElement | undefined =>
    merc instanceof HTMLElement ? merc : undefined
  const swaps = createBeatSwap({
    layer: () => root,
    beat: beatOnScreen,
    merc: mercEl,
    reduced: prefersReducedMotion,
    done: (how) => setSwapped(how),
  })
  onCleanup(() => swaps.dispose())

  holdLayerFocus({
    root: () => root,
    beat: beatOnScreen,
    step: beat,
    away: () => underSheet() || skipAsk.asking(),
    leaving,
  })

  return (
    <div
      ref={root}
      class={`${styles.layer} ${surface.surface} mp-dark-stage`}
      classList={{ [styles.leaving]: leaving() }}
      role="dialog"
      aria-modal="true"
      aria-label={title()}
      tabIndex={-1}
      inert={leaving()}
      data-testid="native-onboarding"
      data-beat={beat()}
      data-entry={entry}
      data-leaving={leaving() ? 'on' : 'off'}
      data-swap={swapped()}
    >
      <LayerTop
        step={entry === 'onboarding' ? step() : null}
        away={underSheet() || reveal.turning()}
        skipAway={!micAnswered() || beat() === 'next'}
        busy={end.deciding()}
        label={ONBOARDING_COPY.skip}
        onSkip={skipStep}
      />
      {/* Merc's lines, read once as they change, whichever beat says them. */}
      <span
        class={styles.said}
        aria-live="polite"
        data-testid="onboarding-said"
      >
        {said() ?? ''}
      </span>
      {/* Out of reach while the way out's asks are out: the mic stays shut. */}
      <div
        ref={beats}
        class={`${styles.beats} ${BEATS_CLASS}`}
        inert={end.deciding()}
        data-testid="onboarding-beats"
      >
        <Switch>
          <Match when={beat() === 'first-note'}>
            <FirstNoteView
              controller={note}
              line={said()}
              saved={savedWays}
              onWithoutMic={withoutMic}
              merc={merc}
            />
          </Match>
          <Match when={beat() === 'range'}>
            <RangeView
              controller={range}
              line={said()}
              onWithoutMic={refinding() ? undefined : withoutMic}
              skipped={skipped()}
              merc={merc}
            />
          </Match>
          <Match when={beat() === 'reveal' ? revealed() : null}>
            {(shown) => (
              <TwinRevealView
                controller={reveal}
                range={shown()}
                ahead={ahead}
                insets={stageInsets()}
                keeps={keeps()}
                onContinue={continueOn}
                onFindAgain={findAgain}
                morphed={swapped() === 'view'}
                merc={merc}
              />
            )}
          </Match>
          <Match when={beat() === 'keep'}>
            <KeepView />
          </Match>
          <Match when={beat() === 'line'}>
            <LineView
              controller={line}
              line={said()}
              onContinue={end.continueLine}
              continuing={end.continuing()}
              onWithoutMic={withoutMic}
              merc={merc}
            />
          </Match>
          <Match when={beat() === 'offer'}>
            <KeepView testId="onboarding-offer" />
          </Match>
          <Match when={beat() === 'next'}>
            <NextView
              line={said()}
              onGo={(to) => leaveOnboarding('finished', to)}
              merc={merc}
            />
          </Match>
        </Switch>
      </div>
      <skipAsk.Ask />
    </div>
  )
}
