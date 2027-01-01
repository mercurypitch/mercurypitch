// ============================================================
// RangeView: the range on screen (S7b beat 4)
// ============================================================
//
// Top to bottom: what this step is for ("Find your range and get your
// voiceprint"); Merc's line in a bubble; the climb, which is Merc riding
// beside a ladder of rungs at the voice's height, the note just sung on its
// own rung, the rungs the voice dwelt on lit, and the two pins (the lowest
// note, then the highest) that lock when the range is measured; and the
// foot: the mic, the mic's ways back when it would not open, or, once the
// range is measured, a check in the mic's place and how wide the range is in
// words a non-singer can picture. The reveal then comes by itself. While
// Merc shows a slide, he rides the ladder to his own voice and the mic says
// it is his turn; a singer who would rather go now has My turn (MicFoot). The
// controller (useRange.ts) decides; this draws.
//
// Merc's line is read out by the layer's one live region (rangeSays); the
// bubble is hidden from a screen reader so it is not read twice. The ladder
// is a picture of what the line says, so it is hidden too, and Merc is
// decorative (MercView is aria-hidden).

import type { JSX } from 'solid-js'
import { createMemo, For, Match, Show, Switch } from 'solid-js'
import { MicBlocked } from '@/components/room-kit/RoomControls'
import type { CaptureFailure } from '@/components/room-kit/useExerciseCapture'
import { NOTE_CLASS, RANGE_CLASS } from './beat-swap'
import { MicFoot } from './MicFoot'
import styles from './NativeOnboarding.module.css'
import { micBlockedLine, ONBOARDING_COPY, rangeLine, rangeMeaning, } from './onboarding-copy'
import type { LadderView } from './range-ladder'
import { heightOf, pinName, rungColour, rungLit, rungsOf } from './range-ladder'
import type { RangeLine } from './range-machine'
import { showing } from './range-machine'
import type { RangeController } from './useRange'
import { WithoutMic } from './WithoutMic'

export interface RangeViewProps {
  controller: RangeController
  /** A refused or failed mic's one way on (WithoutMic.tsx): the
   *  onboarding's, and none for the range on its own. */
  onWithoutMic?: () => void
  /** Merc's line in the bubble (rangeSays), or null for none. */
  line: string | null
  /** The range was skipped: the foot goes still while Merc has his word. */
  skipped: boolean
  /** Merc: the layer's own view of him. */
  merc: JSX.Element
}

/** Merc's line, in words. */
function lineText(
  line: RangeLine | null,
  low: string | null,
  high: string | null,
  block: CaptureFailure | null,
): string | null {
  switch (line) {
    case null:
      return null
    case 'slide-down':
      return ONBOARDING_COPY.slideDown
    case 'slide-up':
      return ONBOARDING_COPY.slideUp
    case 'slide-up-deep':
      return ONBOARDING_COPY.slideUpDeep
    case 'slide-down-nudge':
      return ONBOARDING_COPY.slideDownNudge
    case 'slide-up-nudge':
      return ONBOARDING_COPY.slideUpNudge
    case 'range':
      return low === null || high === null ? null : rangeLine(low, high)
    case 'unheard':
      return ONBOARDING_COPY.unheard
    case 'narrow':
      return ONBOARDING_COPY.narrow
    case 'blocked':
    case 'still-blocked':
      return micBlockedLine(block, line === 'still-blocked')
  }
}

/** What Merc says on the range, for the bubble and the live region. */
export function rangeSays(controller: RangeController): string | null {
  const { range, block } = controller.state()
  return lineText(
    controller.line(),
    range?.lowNote ?? null,
    range?.highNote ?? null,
    block,
  )
}

/** A height on the ladder, as the CSS the climb positions things with. */
const at = (height: number): JSX.CSSProperties => ({
  '--at': height.toFixed(4),
})

