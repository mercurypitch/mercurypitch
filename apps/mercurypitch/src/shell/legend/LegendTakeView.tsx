// ============================================================
// LegendTakeView — a take of the Legend, and then its result
// ============================================================
//
// While a take is sung: the chip counting the notes lit, the lane
// (LegendLane.tsx), Merc's first note until it is sung, and the room
// kit's mic button to end it. Then its result, as the Ear Lab's plate shows
// a run's: a state chip, the score, the take whole (LegendTrace.tsx), how
// many notes were lit and which way a miss went, the standing once posted,
// and Merc's word on it. The take itself is legend-take.ts.

import type { JSX } from 'solid-js'
import { createMemo, Index, Show } from 'solid-js'
import { MercPresence } from '@/components/room-kit/MercPresence'
import { ROOM_KIT } from '@/components/room-kit/room-kit.messages'
import { MicButton } from '@/components/room-kit/RoomControls'
import { needsSignIn } from '@/db/services/auth-service'
import { challengeResultCopy } from '@/features/challenges/challenge-result-copy'
import type { ChallengeResult } from '@/features/challenges/challenge-result-store'
import { roomChallengeResult } from '@/features/challenges/challenge-result-store'
import { challengeTargetHighlights } from '@/features/challenges/challenge-stage-model'
import type { WeeklyBoard } from '@/features/challenges/weekly-service'
import type { ZenTargetHighlight } from '@/features/zen/types'
import { percentSign } from '@/lib/i18n/format'
import { legendTitle } from '@/lib/mark-words'
import type { MercState } from '@/lib/merc/constants'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import { SCREEN_TITLES } from '../screen-titles.messages'
import { openSignIn } from '../settings/sign-in-state'
import { inCountIn, laneView, missesOf, onFirstNote, traceView, } from './legend-lane'
import { askLine, litLine, mercLine, missLine, standingLine, } from './legend-lines'
import { LEGEND_ROOM } from './legend-room.messages'
import { legendStill } from './legend-stills'
import type { LegendTake } from './legend-take'
import { LegendLane } from './LegendLane'
import { LegendTrace } from './LegendTrace'

/** The result's trace, drawn to scale (its viewBox). */
const TRACE_BOX = { width: 326, height: 112 }

/** More notes than this and the chip's dots would not fit beside its words. */
const MOST_DOTS = 12

export interface TakeViewProps {
  take: LegendTake
  board: () => WeeklyBoard | null
  onDone: () => void
  /** The same take again: a ranked one through Sing it's checks. */
  onAgain: () => void
}

