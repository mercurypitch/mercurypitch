// ============================================================
// LineView: the sung line on screen (S7b beat 8)
// ============================================================
//
// Top to bottom: Merc in his guide slot at the side, his line beside him
// (S7b §3.3), since the line wants the room; the lane, the tune's notes as
// bars at their pitches and times, a cursor running over them, and the
// singer's voice drawn across them in the turn; the words, lighting as the
// cursor reaches them. The foot holds the mic, its ways back when it would
// not open, or, once the line is scored, the chip, "8 of 10 notes on
// pitch", over the ways on. The controller (useLine.ts) decides; this draws.
//
// WHAT TO DO NOW, AND ONLY THAT. Under the mic, one thing at a time: "Merc's
// turn" while he sings, "Get ready" through the count, "Listening" while the
// singer does. Once Merc has sung it, "Sing it back" over two small ways for
// somebody new to this: hear it again, as often as they like, and three
// notes in place of ten (sung-line.ts), or the whole line back again.
//
// THE COUNT, four, three, two, one, stands over the lane, where the eyes have to
// be when it ends, with the first note lit under it: that is where to come
// in. The cursor runs in on the last beat.
//
// THE WAYS ON, after a score: the one Merc points to is the big button
// (lineLead), the others small under it. Continue; but under four in ten,
// the three notes after the whole line, and Once more after the three.
//
// On Merc's call the bars light in his colour as he sings them; in the
// singer's turn they light as the cursor passes, and the score marks each
// one hit (teal) or missed (dashed).
//
// Merc's line is read out by the layer's one live region (lineSaysText);
// the bubble is hidden from a screen reader so it is not read twice. The
// lane is a picture of what the words and the chip say, so it is hidden
// too, the count with it: its tones are heard. Merc is decorative (MercView
// is aria-hidden).

import type { JSX } from 'solid-js'
import { createMemo, For, Index, Match, Show, Switch } from 'solid-js'
import { MicBlocked } from '@/components/room-kit/RoomControls'
import { MelodyIcon, RefreshIcon, SpeakerIcon, ThreeNotesIcon, } from '../shell/icons'
import { lineFacts } from './line-score'
import type { TracePoint } from './line-trace'
import line from './LineView.module.css'
import { MicFoot } from './MicFoot'
import styles from './NativeOnboarding.module.css'
import { lineLead, lineScoreText, lineVerdict, micBlockedLine, ONBOARDING_COPY, } from './onboarding-copy'
import type { Tune } from './sung-line'
import type { LineController } from './useLine'
import { WithoutMic } from './WithoutMic'

/** The lane's lead before the first note, s: the cursor runs in from it. */
export const LEAD_IN_SEC = 1
/** The lane's room after the last note, s. */
const TAIL_SEC = 0.3
/** Semitones of room under the tonic and over the top note. */
const PAD = 2

export interface LineViewProps {
  controller: LineController
  /** A refused or failed mic's one way on (WithoutMic.tsx): the
   *  onboarding's, and none for the range on its own. */
  onWithoutMic?: () => void
  /** Merc's line in the bubble (lineSaysText), or null for none. */
  line: string | null
  /** Continue: beat 9, or the Sing room. */
  onContinue: () => void
  /** Continue was tapped and what follows is being decided. */
  continuing: boolean
  /** Merc: the layer's own view of him. */
  merc: JSX.Element
}

/** What Merc says on the line, for the bubble and the live region. */
export function lineSaysText(controller: LineController): string | null {
  switch (controller.says()) {
    case null:
      return null
    case 'ask':
      return ONBOARDING_COPY.lineAsk
    case 'again':
      return ONBOARDING_COPY.lineAskAgain
    case 'go':
      return controller.tune().id === 'three'
        ? ONBOARDING_COPY.threeGo
        : ONBOARDING_COPY.lineGo
    case 'turn':
      // The same through count and tune: a change would be read out into
      // the singer's first note.
      return ONBOARDING_COPY.getReady
    case 'unheard':
      return ONBOARDING_COPY.lineUnheard
    case 'verdict': {
      const { score } = controller.state()
      const tune = controller.tune()
      return score === null
        ? null
        : lineVerdict(lineFacts(score, tune), tune.id)
    }
    case 'blocked':
    case 'still-blocked':
      return micBlockedLine(
        controller.state().block,
        controller.says() === 'still-blocked',
      )
  }
}

