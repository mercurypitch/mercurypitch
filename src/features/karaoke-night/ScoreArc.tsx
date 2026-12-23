// ============================================================
// ScoreArc: a share in tune, drawn as part of a ring
// ============================================================
//
// The picture alone: whoever draws it says the number (FirstVerse.tsx after a
// verse, KaraokeHero.tsx for a singer who comes back).

import type { JSX } from 'solid-js'
import { createUniqueId } from 'solid-js'
import styles from './ScoreArc.module.css'

const RADIUS = 52
const LENGTH = 2 * Math.PI * RADIUS

export function ScoreArc(props: { percent: number }): JSX.Element {
  const id = createUniqueId()
  return (
    <svg class={styles.arc} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffd9a0" />
          <stop offset="1" stop-color="#ff9ad5" />
        </linearGradient>
      </defs>
      <circle class={styles.track} cx="60" cy="60" r={RADIUS} />
      <circle
        class={styles.share}
        cx="60"
        cy="60"
        r={RADIUS}
        stroke={`url(#${id})`}
        stroke-dasharray={`${LENGTH}`}
        stroke-dashoffset={LENGTH * (1 - props.percent / 100)}
        data-empty={props.percent === 0 ? '' : undefined}
      />
    </svg>
  )
}
