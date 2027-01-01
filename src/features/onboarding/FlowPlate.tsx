// ============================================================
// First Light — the picture behind the current beat
// ============================================================
//
// Which picture a beat wears is plates.ts's to say; this draws it. Keyed, so
// a new picture mounts fresh and fades in over the ground rather than
// snapping in under the beat's own entrance.

import { Show } from 'solid-js'
import type { Beat } from './flow'
import styles from './onboarding.module.css'
import type { Plate } from './plates'

export interface FlowPlateProps {
  beat: Beat
  plate: Plate
  /** The plain sky steps back behind the beats that are mostly words. */
  recedes: boolean
  /** The first note has landed: the star is lit. */
  lit: boolean
  /** How strongly the voice glows where the star will be, 0 to 1. */
  glow: number
}

export function FlowPlate(props: FlowPlateProps) {
  const artClass = (art: Plate): string => {
    if (art !== 'plain') return styles.plateArt
    return props.recedes ? styles.plateRecede : ''
  }
  return (
    <>
      <Show when={props.beat === 'sky'}>
        <div data-plate="museum" aria-hidden="true" />
      </Show>
      <Show when={props.beat !== 'sky' && props.plate} keyed>
        {(art) => (
          <div
            class={`${styles.plate} ${artClass(art)}`}
            data-plate={art}
            aria-hidden="true"
          >
            {/* First light's star is painted apart from its picture, so
                the sky stays dark until the first note lands (owner
                decision V11). Before that, a glow where it will light
                follows the voice; the note lights the star itself. It
                stays lit behind the Fork, which shares the picture. */}
            <Show when={art === 'first-light'}>
              <span
                class={styles.plateStar}
                data-star
                data-lit={props.lit ? 'true' : 'false'}
                style={{
                  '--voice': String(Math.round(props.glow * 100) / 100),
                }}
              >
                <span class={styles.plateStarGlow} />
                <span class={styles.plateStarLight} />
              </span>
            </Show>
          </div>
        )}
      </Show>
    </>
  )
}