/** The lane's height for a tune, semitones: PAD over and under its notes. */
const heightOf = (tune: Tune): number => tune.span + 2 * PAD
/** And its width, s: the lead, the tune and the tail. */
const widthOf = (tune: Tune): number => LEAD_IN_SEC + tune.seconds + TAIL_SEC

/**
 * The voice's strokes, as polyline points in the lane's own units: seconds
 * across, semitones down from `top`, kept just inside the lane. The trace
 * runs on past the tune: only what falls inside the lane is drawn.
 */
function strokes(
  points: readonly TracePoint[],
  tune: Tune,
  top: number,
): string[] {
  const out: string[] = []
  let current: string[] = []
  for (const point of points) {
    if (point.at < -LEAD_IN_SEC || point.at > tune.seconds + TAIL_SEC) continue
    if (point.fresh && current.length > 0) {
      out.push(current.join(' '))
      current = []
    }
    const y = Math.min(heightOf(tune) - 0.3, Math.max(0.3, top - point.midi))
    current.push(`${point.at.toFixed(3)},${y.toFixed(3)}`)
  }
  if (current.length > 0) out.push(current.join(' '))
  return out
}

/** The lane and the words of the tune the singer has, and where it is. */
function TuneView(props: {
  controller: LineController
  tune: Tune
}): JSX.Element {
  const phase = () => props.controller.state().phase
  const cursor = () => props.controller.cursor()
  const score = () => props.controller.state().score
  /** The lane's top, MIDI: PAD over the tune's highest note. */
  const top = () => props.controller.tonic() + props.tune.span + PAD

  /** Each note: passed on this pass, and its verdict once scored. */
  const bars = createMemo(() =>
    props.tune.notes.map((note, index) => {
      const now = cursor()
      const verdict = score()?.notes[index] ?? null
      return {
        x1: note.at + 0.06,
        x2: note.at + note.seconds - 0.1,
        y: top() - (props.controller.tonic() + note.degree),
        passed: now !== null && now.at >= note.at,
        pass: now?.pass ?? null,
        hit: verdict?.hit ?? null,
      }
    }),
  )

  /** A word is lit once the cursor reaches its first note, and all once scored. */
  const lit = (word: number): boolean => {
    if (phase() === 'done') return true
    const now = cursor()
    const first = props.tune.notes.find((note) => note.word === word)
    return now !== null && first !== undefined && now.at >= first.at
  }

  /** The cursor, percent across the lane; none before it runs in. */
  const cursorAt = (): number | null => {
    const now = cursor()
    if (now === null || now.at < -LEAD_IN_SEC) return null
    return Math.min(1, (now.at + LEAD_IN_SEC) / widthOf(props.tune)) * 100
  }

  return (
    <div
      class={line.tune}
      classList={{ [line.still]: props.controller.still() }}
      data-tune={props.tune.id}
    >
      <div
        class={line.lane}
        aria-hidden="true"
        data-counting={props.controller.count() === null ? undefined : 'on'}
        data-testid="onboarding-sung-lane"
      >
        <svg
          class={line.svg}
          viewBox={`${-LEAD_IN_SEC} 0 ${widthOf(props.tune)} ${heightOf(props.tune)}`}
          preserveAspectRatio="none"
        >
          {/* By place, not by value: each bar is one line all along, so what
              lights it can be a change it goes through. */}
          <Index each={bars()}>
            {(bar, index) => (
              <line
                class={line.bar}
                classList={{
                  [line.barNext]:
                    index === 0 && props.controller.count() !== null,
                  [line.barCall]: bar().passed && bar().pass === 'call',
                  [line.barTurn]: bar().passed && bar().pass === 'turn',
                  [line.barHit]: bar().hit === true,
                  [line.barMiss]: bar().hit === false,
                }}
                x1={bar().x1}
                x2={bar().x2}
                y1={bar().y}
                y2={bar().y}
                data-note={index}
                data-pass={bar().passed ? (bar().pass ?? undefined) : undefined}
                data-hit={
                  bar().hit === null
                    ? undefined
                    : bar().hit === true
                      ? 'on'
                      : 'off'
                }
              />
            )}
          </Index>
          <For each={strokes(props.controller.trace(), props.tune, top())}>
            {(points) => <polyline class={line.trace} points={points} />}
          </For>
        </svg>
        <Show when={cursorAt() !== null}>
          <span
            class={line.cursor}
            classList={{ [line.cursorCall]: cursor()?.pass === 'call' }}
            style={{ left: `${cursorAt() ?? 0}%` }}
          />
        </Show>
        {/* Keyed, so each beat is a number of its own that comes in. */}
        <Show when={props.controller.count()} keyed>
          {(beat) => (
            <span class={line.count} data-testid="onboarding-count">
              {beat}
            </span>
          )}
        </Show>
      </div>

      <p class={line.words} data-testid="onboarding-sung-words">
        <For each={props.tune.words}>
          {(word, index) => (
            <>
              <span classList={{ [line.lit]: lit(index()) }}>{word}</span>{' '}
            </>
          )}
        </For>
      </p>
    </div>
  )
}

