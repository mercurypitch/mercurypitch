// ============================================================
// EarTrack — where an ear stands, drawn as what it was asked
// ============================================================
//
// Pitch and timing are a gap that closes from left to right: the mark stands
// where this ear stops hearing it, in the band it most likely sits in. Drawn
// without a band, the gap is lit as far as this ear hears it, as a tune's
// string of beads is as far as it was held. The other ear in a match is a ring
// on the same track. The words around it say all of this (EarGauge.tsx), so
// the drawing is hidden from a screen reader.

import type { JSX } from 'solid-js'
import { createUniqueId, For, Show } from 'solid-js'
import type { RoundId } from '@/lib/ear/quiz-rounds'
import { TUNE } from '@/lib/ear/quiz-rounds'
import styles from './ear-quiz.module.css'
import type { EarReadings } from './quiz-ear'
import { NO_TUNE, readingOf, trackPlace } from './quiz-ear'

export interface EarTrackProps {
  round: RoundId
  ear: EarReadings
  band?: { low: number; high: number } | null
  theirs?: EarReadings | null
}

const WIDTH = 320
const HEIGHT = 36
const MIDDLE = HEIGHT / 2
const EDGE = 10
/** The gap's half height at the easy end and at the hard one. */
const OPEN = 13
const SHUT = 1.5

const along = (place: number): number => EDGE + place * (WIDTH - EDGE * 2)
const halfAt = (place: number): number => OPEN + (SHUT - OPEN) * place

const BEADS = Array.from({ length: TUNE.max }, (_, i) => i + 1)
const BEAD = 7.5
const beadX = (note: number): number => along((note - 1) / (TUNE.max - 1))
/** The string, from bead to bead: an empty one shows the ground through it. */
const STRING_D = BEADS.slice(1)
  .map((note) => `M${beadX(note - 1) + BEAD} ${MIDDLE}H${beadX(note) - BEAD}`)
  .join('')

/** Where a value's mark stands across the track, 0 to 1: for words set by
 *  it. */
export function markAt(round: RoundId, value: number): number {
  const x =
    round === 'tune'
      ? beadX(Math.max(1, value))
      : along(trackPlace(round, value))
  return x / WIDTH
}

export function EarTrack(props: EarTrackProps): JSX.Element {
  const light = `ear-track-${createUniqueId()}`
  const place = (value: number): number => trackPlace(props.round, value)
  const mine = (): number => place(readingOf(props.ear, props.round))
  const theirs = (): number | null =>
    props.theirs === undefined || props.theirs === null
      ? null
      : readingOf(props.theirs, props.round)

  /** What is lit between the closing lines: the band, from its easy end to
   *  its hard one, or all this ear hears. */
  const litD = (): string => {
    const band = props.band ?? null
    const [from, to] =
      band === null ? [0, mine()] : [place(band.high), place(band.low)]
    return `M${along(from)} ${MIDDLE - halfAt(from)}L${along(to)} ${MIDDLE - halfAt(to)}V${MIDDLE + halfAt(to)}L${along(from)} ${MIDDLE + halfAt(from)}Z`
  }

  return (
    <svg
      class={styles.track}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      aria-hidden="true"
      data-track={props.round}
    >
      <defs>
        <linearGradient id={light}>
          <stop offset="0" class={styles.lightA} />
          <stop offset="1" class={styles.lightB} />
        </linearGradient>
      </defs>
      <Show
        when={props.round === 'tune'}
        fallback={
          <>
            <path
              d={litD()}
              fill={`url(#${light})`}
              opacity="0.5"
              data-band={props.band ? '' : undefined}
            />
            <path
              class={styles.closing}
              d={`M${along(0)} ${MIDDLE - OPEN}L${along(1)} ${MIDDLE - SHUT}M${along(0)} ${MIDDLE + OPEN}L${along(1)} ${MIDDLE + SHUT}`}
            />
            <Show when={theirs()}>
              {(value) => (
                <circle
                  class={styles.ring}
                  cx={along(place(value()))}
                  cy={MIDDLE}
                  r="7"
                  data-them
                />
              )}
            </Show>
            <line
              class={styles.markHalo}
              x1={along(mine())}
              x2={along(mine())}
              y1={MIDDLE - 14}
              y2={MIDDLE + 14}
            />
            <line
              class={styles.mark}
              x1={along(mine())}
              x2={along(mine())}
              y1={MIDDLE - 14}
              y2={MIDDLE + 14}
              data-mark
            />
          </>
        }
      >
        <path class={styles.string} d={STRING_D} />
        <For each={BEADS}>
          {(note) => {
            const held = (): boolean =>
              props.ear.notes > NO_TUNE && note <= props.ear.notes
            return (
              <circle
                class={styles.bead}
                data-held={held() ? '' : undefined}
                style={{ fill: held() ? `url(#${light})` : 'transparent' }}
                cx={beadX(note)}
                cy={MIDDLE}
                r={BEAD}
              />
            )
          }}
        </For>
        <Show when={(theirs() ?? 0) > NO_TUNE && theirs()}>
          {(notes) => (
            <circle
              class={styles.ring}
              data-around
              cx={beadX(notes())}
              cy={MIDDLE}
              r="12.5"
              data-them
            />
          )}
        </Show>
      </Show>
    </svg>
  )
}
