// ============================================================
// MuseumMerc — live 240Hz WebGL2 Merc standing on the marble terrace
// ============================================================
//
// Mounts the real MercuryPitch MercPresence (live WebGL2 physics shader with
// transparent background and automatic still fallback) grounded onto the flat
// white-marble terrace, with reactive pose choreography: drops in on arrival,
// hops/points as rooms are explored, listens when hovering "60s voice check",
// and celebrates as a room opens.

import type { JSX } from 'solid-js'
import { createEffect, createSignal, on, onCleanup } from 'solid-js'
import { MercPresence } from '@/components/room-kit/MercPresence'
import type { MercState } from '@/lib/merc/constants'
import { stillFor } from '@/lib/merc/stills'
import styles from './BeatMuseum.module.css'
import type { ResolvedAtmosphere } from './museum-data'

export interface MuseumMercProps {
  /** Desired pose driven by room selection / hover / enter actions. */
  targetState: () => MercState
  /** Bumped on every room selection to trigger a joyful hop + floor ripple. */
  pulseKey: () => number
  /** Active room accent color for the subtle floor reflection ring. */
  accent: () => string
  atmosphere: () => ResolvedAtmosphere
  /** Subtle horizontal lean toward the selected room (0..1). */
  gazeBias: () => number
}

export function MuseumMerc(props: MuseumMercProps): JSX.Element {
  const [pose, setPose] = createSignal<MercState>('drop')
  const [rippleKey, setRippleKey] = createSignal(0)
  let settleTimer: number | undefined

  const clearTimer = (): void => {
    if (settleTimer !== undefined) {
      window.clearTimeout(settleTimer)
      settleTimer = undefined
    }
  }

  // Entrance landing: Merc drops onto the marble floor, then settles to idle.
  settleTimer = window.setTimeout(() => {
    setPose('idle')
    settleTimer = undefined
  }, 950)

  // React to room selections with an upbeat hop/point choreography + floor ripple.
  createEffect(
    on(
      () => props.pulseKey(),
      (count) => {
        if (count === 0) return
        clearTimer()
        setRippleKey(count)
        const desired = props.targetState()
        setPose(desired)
        if (desired !== 'celebrate' && desired !== 'listen') {
          settleTimer = window.setTimeout(() => {
            setPose('idle')
            settleTimer = undefined
          }, 1650)
        }
      },
      { defer: true },
    ),
  )

  // Direct continuous state changes like hovering "60s voice check" -> 'listen'.
  createEffect(
    on(
      () => props.targetState(),
      (next) => {
        if (next === 'listen' || next === 'celebrate') {
          clearTimer()
          setPose(next)
        } else if (pose() === 'listen') {
          setPose('idle')
        }
      },
      { defer: true },
    ),
  )

  onCleanup(() => clearTimer())

  const tiltDeg = (): number => (props.gazeBias() - 0.35) * 4.5

  return (
    <div
      class={styles.mercAnchor}
      data-atmosphere={props.atmosphere()}
      style={{
        '--merc-accent': props.accent(),
        '--merc-tilt': `${tiltDeg().toFixed(2)}deg`,
      }}
      aria-hidden="true"
    >
      <div class={styles.mercShadow} />
      <div class={styles.mercGlow} />
      <div
        class={styles.mercRipple}
        data-ripple={rippleKey() % 2}
        classList={{ [styles.mercRippleActive]: rippleKey() > 0 }}
      />
      {/* Subtle upside-down reflection on the polished Carrara marble floor */}
      <img
        class={styles.mercReflection}
        src={stillFor(pose())}
        alt=""
        draggable={false}
      />
      <div class={styles.mercFigure}>
        <MercPresence
          state={pose}
          stillSrc={stillFor(pose())}
          size={172}
          class={styles.mercPresence}
          testId="museum-merc"
        />
      </div>
    </div>
  )
}