/** A small way under the big one, with its picture. */
function SmallWay(props: {
  icon: JSX.Element
  label: string
  disabled?: boolean
  onTap: () => void
  testId: string
}): JSX.Element {
  return (
    <button
      type="button"
      class={`${styles.secondary} ${styles.small}`}
      disabled={props.disabled === true}
      onClick={() => props.onTap()}
      data-testid={props.testId}
    >
      {props.icon}
      {props.label}
    </button>
  )
}

export function LineView(props: LineViewProps): JSX.Element {
  const phase = () => props.controller.state().phase
  const heard = () => props.controller.state().heard
  const score = () => props.controller.state().score
  const three = () => props.controller.tune().id === 'three'

  /** Under the mic: what is happening, in a word or two. */
  const caption = (): string => {
    switch (phase()) {
      case 'starting':
        return ONBOARDING_COPY.opening
      case 'listen':
      case 'call':
        return ONBOARDING_COPY.mercsTurn
      // Until the first note is due: from there it says it is listening.
      case 'turn':
        return ONBOARDING_COPY.getReady
      default:
        return heard() ? ONBOARDING_COPY.singBack : ONBOARDING_COPY.singLine
    }
  }
  /** The mic's name, for a screen reader: the caption, and what a tap does. */
  const micLabel = (): string => {
    switch (phase()) {
      case 'listen':
      case 'call':
        return ONBOARDING_COPY.mercsTurnSing
      case 'turn':
        return ONBOARDING_COPY.getReadyStop
      default:
        return caption()
    }
  }

  /** The other tune: three notes for the whole line, or the line again. */
  const otherTune = (disabled: boolean): JSX.Element => (
    <SmallWay
      icon={three() ? <MelodyIcon size={18} /> : <ThreeNotesIcon size={18} />}
      label={three() ? ONBOARDING_COPY.wholeLine : ONBOARDING_COPY.threeNotes}
      disabled={disabled}
      onTap={() => props.controller.choose(three() ? 'line' : 'three')}
      testId="onboarding-other-tune"
    />
  )

  /** The way on Merc points to, as the big button; the others under it. */
  const lead = () =>
    lineLead(score()?.hit ?? 0, score()?.total ?? 0, props.controller.tune().id)

  const continueButton = (big: boolean): JSX.Element => (
    <button
      type="button"
      class={big ? styles.primary : `${styles.secondary} ${styles.small}`}
      disabled={props.continuing}
      aria-busy={props.continuing ? 'true' : undefined}
      onClick={() => props.onContinue()}
      data-testid="onboarding-continue"
    >
      {ONBOARDING_COPY.continue}
    </button>
  )

  const againButton = (big: boolean): JSX.Element => (
    <button
      type="button"
      class={big ? styles.primary : `${styles.secondary} ${styles.small}`}
      disabled={props.continuing}
      onClick={() => props.controller.again()}
      data-testid="onboarding-sung-again"
    >
      <Show when={!big}>
        <RefreshIcon size={18} />
      </Show>
      {ONBOARDING_COPY.again}
    </button>
  )

  return (
    <div
      class={styles.beat}
      data-phase={phase()}
      data-testid="onboarding-sung-line"
    >
      <div class={styles.stage}>
        {/* Merc in his guide slot, his line beside him (S7b §3.3). */}
        <div class={line.guide}>
          <div class={`${styles.merc} ${line.merc}`}>{props.merc}</div>
          <div class={line.says}>
            {/* In the turn he is quiet: the count and the words under the
                mic say it, and only a screen reader needs it again. */}
            <Show when={phase() !== 'turn' && props.line}>
              {(text) => (
                <p
                  class={`${styles.bubble} ${line.bubble}`}
                  aria-hidden="true"
                  data-testid="onboarding-line"
                >
                  {text()}
                </p>
              )}
            </Show>
          </div>
        </div>

        <Show when={props.controller.tune()} keyed>
          {(tune) => <TuneView controller={props.controller} tune={tune} />}
        </Show>
      </div>

      <div class={`${styles.foot} ${styles.footMic}`}>
        <Switch>
          <Match when={phase() === 'done'}>
            {/* The score over the ways on, where the foot held only empty
                room above them. */}
            <p
              class={line.score}
              data-shown={score() === null ? 'off' : 'on'}
              data-testid="onboarding-sung-score"
            >
              {lineScoreText(score()?.hit ?? 0, score()?.total ?? 0)}
            </p>
            <div class={styles.ways} data-lead={lead()}>
              <Switch>
                <Match when={lead() === 'continue'}>
                  {continueButton(true)}
                  <div class={styles.smallWays}>
                    {againButton(false)}
                    <Show when={three()}>{otherTune(props.continuing)}</Show>
                  </div>
                </Match>
                <Match when={lead() === 'three'}>
                  <button
                    type="button"
                    class={styles.primary}
                    disabled={props.continuing}
                    onClick={() => props.controller.choose('three')}
                    data-testid="onboarding-try-three"
                  >
                    {ONBOARDING_COPY.tryThree}
                  </button>
                  <div class={styles.smallWays}>
                    {againButton(false)}
                    {continueButton(false)}
                  </div>
                </Match>
                <Match when={lead() === 'again'}>
                  {againButton(true)}
                  <div class={styles.smallWays}>{continueButton(false)}</div>
                </Match>
              </Switch>
            </div>
          </Match>
          <Match when={phase() === 'blocked'}>
            <MicBlocked
              block={props.controller.state().block}
              onRetry={() => props.controller.again()}
              retryTestId="onboarding-retry"
              saidBy="merc"
            />
            <WithoutMic onWithoutMic={props.onWithoutMic} />
          </Match>
          <Match when={true}>
            <MicFoot
              state={props.controller.micState()}
              level={props.controller.level}
              still={props.controller.still()}
              label={micLabel()}
              caption={caption()}
              onTap={() => props.controller.tapMic()}
            >
              <Switch>
                <Match when={phase() === 'listen'}>
                  <p class={styles.fine}>{ONBOARDING_COPY.humAlong}</p>
                </Match>
                <Match when={phase() === 'call'}>
                  <p class={styles.fine}>{ONBOARDING_COPY.turnNext}</p>
                </Match>
                <Match when={phase() === 'ready' && !heard()}>
                  <p class={styles.fine}>{ONBOARDING_COPY.lineHow}</p>
                </Match>
                <Match when={phase() === 'ready' || phase() === 'missed'}>
                  <div class={styles.smallWays}>
                    <SmallWay
                      icon={<SpeakerIcon size={18} />}
                      label={ONBOARDING_COPY.hearAgain}
                      onTap={() => props.controller.hear()}
                      testId="onboarding-hear-again"
                    />
                    {otherTune(false)}
                  </div>
                </Match>
              </Switch>
            </MicFoot>
          </Match>
        </Switch>
      </div>
    </div>
  )
}