export function RangeView(props: RangeViewProps): JSX.Element {
  const phase = () => props.controller.state().phase
  const said = () => props.line
  const ladder = (): LadderView => props.controller.ladder()
  const rungs = createMemo(() => rungsOf(ladder().span))

  const micLabel = (): string => {
    switch (phase()) {
      case 'starting':
        return ONBOARDING_COPY.opening
      case 'demo':
      case 'demo-up':
        return ONBOARDING_COPY.mercsTurn
      default:
        return ONBOARDING_COPY.findRange
    }
  }
  /** Under the mic: Merc's turn while he slides, else what a tap does. */
  const caption = (): string =>
    showing(phase()) ? ONBOARDING_COPY.mercsTurn : micLabel()
  /** And under that: to listen while he does, else what the mic is for. */
  const under = (): string =>
    showing(phase()) ? ONBOARDING_COPY.listenFirst : ONBOARDING_COPY.listens

  /** Merc's height: the voice's, or the foot's while he keeps still. */
  const riding = (): number => {
    const voice = ladder().voice
    if (props.controller.still() || voice === null) return 0
    return heightOf(voice, ladder().span)
  }

  /** The pins: the low one from the first slide, the high one after it. */
  const lowPin = () => ladder().low
  const highPin = () =>
    phase() === 'up' || phase() === 'done' ? ladder().high : null

  return (
    <div
      class={styles.beat}
      data-phase={phase()}
      data-testid="onboarding-range"
    >
      <div class={styles.stage}>
        <h2 class={styles.title} data-testid="onboarding-title">
          {ONBOARDING_COPY.rangeOffer}
        </h2>
        <div class={styles.bubbleRow}>
          <Show when={said()}>
            {(text) => (
              <p
                class={styles.bubble}
                aria-hidden="true"
                data-testid="onboarding-line"
              >
                {text()}
              </p>
            )}
          </Show>
        </div>

        <div
          class={`${styles.climb} ${RANGE_CLASS}`}
          classList={{ [styles.still]: props.controller.still() }}
          data-locked={ladder().locked ? 'on' : 'off'}
          data-testid="onboarding-ladder"
        >
          <div class={styles.rider} style={at(riding())}>
            {props.merc}
          </div>
          <ol class={styles.ladder} aria-hidden="true">
            <For each={rungs()}>
              {(rung) => {
                const height = () => heightOf(rung, ladder().span)
                const lit = () => rungLit(rung, ladder())
                return (
                  <li
                    class={styles.rung}
                    classList={{ [styles.rungLit]: lit() }}
                    style={{
                      ...at(height()),
                      '--rung': rungColour(height()),
                    }}
                    data-midi={rung}
                    data-lit={lit() ? 'on' : 'off'}
                  />
                )
              }}
            </For>
          </ol>
          {/* The note sung on the first beat, on its rung: where to start. */}
          <Show when={props.controller.anchor()}>
            {(sung) => (
              <div
                class={styles.sung}
                style={at(heightOf(sung(), ladder().span))}
                aria-hidden="true"
              >
                <span
                  class={`${styles.sungNote} ${NOTE_CLASS}`}
                  data-testid="onboarding-pin-sung"
                >
                  {pinName(sung())}
                </span>
              </div>
            )}
          </Show>
          <div class={styles.pins} aria-hidden="true">
            <Show when={lowPin()}>
              {(low) => (
                <span
                  class={`${styles.pin} ${styles.pinLow}`}
                  style={at(heightOf(low(), ladder().span))}
                  data-testid="onboarding-pin-low"
                >
                  {pinName(low())}
                </span>
              )}
            </Show>
            <Show when={highPin()}>
              {(high) => (
                <span
                  class={`${styles.pin} ${styles.pinHigh}`}
                  style={at(heightOf(high(), ladder().span))}
                  data-testid="onboarding-pin-high"
                >
                  {pinName(high())}
                </span>
              )}
            </Show>
          </div>
        </div>
      </div>

      <div class={`${styles.foot} ${styles.footMic}`}>
        {/* Kept in the flow once skipped, so nothing moves while Merc has
            his word; out of reach until the layer goes on. */}
        <div
          class={styles.footBody}
          classList={{ [styles.away]: props.skipped }}
          inert={props.skipped}
        >
          <Switch>
            <Match when={phase() === 'blocked'}>
              <MicBlocked
                block={props.controller.state().block}
                onRetry={() => props.controller.retry()}
                retryTestId="onboarding-retry"
                saidBy="merc"
              />
              <WithoutMic onWithoutMic={props.onWithoutMic} />
            </Match>
            <Match when={true}>
              {/* Under the caption: before the first slide, what the mic is
                  for; once measured, what the two pins mean. */}
              <MicFoot
                state={props.controller.micState()}
                level={props.controller.level}
                still={props.controller.still()}
                label={micLabel()}
                caption={caption()}
                onTap={() => props.controller.tapMic()}
                mercHas={props.controller.mercHas()}
                onMyTurn={() => props.controller.myTurn()}
              >
                <Show
                  when={props.controller.state().range}
                  fallback={
                    <p
                      class={styles.fine}
                      classList={{
                        [styles.away]: phase() !== 'ready' && !showing(phase()),
                      }}
                      data-testid="onboarding-priming"
                    >
                      {under()}
                    </p>
                  }
                >
                  {(measured) => (
                    <p
                      class={`${styles.fine} ${styles.meaning}`}
                      data-testid="onboarding-range-meaning"
                    >
                      {rangeMeaning(measured())}
                    </p>
                  )}
                </Show>
              </MicFoot>
            </Match>
          </Switch>
        </div>
      </div>
    </div>
  )
}
