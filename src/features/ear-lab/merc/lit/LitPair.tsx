// ============================================================
// The Ear Quiz's two tones in Hairline's glass: two strings side by side,
// the first tone's on the left and the second's on the right
// (/ear-quiz draws it through ../QuizStage.tsx).
//
// Hairline's own lens lays its two lines one over the other, unnamed, for a
// player the lab has taught that. Somebody on their first question reads the
// upper line as the answer. Here each string stands over its own pad and
// both lie level, and a string shakes while its tone sounds, always by as
// much and as fast, so the eye learns nothing. At the reveal they part.
//
// How far they part follows the gap by its ratio and not to scale: a scale
// that shows a semitone would lose three cents. The words say how far it is.
// ============================================================

import type { JSX } from 'solid-js'
import { For, Show } from 'solid-js'
import loupe from '../loupe.module.css'
import { useStageClock } from './clock'
import { circleD, clamp, lerp, lineD, sineD } from './draw'
import { Glow, LitDefs, litIds, paint, STAGE_W, TEAL_PALE, WHITE } from './kit'
import styles from './lit.module.css'
import { LIT_PAIR } from './lit-pair.messages'

export interface LitPairProps {
  /** How far apart the two tones are, in cents. */
  gap: number
  /** The tone sounding, 1 or 2. 0: none. */
  sounding: 0 | 1 | 2
  /** The higher one, once the answer is out. */
  higher: 'first' | 'second' | null
  /** Drawn apart with no question asked, as on the quiz's first screen. */
  apart?: boolean
  /** A line at the glass's foot. */
  says?: string
}

/** The instrument's height, which is all of it the quiz shows. */
export const PAIR_H = 272
const MID_X = STAGE_W / 2
const MID_Y = PAIR_H / 2
const R = 112
/** Each string's inner and outer end, from the middle. */
const INNER = 11
const OUTER = 92
/** How far apart the strings part for a semitone, and for three cents. */
const WIDEST = 88
const FINEST = 14

/** How far apart the two strings stand for a gap, in px. */
export function pairApart(cents: number): number {
  const place = Math.log(100 / Math.max(1, cents)) / Math.log(100 / 3)
  return lerp(WIDEST, FINEST, clamp(place, 0, 1))
}

const STRINGS = ['first', 'second'] as const

export function LitPair(props: LitPairProps): JSX.Element {
  const ids = litIds()
  const clock = useStageClock()

  /** How far a string stands from the middle: up is less. */
  const shift = (which: 'first' | 'second'): number => {
    const higher = props.higher ?? (props.apart === true ? 'second' : null)
    if (higher === null) return 0
    return ((which === higher ? -1 : 1) * pairApart(props.gap)) / 2
  }
  const ends = (which: 'first' | 'second'): readonly [number, number] =>
    which === 'first'
      ? [MID_X - OUTER, MID_X - INNER]
      : [MID_X + INNER, MID_X + OUTER]
  const sounds = (which: 'first' | 'second'): boolean =>
    props.sounding === STRINGS.indexOf(which) + 1
  const stringD = (which: 'first' | 'second'): string => {
    const [from, to] = ends(which)
    if (!sounds(which)) return lineD(from, MID_Y, to, MID_Y)
    // Held at both ends, as a string is.
    return sineD(from, to, MID_Y, 12, 16, clock.ambient() * 0.03, (x) =>
      Math.sin((Math.PI * (x - from)) / (to - from)),
    )
  }
  const light = (which: 'first' | 'second'): number => {
    if (sounds(which) || props.higher === which) return 1
    return props.higher === null ? 0.72 : 0.5
  }

  const label = (): string => {
    if (props.higher !== null) return LIT_PAIR.answer(props.higher)
    return props.sounding === 0
      ? LIT_PAIR.atRest
      : LIT_PAIR.sounding(STRINGS[props.sounding - 1])
  }

  return (
    <svg
      class={styles.instrument}
      viewBox={`0 0 ${STAGE_W} ${PAIR_H}`}
      role="img"
      aria-label={label()}
      data-instrument="pair-lens"
    >
      <LitDefs ids={ids} height={PAIR_H} />
      <circle
        cx={MID_X}
        cy={MID_Y}
        r={MID_Y}
        fill={paint(ids.glow)}
        opacity="0.4"
      />
      <circle cx={MID_X} cy={MID_Y} r={R} fill={paint(ids.lens)} />
      <Glow
        d={circleD(MID_X, MID_Y, R)}
        width={2.6}
        stroke={paint(ids.across)}
      />
      <circle
        cx={MID_X}
        cy={MID_Y}
        r={R - 8}
        fill="none"
        class={styles.glass}
      />
      <line
        x1={MID_X - R + 10}
        x2={MID_X + R - 10}
        y1={MID_Y}
        y2={MID_Y}
        class={styles.faint}
      />
      <For each={STRINGS}>
        {(which) => (
          <g
            class={loupe.mover}
            style={{ transform: `translateY(${shift(which)}px)` }}
            data-string={which}
            data-sounding={sounds(which) ? '' : undefined}
          >
            <Glow
              d={stringD(which)}
              width={3}
              stroke={props.higher === which ? TEAL_PALE : WHITE}
              opacity={light(which)}
            />
            <Show when={props.higher === which}>
              <text
                x={(ends(which)[0] + ends(which)[1]) / 2}
                y={MID_Y - 13}
                class={`${styles.name} ${styles.teal} ${styles.edged}`}
                text-anchor="middle"
                data-part="higher"
              >
                {LIT_PAIR.higher}
              </text>
            </Show>
          </g>
        )}
      </For>
      <Show when={props.says}>
        <text
          x={MID_X}
          y={MID_Y + 76}
          class={styles.name}
          text-anchor="middle"
          data-part="says"
        >
          {props.says}
        </text>
      </Show>
    </svg>
  )
}