/** The line on the stage while it is sung, then the take's result. */
export function LegendTakeView(props: TakeViewProps): JSX.Element {
  const phase = (): string => props.take.state().phase
  const ranked = (): boolean => props.take.kind() === 'ranked'

  const clock = (): number => {
    const session = props.take.session()
    if (session === null) return 0
    return props.take.outcome() !== null
      ? session.loopDurationSec()
      : session.elapsedSec()
  }
  const points = () => {
    const done = props.take.outcome()
    return done?.points ?? props.take.session()?.activePoints() ?? []
  }
  const targets = () => props.take.session()?.targets() ?? []
  const highlights = createMemo(
    (): Map<string, ZenTargetHighlight> =>
      props.take.session() === null
        ? new Map()
        : challengeTargetHighlights(points(), targets(), clock()),
  )
  const lit = (): number => {
    let count = 0
    for (const highlight of highlights().values()) {
      if (highlight.cleared) count += 1
    }
    return count
  }
  const before = (): boolean => inCountIn(targets(), clock())
  /** Merc says the first note from the moment the take opens until that note
      has been sung. He used to go as it was due, with its name. */
  const opening = (): boolean => onFirstNote(targets(), clock())
  const chip = (): string => {
    if (phase() === 'starting') return ROOM_KIT.micOpening
    if (before()) return LEGEND_ROOM.getReady(props.take.kind())
    return ranked()
      ? LEGEND_ROOM.rankedLit(targets().length, { lit: lit() })
      : LEGEND_ROOM.practiceLit(targets().length, { lit: lit() })
  }
  /** What the lane shows, for a screen reader. */
  const stage = (): string => {
    const title = props.take.challenge()?.title ?? null
    const notes = litLine(lit(), targets().length)
    return title === null
      ? LEGEND_ROOM.stageNoTitle({ lit: notes })
      : LEGEND_ROOM.stage({ title: legendTitle(title), lit: notes })
  }
  const dot = (index: number): 'done' | 'now' | undefined => {
    const target = targets()[index]
    if (target === undefined) return undefined
    if (clock() >= target.endSec) return 'done'
    if (clock() >= target.startSec) return 'now'
    return undefined
  }
  const result = (): ChallengeResult | null => {
    const presented = roomChallengeResult()
    return presented !== null &&
      presented.challengeId === props.take.challenge()?.id
      ? presented
      : null
  }

  return (
    <div class="mp-legend-take" data-testid="legend-take">
      <Show when={phase() === 'starting' || phase() === 'live'}>
        <p
          class="mp-legend-chip"
          aria-live="polite"
          data-testid="legend-take-chip"
        >
          <span>{chip()}</span>
          <Show when={targets().length > 0 && targets().length <= MOST_DOTS}>
            <span class="mp-legend-dots" aria-hidden="true">
              <Index each={targets()}>
                {(_target, index) => <i data-state={dot(index)} />}
              </Index>
            </span>
          </Show>
        </p>
        <div class="mp-legend-take__stage">
          <LegendLane
            view={(box) =>
              laneView(targets(), points(), highlights(), clock(), box)
            }
            summary={stage}
          />
          <Show when={opening()}>
            <Merc
              pose="listen"
              say={() => {
                const first = targets()[0]
                return first === undefined
                  ? LEGEND_ROOM.singEach
                  : LEGEND_ROOM.startsOn({
                      note: midiToNoteNameOctave(Math.round(first.startMidi)),
                    })
              }}
              aside={LEGEND_ROOM.asWritten}
            />
          </Show>
        </div>
        <p class="mp-legend-take__hint">
          {opening() ? '' : LEGEND_ROOM.singEach}
        </p>
        <div class="mp-legend-take__dock">
          <MicButton
            state={phase() === 'live' ? 'sing' : 'wait'}
            level={props.take.level}
            pulse={false}
            disabled={phase() !== 'live'}
            label={ranked() ? LEGEND_ROOM.end : LEGEND_ROOM.stop}
            onClick={() => props.take.stop()}
            testId="legend-stop"
          />
          <span class="mp-legend-take__dock-label" aria-hidden="true">
            {ranked() ? LEGEND_ROOM.end : LEGEND_ROOM.stop}
          </span>
        </div>
      </Show>

      <Show when={phase() === 'blocked'}>
        <div class="mp-legend-result" role="alert" data-testid="legend-blocked">
          <p class="mp-legend-result__line">
            {props.take.block() === 'denied'
              ? LEGEND_ROOM.micDenied
              : ROOM_KIT.micFailed}
          </p>
          <div class="mp-legend-pair mp-legend-result__actions">
            <button
              type="button"
              class="mp-legend-btn mp-legend-btn--fill"
              data-testid="legend-back"
              onClick={() => props.onDone()}
            >
              {LEGEND_ROOM.back}
            </button>
          </div>
        </div>
      </Show>

      <Show when={phase() === 'result' ? props.take.outcome() : null}>
        {(done) => (
          <Result
            take={props.take}
            score={done().summary.score}
            trace={traceView(targets(), done().points, highlights(), TRACE_BOX)}
            lit={lit()}
            total={targets().length}
            misses={missLine(missesOf(targets(), done().points, highlights()))}
            result={result()}
            board={props.board()}
            onAgain={props.onAgain}
            onDone={props.onDone}
          />
        )}
      </Show>
    </div>
  )
}

/** Merc at the foot of the stage, with his line. */
function Merc(props: {
  pose: MercState
  say: () => string
  aside?: string
}): JSX.Element {
  return (
    <div class="mp-legend-merc" data-testid="legend-merc">
      <MercPresence
        state={() => props.pose}
        stillSrc={legendStill(props.pose)}
        size={68}
        class="mp-legend-merc__box"
        testId="legend-merc-box"
      />
      <div class="mp-legend-bubble">
        <p class="mp-legend-bubble__say">{props.say()}</p>
        <Show when={props.aside}>
          <p class="mp-legend-bubble__aside">{props.aside}</p>
        </Show>
      </div>
    </div>
  )
}

interface ResultProps {
  take: LegendTake
  score: number
  trace: ReturnType<typeof traceView>
  lit: number
  total: number
  misses: string | null
  result: ChallengeResult | null
  board: WeeklyBoard | null
  onAgain: () => void
  onDone: () => void
}

/** Each has words of its own on the chip: a state is never its color alone. */
type ResultState = 'practice' | 'saving' | 'posted' | 'failed'

