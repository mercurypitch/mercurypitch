// ============================================================
// The layer, counted: each beat as it shows, and as it is done
// ============================================================
//
// S7b §7 (onboarding-measure.ts has the names). The onboarding's own steps
// are counted, once a layer each, and not the range run on its own from
// Keep. What a tap decides is counted where it is decided, through the
// `count` this returns; what can be read off the beats is counted here.

import type { Accessor } from 'solid-js'
import { createEffect, on, onCleanup } from 'solid-js'
import type { MicState } from '@/components/room-kit/mic-state'
import type { NativeOnboardingEvent } from '@/features/onboarding/funnel'
import { trackNativeOnboarding } from '@/features/onboarding/funnel'
import { onKeepChoice } from '../shell/settings/account-offer'
import type { NoteState } from './first-note-machine'
import type { LineState } from './line-machine'
import type { OnboardingEntry } from './onboarding-layer'
import { KEEP_CHOICE_EVENT, lineBandEvent } from './onboarding-measure'
import type { OnboardingBeat } from './onboarding-words'
import type { RangeState } from './range-machine'

/** A beat that listens: where it stands, and its mic. */
interface Listening<State> {
  readonly state: Accessor<State>
  readonly micState: Accessor<MicState>
}

export interface LayerCountsDeps {
  readonly entry: OnboardingEntry
  /** The beat on screen. */
  readonly beat: Accessor<OnboardingBeat>
  /** The beat asked for is Keep, so its choices are the onboarding's. */
  readonly onKeep: () => boolean
  readonly note: Listening<NoteState>
  readonly range: Listening<RangeState>
  readonly line: Listening<LineState>
}

export type Count = (event: NativeOnboardingEvent) => void

/** The beat's own view, where showing it is what is counted. */
const VIEWS: Partial<Record<OnboardingBeat, NativeOnboardingEvent>> = {
  'first-note': 'native_onboarding_first_note_view',
  range: 'native_onboarding_range_view',
  reveal: 'native_onboarding_reveal_view',
  line: 'native_onboarding_line_view',
}

export function createLayerCounts(deps: LayerCountsDeps): Count {
  const { note, range, line } = deps
  const counted = new Set<NativeOnboardingEvent>()
  const count: Count = (event) => {
    if (deps.entry !== 'onboarding' || counted.has(event)) return
    counted.add(event)
    trackNativeOnboarding(event)
  }

  createEffect(
    on(deps.beat, (now) => {
      const view = VIEWS[now]
      if (view !== undefined) count(view)
    }),
  )
  // The onboarding's first ask for the mic, and its answer.
  createEffect(() => {
    if (
      counted.has('native_onboarding_mic_granted') ||
      counted.has('native_onboarding_mic_denied')
    ) {
      return
    }
    const listening = [note, range, line].some(
      (beatOf) => beatOf.micState() === 'sing',
    )
    const refused = [note.state(), range.state(), line.state()].some(
      (state) => state.phase === 'blocked' && state.block === 'denied',
    )
    if (listening) count('native_onboarding_mic_granted')
    else if (refused) count('native_onboarding_mic_denied')
  })
  createEffect(() => {
    if (note.state().phase === 'heard') {
      count('native_onboarding_first_note_complete')
    }
  })
  createEffect(() => {
    if (range.state().phase === 'done') {
      count('native_onboarding_range_complete')
    }
  })
  // The first scored take: the line done, and its band. Once more sings it
  // again, uncounted.
  createEffect(() => {
    const now = line.state()
    if (now.phase !== 'done' || now.score === null) return
    if (counted.has('native_onboarding_line_complete')) return
    count('native_onboarding_line_complete')
    count(lineBandEvent(now.score.hit, now.score.total))
  })
  // Keep's choices, on the onboarding's beat 7 only: not Keep from the
  // Cloud offer's free account.
  onCleanup(
    onKeepChoice((choice) => {
      if (deps.onKeep()) count(KEEP_CHOICE_EVENT[choice])
    }),
  )

  return count
}
