// ============================================================
// FirstNoteView: the first note on screen (S7b beats 2 and 3)
// ============================================================
//
// Top to bottom: Merc's line in a bubble, Merc on a lit spot, the lane the
// voice draws on, and the foot: the mic with what a tap does and, by this
// first ask for the mic and nowhere else, its promise ("Your voice stays
// on this phone."), the mic's ways back when it would not open, or, once
// the note is named, a check in the mic's place and what its name means
// ("A3 is the name of the note you sang"). There is nothing to tap then: the
// range comes by itself (NativeOnboarding.tsx). On a phone that already
// keeps a range (saved-range.ts) there is something to choose, so there the
// named note has two buttons: See my voice, which reveals that range, and
// Find my range again. The controller (useFirstNote.ts) decides; this draws.
//
// Merc's line is read out by the layer's one live region (noteSays); the
// bubble itself is hidden from a screen reader so it is not read twice.
// Merc is decorative (MercView is aria-hidden).

import type { JSX } from 'solid-js'
import { createSignal, Match, onCleanup, onMount, Show, Switch } from 'solid-js'
import { GlideRibbon } from '@/components/room-kit/GlideRibbon'
import { MicBlocked } from '@/components/room-kit/RoomControls'
import type { CaptureFailure } from '@/components/room-kit/useExerciseCapture'
import { noteOnScreen } from '@/lib/note-utils'
import { LockIcon, SpeakerIcon } from '../shell/icons'
import { NOTE_CLASS } from './beat-swap'
import type { NoteLine } from './first-note-machine'
import { MicFoot } from './MicFoot'
import styles from './NativeOnboarding.module.css'
import type { LaneBox } from './note-lane'
import { laneFor } from './note-lane'
import { heardLine, micBlockedLine, noteMeaning, ONBOARDING_COPY, voicePromise, } from './onboarding-copy'
import type { FirstNoteController } from './useFirstNote'
import { WithoutMic } from './WithoutMic'

export interface FirstNoteViewProps {
  controller: FirstNoteController
  /** A refused or failed mic's one way on (WithoutMic.tsx): the
   *  onboarding's, and none for the range on its own. */
  onWithoutMic?: () => void
  /** Merc's line in the bubble (noteSays), or null for none. */
  line: string | null
  /**
   * On a phone that already keeps a range, the named note's two ways on: See
   * my voice, its reveal, and Find my range again, the mic opened inside
   * this tap. Left out, the range follows by itself.
   */
  saved?: { readonly onSee: () => void; readonly onFindAgain: () => void }
  /** Merc: the layer's own view of him. */
  merc: JSX.Element
}

/** Merc's line, in words. */
function lineText(
  line: NoteLine | null,
  note: string | null,
  block: CaptureFailure | null,
): string | null {
  switch (line) {
    case null:
      return null
    case 'hello':
      return ONBOARDING_COPY.hello
    case 'ask':
      return ONBOARDING_COPY.ask
    case 'hold':
      return ONBOARDING_COPY.hold
    case 'longer':
      return ONBOARDING_COPY.holdLonger
    case 'closer':
      return ONBOARDING_COPY.comeCloser
    case 'easier':
      return ONBOARDING_COPY.anyNote
    case 'missed':
      return ONBOARDING_COPY.missed
    case 'heard':
      return note === null ? null : heardLine(note)
    case 'blocked':
    case 'still-blocked':
      return micBlockedLine(block, line === 'still-blocked')
  }
}

/** What Merc says on the first note, for the bubble and the live region. */
export function noteSays(controller: FirstNoteController): string | null {
  const now = controller.state()
  return lineText(controller.line(), now.note?.note ?? null, now.block)
}