/** A take's result, as the Ear Lab's plate shows a run's. */
function Result(props: ResultProps): JSX.Element {
  const state = (): ResultState => {
    if (props.take.kind() !== 'ranked') return 'practice'
    const save = props.take.saveState()
    if (save === 'posted' && props.result !== null) return 'posted'
    if (save === 'failed') return 'failed'
    return 'saving'
  }
  /** What the trace shows, for a screen reader. */
  const drawn = (): string => {
    const lit = litLine(props.lit, props.total)
    return props.misses === null
      ? LEGEND_ROOM.take({ lit })
      : LEGEND_ROOM.takeMissed({ lit, misses: props.misses })
  }
  return (
    <div
      class="mp-legend-result"
      data-testid="legend-result"
      data-state={state()}
    >
      <div class="mp-legend-result__kicker">
        <p class="mp-legend-cap">
          {state() === 'practice'
            ? LEGEND_ROOM.practiceTake
            : SCREEN_TITLES.legend}
        </p>
        <span class="mp-legend-state" data-state={state()} role="status">
          <Show when={state() === 'saving'}>
            <svg
              class="mp-legend-state__spin"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="12"
                r="8"
                fill="none"
                stroke="currentColor"
                stroke-opacity="0.25"
                stroke-width="2.6"
              />
              <path
                d="M12 4a8 8 0 0 1 8 8"
                fill="none"
                stroke="currentColor"
                stroke-width="2.6"
                stroke-linecap="round"
              />
            </svg>
          </Show>
          <Show when={state() === 'posted'}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </Show>
          <Show when={state() === 'failed'}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
            </svg>
          </Show>
          {LEGEND_ROOM.state(state())}
        </span>
      </div>

      <p class="mp-legend-result__score">
        <span class="mp-legend-result__number">{props.score}</span>
        <span class="mp-legend-result__unit">{percentSign()}</span>
      </p>

      <Show when={state() === 'posted' ? props.result : null}>
        {(posted) => (
          <>
            <h2 class="mp-legend-result__headline">
              {challengeResultCopy(posted()).headline}
            </h2>
            <p class="mp-legend-result__line">
              {askLine(posted().score, posted().targetScore)}
            </p>
            <Show when={posted().badgeGranted}>
              <p class="mp-legend-result__line">{LEGEND_ROOM.badge}</p>
            </Show>
          </>
        )}
      </Show>
      <Show when={state() === 'saving'}>
        <h2 class="mp-legend-result__headline" data-quiet="true">
          {LEGEND_ROOM.savingTake}
        </h2>
      </Show>
      <Show when={state() === 'failed'}>
        <p class="mp-legend-result__line" role="alert">
          {needsSignIn() ? LEGEND_ROOM.notSignedIn : LEGEND_ROOM.notPosted}
        </p>
      </Show>
      <Show when={state() === 'practice'}>
        <h2 class="mp-legend-result__headline" data-quiet="true">
          {LEGEND_ROOM.practiceStays}
        </h2>
        <Show when={props.take.challenge()}>
          {(picked) => (
            <p class="mp-legend-result__line">
              {askLine(null, picked().targetScore)}
            </p>
          )}
        </Show>
      </Show>

      <div class="mp-legend-card mp-legend-result__trace">
        <LegendTrace view={props.trace} box={TRACE_BOX} summary={drawn()} />
        <div class="mp-legend-result__tally">
          <span class="mp-legend-result__lit">
            {litLine(props.lit, props.total)}
          </span>
          <Show when={props.misses}>
            {(line) => <span class="mp-legend-result__misses">{line()}</span>}
          </Show>
        </div>
      </div>

      <Show
        when={
          state() === 'posted' && props.board !== null
            ? standingLine(props.board)
            : null
        }
      >
        {(line) => (
          <p
            class="mp-legend-card mp-legend-you mp-legend-result__you"
            data-testid="legend-result-you"
          >
            <span class="mp-legend-tag" aria-hidden="true">
              {LEGEND_ROOM.you}
            </span>
            <span class="mp-legend-you__words">{line()}</span>
          </p>
        )}
      </Show>

      <Show when={state() === 'posted' ? props.result : null}>
        {(posted) => (
          <div class="mp-legend-result__merc">
            <MercPresence
              state={() =>
                posted().tier === 'attempted' ? 'point' : 'celebrate'
              }
              stillSrc={legendStill(
                posted().tier === 'attempted' ? 'point' : 'celebrate',
              )}
              size={68}
              class="mp-legend-merc__box"
              testId="legend-result-merc"
            />
            <div class="mp-legend-bubble">
              <p class="mp-legend-bubble__say">{mercLine(posted().tier)}</p>
            </div>
          </div>
        )}
      </Show>

      <Show when={state() === 'failed' && needsSignIn()}>
        <button
          type="button"
          class="mp-legend-btn mp-legend-btn--fill mp-legend-result__sign-in"
          data-testid="legend-result-sign-in"
          onClick={() => openSignIn()}
        >
          {LEGEND_ROOM.signIn}
        </button>
      </Show>
      <div class="mp-legend-pair mp-legend-result__actions">
        <button
          type="button"
          class="mp-legend-btn"
          classList={{
            'mp-legend-btn--fill': !(state() === 'failed' && needsSignIn()),
            'mp-legend-btn--line': state() === 'failed' && needsSignIn(),
          }}
          data-testid="legend-again"
          aria-disabled={state() === 'saving' ? 'true' : undefined}
          onClick={() => {
            if (state() === 'saving') return
            props.onAgain()
          }}
        >
          {ROOM_KIT.again}
        </button>
        <button
          type="button"
          class="mp-legend-btn mp-legend-btn--line"
          data-testid="legend-done"
          onClick={() => props.onDone()}
        >
          {ROOM_KIT.done}
        </button>
      </div>
    </div>
  )
}
