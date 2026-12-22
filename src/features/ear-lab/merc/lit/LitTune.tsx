// ============================================================
// The Ear Quiz's tune in the room's light: two rows of Span's orbs, one a
// playing, with one note of the second moved (/ear-quiz draws it through
// ../QuizStage.tsx).
//
// A tune played twice is drawn twice, one row under the other, so what is
// asked can be seen: which column was not the same both times? Each column
// stands over the page's pad of its number (SIDE is the pads' own margin).
// While it plays the rows are level, as Span's orbs are, since their heights
// would draw the answer for the eye. The reveal lays the two rows over each
// other on the scale: every note meets itself but one.
// ============================================================

import type { JSX } from 'solid-js'
import { createEffect, createSignal, For, on, Show } from 'solid-js'
import { arrivalAge, useArrivals, useStageClock } from './clock'
import type { Point } from './draw'
import { easeOutBack, hundredth, lerp, lineD, polyD, progress, tenth, } from './draw'
import { Glow, LitDefs, litIds, Orb, Ring, STAGE_W, TEAL, TEAL_PALE, WHITE, } from './kit'
import styles from './lit.module.css'
import { LIT_TUNE } from './lit-tune.messages'

export interface LitTuneProps {
  /** The tune in scale degrees, 1 to 8, as it is first played. */
  first: readonly number[]
  /** As it is played again: the same but for one note. */
  second: readonly number[]
  /** The note sounding, from 1. 0: none. */
  sounding: number
  /** Which playing it is in. */
  pass: 1 | 2
  /** The answer is out. */
  revealed: boolean
}

/** The instrument's height, which is all of it the quiz shows. Low, so that
 *  a short screen can still draw it wide: nine pads stand under nine orbs. */
export const TUNE_H = 232
/** From the stage's edge to the first pad and from the last one. */
const SIDE = 16
/** Where the two playings' rows stand. */
const ROW_Y = [74, 158] as const
/** Where the scale's first and eighth notes stand. */
const LOW_Y = 196
const HIGH_Y = 36
const DEGREES = [1, 2, 3, 4, 5, 6, 7, 8]
const R = 12
/** Under a dim orb, so its row's line does not show through it. */
const INK = '#0a1030'
/** The rows have met by now, however long the tune. */
const MET_AT = 900
/** A label over a note this near the stage's edge would run off it, and ends
 *  this far from it instead. */
const NEAR_EDGE = 52
const LABEL_END = 12

/** Where the middle of pad `i` of `count` stands (from 0). */
export function tuneNoteX(i: number, count: number): number {
  return SIDE + ((i + 0.5) * (STAGE_W - SIDE * 2)) / count
}

const degreeY = (degree: number): number =>
  lerp(LOW_Y, HIGH_Y, (degree - 1) / (DEGREES.length - 1))