export function FirstNoteView(props: FirstNoteViewProps): JSX.Element {
  const phase = () => props.controller.state().phase
  const note = () => props.controller.state().note?.note ?? null
  const said = () => props.line
  const before = () => phase() === 'hello' || phase() === 'missed'

  const micLabel = (): string =>
    phase() === 'starting'
      ? ONBOARDING_COPY.opening
      : props.controller.mercHas()
        ? ONBOARDING_COPY.mercsTurn
        : ONBOARDING_COPY.sing

  /** The note's name, for somebody who has never read one. */
  const meaning = (): JSX.Element => (
    <Show when={note()}>
      {(name) => (
        <p
          class={`${styles.fine} ${styles.meaning}`}
          data-testid="onboarding-note-meaning"
        >
          {noteMeaning(name())}
        </p>
      )}
    </Show>
  )

  // The lane's box, measured: the ribbon's canvases are sized to it.
  let laneEl: HTMLDivElement | undefined
  const [box, setBox] = createSignal<LaneBox | null>(null)
  const measure = (): void => {
    if (laneEl === undefined) return
    const rect = laneEl.getBoundingClientRect()
    const width = Math.round(rect.width)
    const height = Math.round(rect.height)
    const now = box()
    if (now !== null && now.width === width && now.height === height) return
    setBox(width > 0 && height > 0 ? laneFor(width, height) : null)
    props.controller.redraw()
  }
  onMount(() => {
    measure()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure)
      onCleanup(() => window.removeEventListener('resize', measure))
      return
    }
    const observer = new ResizeObserver(measure)
    if (laneEl !== undefined) observer.observe(laneEl)
    onCleanup(() => observer.disconnect())
  })

  return (
    <div class={styles.beat} data-phase={phase()}>
      <div class={styles.stage}>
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

        <div class={styles.merc}>{props.merc}</div>

        <div
          ref={laneEl}
          class={styles.lane}
          classList={{ [styles.laneAway]: phase() === 'heard' }}
          data-testid="onboarding-lane"
        >
          <GlideRibbon
            width={box()?.width ?? 1}
            height={box()?.height ?? 1}
            scale={(box()?.width ?? 390) / 390}
            class={styles.ribbon}
            testId="onboarding-ribbon"
            glowTestId="onboarding-ribbon-glow"
            onReady={(api) => {
              props.controller.attachLane({ box, draw: api.draw })
            }}
          />
          <Show when={box()}>
            {(lane) => (
              <span
                class={styles.head}
                style={{ left: `${lane().headX}px` }}
                aria-hidden="true"
              />
            )}
          </Show>
          {/* By the example line it labels: its right edge just short of
              the head the line is drawn up to, over the line, not at the
              lane's far left. A tap has Merc hum its note. */}
          <Show when={props.controller.demo()}>
            <button
              type="button"
              class={styles.example}
              style={{ left: `${box()?.headX ?? 0}px` }}
              onClick={() => props.controller.hearExample()}
              aria-label={ONBOARDING_COPY.hearExample}
              data-testid="onboarding-example"
            >
              <SpeakerIcon size={12} />
              {ONBOARDING_COPY.example}
            </button>
          </Show>
          {/* Its name is a box of its own, for the swap to carry to the
              ladder (beat-swap.ts). */}
          <Show when={phase() === 'heard' ? note() : null}>
            {(name) => (
              <p class={styles.note} data-testid="onboarding-note">
                <span class={`${styles.noteName} ${NOTE_CLASS}`}>
                  {noteOnScreen(name())}
                </span>
              </p>
            )}
          </Show>
        </div>
      </div>

      <div class={`${styles.foot} ${styles.footFirst}`}>
        <Switch>
          <Match when={phase() === 'heard' ? props.saved : undefined}>
            {(ways) => (
              <div class={styles.ways}>
                {meaning()}
                <button
                  type="button"
                  class={styles.primary}
                  onClick={() => ways().onSee()}
                  data-testid="onboarding-see-saved"
                >
                  {ONBOARDING_COPY.seeVoice}
                </button>
                <button
                  type="button"
                  class={styles.secondary}
                  onClick={() => ways().onFindAgain()}
                  data-testid="onboarding-find-range"
                >
                  {ONBOARDING_COPY.findRangeAgain}
                </button>
              </div>
            )}
          </Match>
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
            {/* Under the caption while the mic is down: what it is for
                before the first take; after a long quiet, Continue without
                the mic, as a refused mic has, so a mic that opens and
                cannot hear the singer is never a dead end. A tap on the mic
                takes it away. */}
            <MicFoot
              state={props.controller.micState()}
              level={props.controller.level}
              progress={props.controller.progress()}
              still={props.controller.still()}
              label={micLabel()}
              onTap={() => props.controller.tapMic()}
              mercHas={props.controller.mercHas()}
              onMyTurn={() => props.controller.myTurn()}
            >
              <Switch
                fallback={
                  <p
                    class={styles.fine}
                    classList={{ [styles.away]: !before() }}
                    data-testid="onboarding-priming"
                  >
                    {ONBOARDING_COPY.listens}
                  </p>
                }
              >
                <Match when={phase() === 'heard'}>{meaning()}</Match>
                <Match
                  when={
                    phase() === 'missed' && props.onWithoutMic !== undefined
                  }
                >
                  <WithoutMic onWithoutMic={props.onWithoutMic} />
                </Match>
              </Switch>
            </MicFoot>
            {/* The mic's promise, once, by the first ask for it; kept in
                the flow while the mic listens, so the mic stays put. */}
            <p
              class={styles.promise}
              classList={{ [styles.away]: phase() !== 'hello' }}
              data-testid="onboarding-promise"
            >
              <LockIcon size={14} /> {voicePromise()}
            </p>
          </Match>
        </Switch>
      </div>
    </div>
  )
}
