// ============================================================
// After a run: the verdict first, then the bar that caught the player
// ============================================================
//
// Way A of "The result screen, three ways" (24 Dec 2026). Counted notes: no
// percentage, no grade and no points. Everything the screen says comes in
// through its props, so another way of saying it replaces this file alone.

import type { Component, JSX } from 'solid-js'
import { For, Show } from 'solid-js'
import { RoomButton } from '@/components/room-stage/RoomControls'
import { formatDay } from '@/lib/i18n/format'
import type { BarTally } from '@/lib/room-songs/run-tally'
import type { RoomResult } from '../instrument-room'
import { ROOMS } from '../instrument-rooms.messages'
import styles from './room-ui.module.css'

export type SpeedKey = '1' | '0.75' | '0.5'
export const SPEEDS: readonly number[] = [1, 0.75, 0.5]
export const speedKey = (speed: number): SpeedKey =>
  speed === 0.75 ? '0.75' : speed === 0.5 ? '0.5' : '1'

interface RunResultProps {
  result: RoomResult
  /** "Right hand", where the player chose one; else null. */
  part: string | null
  /** Why nothing was counted, for a run nothing marked. */
  unmarked: string
  onPlayBar: (barIndex: number) => void
  onAgain: () => void
  /** One more way on, a word: the other hand. */
  more?: JSX.Element
}

const DRAWN_BARS = 96
const HEIGHT = 40

/** Bars drawn as they are, or a few to a mark in a long song. */
function marksOf(bars: readonly BarTally[]): BarTally[] {
  const each = Math.ceil(bars.length / DRAWN_BARS)
  if (each <= 1) return [...bars]
  const marks: BarTally[] = []
  for (let from = 0; from < bars.length; from += each) {
    const some = bars.slice(from, from + each)
    marks.push({
      bar: some[0].bar,
      startBeat: some[0].startBeat,
      landed: some.reduce((sum, bar) => sum + bar.landed, 0),
      asked: some.reduce((sum, bar) => sum + bar.asked, 0),
    })
  }
  return marks
}

/** The song bar by bar: a faint line for what was asked, lit as it landed. */
const RunShape: Component<{ bars: readonly BarTally[] }> = (props) => {
  const marks = (): BarTally[] => marksOf(props.bars)
  return (
    <svg
      class={styles.shape}
      viewBox={`0 0 ${marks().length * 10} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      data-testid="room-run-shape"
    >
      <For each={marks()}>
        {(mark, index) => {
          const x = (): number => index() * 10 + 5
          const top = (): number =>
            HEIGHT - 1 - (HEIGHT - 2) * (mark.landed / mark.asked)
          return (
            <>
              <line
                x1={x()}
                x2={x()}
                y1="1"
                y2={HEIGHT - 1}
                stroke="var(--rs-hair)"
                stroke-width="1.25"
                vector-effect="non-scaling-stroke"
              />
              <line
                x1={x()}
                x2={x()}
                y1={top()}
                y2={HEIGHT - 1}
                stroke="var(--rs-accent)"
                stroke-width="3"
                stroke-linecap="round"
                vector-effect="non-scaling-stroke"
              />
            </>
          )
        }}
      </For>
    </svg>
  )
}

const signed = (by: number): string => (by > 0 ? `+${by}` : `\u2212${-by}`)

/** "+14 on your run of 22 December": this year's day needs no year. */
function changeLine(result: RoomResult): string | null {
  const { change } = result
  if (change === null) return null
  const date = formatDay(new Date(change.since), {
    day: 'numeric',
    month: 'long',
  })
  if (change.by === 0) return ROOMS.sameAs({ date })
  const values = { by: signed(change.by), date }
  return change.thenSpeed === null
    ? ROOMS.since(values)
    : ROOMS.sinceAt(speedKey(change.thenSpeed), values)
}

export const RunResult: Component<RunResultProps> = (props) => {
  const tally = () => props.result.tally
  const caught = () => (props.result.marked ? tally().caughtBy : null)
  return (
    <div class={styles.result} data-testid="room-result">
      <Show
        when={props.result.marked}
        fallback={
          <div>
            <h1 class={styles.doorName}>{ROOMS.nothingMarked}</h1>
            <p class={styles.of}>{props.unmarked}</p>
          </div>
        }
      >
        <div>
          <h1 class={styles.verdict}>
            {ROOMS.ofAsked({
              landed: tally().landed,
              asked: tally().asked,
            })}
          </h1>
          <p class={styles.of}>
            <Show when={props.part}>{(part) => <>{part()}, </>}</Show>
            {ROOMS.notesLanded(speedKey(props.result.speed))}
          </p>
          <Show when={changeLine(props.result)}>
            {(line) => <p class={styles.change}>{line()}</p>}
          </Show>
        </div>
        <div>
          <RunShape bars={props.result.bars} />
          <ul class={styles.lines}>
            <Show when={caught()}>
              {(bar) => (
                <li>
                  <button
                    type="button"
                    class={styles.lineRow}
                    data-testid="room-caught"
                    onClick={() => props.onPlayBar(bar().bar - 1)}
                  >
                    <span>{ROOMS.caught({ bar: bar().bar })}</span>
                    <span>
                      {ROOMS.caughtCount({
                        landed: bar().landed,
                        asked: bar().asked,
                      })}
                    </span>
                  </button>
                </li>
              )}
            </Show>
            <Show when={tally().cleanest}>
              {(clean) => (
                <li class={styles.lineRow} data-testid="room-cleanest">
                  <span>
                    {ROOMS.cleanest({
                      from: clean().fromBar,
                      to: clean().toBar,
                    })}
                  </span>
                  <span>{ROOMS.allOf({ n: clean().notes })}</span>
                </li>
              )}
            </Show>
          </ul>
        </div>
      </Show>
      <div class={styles.ways}>
        {props.more}
        <Show
          when={caught()}
          fallback={
            <RoomButton
              kind="main"
              onClick={() => props.onAgain()}
              testId="room-again"
            >
              {ROOMS.playAgain}
            </RoomButton>
          }
        >
          {(bar) => (
            <>
              <RoomButton
                kind="line"
                onClick={() => props.onAgain()}
                testId="room-again"
              >
                {ROOMS.playAgain}
              </RoomButton>
              <RoomButton
                kind="main"
                onClick={() => props.onPlayBar(bar().bar - 1)}
                testId="room-play-bar"
              >
                {ROOMS.playBar({ bar: bar().bar })}
              </RoomButton>
            </>
          )}
        </Show>
      </div>
    </div>
  )
}