export function LitTune(props: LitTuneProps): JSX.Element {
  const ids = litIds()
  const clock = useStageClock()
  const arrivals = useArrivals(() => props.sounding, clock)
  /** The last note heard in each playing. */
  const [heard, setHeard] = createSignal<readonly [number, number]>([0, 0])
  createEffect(
    on(
      () => [props.sounding, props.pass] as const,
      ([note, pass]) => {
        if (note === 0) return
        setHeard((was) => (pass === 1 ? [note, 0] : [was[0], note]))
      },
    ),
  )
  createEffect(
    on(clock.beat, (beat) => {
      if (beat === 'listen' && props.sounding === 0) setHeard([0, 0])
    }),
  )

  const count = (): number => props.first.length
  const x = (i: number): number => tuneNoteX(i, count())
  const changed = (): number =>
    props.first.findIndex((degree, i) => degree !== props.second[i])
  const way = (): 'up' | 'down' =>
    props.second[changed()] > props.first[changed()] ? 'up' : 'down'

  /** Where the word over the moved note stands, and by which end. */
  const labelAt = (): { x: number; by: 'start' | 'middle' | 'end' } => {
    const at = x(changed())
    if (at < NEAR_EDGE) return { x: LABEL_END, by: 'start' }
    if (at > STAGE_W - NEAR_EDGE) return { x: STAGE_W - LABEL_END, by: 'end' }
    return { x: at, by: 'middle' }
  }

  const y = (row: 0 | 1, i: number): number => {
    if (!props.revealed) return ROW_Y[row]
    const degree = (row === 0 ? props.first : props.second)[i]
    const drop = easeOutBack(progress(clock.t(), 40 + i * 45, 440 + i * 45))
    return lerp(ROW_Y[row], degreeY(degree), drop)
  }
  /** How far the rows have become one. */
  const met = (): number => progress(clock.t(), MET_AT - 200, MET_AT + 150)
  const sounds = (row: 0 | 1, i: number): boolean =>
    props.sounding === i + 1 && props.pass === row + 1

  const light = (row: 0 | 1, i: number): number => {
    if (props.revealed) {
      if (sounds(row, i) || (row === 1 && i === changed())) return 1
      // The first playing's orbs give way to the second's, which they met.
      return row === 0 ? 0.6 * (1 - met()) : 0.6
    }
    if (sounds(row, i)) return 1
    if (clock.beat() !== 'listen') return 0.55
    return i < heard()[row] ? 0.6 : 0.24
  }

  /** The tune as it first went, about the note that moved. */
  const wasD = (): string => {
    const at = changed()
    return [at - 1, at + 1]
      .filter((i) => i >= 0 && i < count())
      .map((i) =>
        lineD(x(i), degreeY(props.first[i]), x(at), degreeY(props.first[at])),
      )
      .join('')
  }
  const rowD = (row: 0 | 1): string =>
    polyD(props.first.map((_, i): Point => [x(i), y(row, i)]))

  const label = (): string => {
    if (props.revealed) {
      const note = { note: changed() + 1 }
      return way() === 'up'
        ? LIT_TUNE.movedUp(count(), note)
        : LIT_TUNE.movedDown(count(), note)
    }
    if (props.sounding === 0) return LIT_TUNE.atRest(count())
    const note = { note: props.sounding }
    return props.pass === 1
      ? LIT_TUNE.soundingFirst(count(), note)
      : LIT_TUNE.soundingSecond(count(), note)
  }

  return (
    <svg
      class={styles.instrument}
      viewBox={`0 0 ${STAGE_W} ${TUNE_H}`}
      role="img"
      aria-label={label()}
      data-instrument="tune-rows"
    >
      <LitDefs ids={ids} height={TUNE_H} />
      <Show when={props.revealed}>
        <For each={DEGREES}>
          {(degree) => (
            <line
              x1={SIDE}
              x2={STAGE_W - SIDE}
              y1={tenth(degreeY(degree))}
              y2={tenth(degreeY(degree))}
              class={styles.faint}
            />
          )}
        </For>
      </Show>
      <Show when={!props.revealed}>
        <For each={[0, 1] as const}>
          {(row) => (
            <text
              x={SIDE}
              y={ROW_Y[row] - R - 12}
              class={
                props.sounding > 0 && props.pass === row + 1
                  ? styles.name
                  : styles.label
              }
              data-part="playing"
            >
              {LIT_TUNE.playing(row === 0 ? 'first' : 'second')}
            </text>
          )}
        </For>
      </Show>
      <For each={[0, 1] as const}>
        {(row) => (
          <Show when={row === 1 || !props.revealed || met() < 1}>
            <Glow
              d={rowD(row)}
              width={props.revealed ? 2 : 1.4}
              stroke={WHITE}
              opacity={hundredth(
                !props.revealed ? 0.2 : row === 1 ? 0.5 : 0.3 * (1 - met()),
              )}
            />
          </Show>
        )}
      </For>
      <Show when={props.revealed}>
        <g opacity={hundredth(met())}>
          <path
            d={wasD()}
            fill="none"
            stroke={TEAL_PALE}
            stroke-width="1.6"
            stroke-dasharray="3 5"
            opacity="0.7"
          />
          <circle
            cx={tenth(x(changed()))}
            cy={tenth(degreeY(props.first[changed()]))}
            r={R}
            fill="none"
            stroke={TEAL_PALE}
            stroke-width="2"
            stroke-dasharray="3 3"
            data-part="was"
          />
        </g>
      </Show>

      <For each={[0, 1] as const}>
        {(row) => (
          <For each={Array.from({ length: count() }, (_, i) => i)}>
            {(i) => {
              const isMoved = (): boolean =>
                props.revealed && row === 1 && i === changed()
              return (
                <g
                  data-note={i + 1}
                  data-row={row + 1}
                  data-sounding={sounds(row, i) ? '' : undefined}
                  data-moved={isMoved() ? '' : undefined}
                >
                  <circle
                    cx={tenth(x(i))}
                    cy={tenth(y(row, i))}
                    r={R}
                    fill={INK}
                    opacity={hundredth(
                      props.revealed && row === 0 ? 1 - met() : 1,
                    )}
                  />
                  <Orb
                    ids={ids}
                    x={x(i)}
                    y={y(row, i)}
                    r={R}
                    teal={isMoved()}
                    lit={hundredth(light(row, i))}
                    glow={sounds(row, i) ? 0.85 : 0}
                  />
                  <Show when={isMoved()}>
                    <circle
                      cx={tenth(x(i))}
                      cy={tenth(y(row, i))}
                      r={R + 5}
                      fill="none"
                      stroke={TEAL}
                      stroke-width="1.6"
                      opacity={hundredth(met())}
                    />
                  </Show>
                  <Show when={sounds(row, i)}>
                    <Ring
                      x={x(i)}
                      y={y(row, i)}
                      t={arrivalAge(arrivals(), i, clock) ?? -1}
                      ms={460}
                      from={R}
                      to={28}
                      width={1.6}
                    />
                  </Show>
                </g>
              )
            }}
          </For>
        )}
      </For>
      <Show when={props.revealed}>
        <text
          x={tenth(labelAt().x)}
          y={tenth(
            degreeY(props.second[changed()]) + (way() === 'up' ? -24 : 34),
          )}
          class={`${styles.name} ${styles.teal} ${styles.edged}`}
          text-anchor={labelAt().by}
          opacity={hundredth(met())}
          data-part="moved"
        >
          {LIT_TUNE.moved(way())}
        </text>
      </Show>
    </svg>
  )
}
