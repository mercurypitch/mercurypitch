// ============================================================
// MercOrStill: Merc drawn live, or his still where he cannot be drawn
// ============================================================
//
// The first run and the alley's welcome draw Merc live (MercView). On a
// phone that fails the graphics check (gpu-gate.ts) that drew nothing: the
// spotlight empty in every beat, his lines over nothing, and the alley's
// "Start here: the Sing room." never said. The rooms stand his still in for
// him there (room-kit MercPresence.tsx); this is the same pattern for a
// Merc that MercPresence does not fit: one the layer moves from beat to
// beat in a box its CSS sizes, who sings with a voice, and whose welcome is
// timed from his first frame.
//
// The still comes in only once his stage says he cannot be drawn (its
// onFailure: no WebGL2, one drawn on the CPU, a shader the driver refused,
// a context that never came back). Until then the box is MercView's alone,
// so a phone that draws him sees what it always saw: no still under his
// drop, and none while his shader compiles. The still follows his pose
// (listening, cheering, or pointing the way) and stands where he would, its
// feet on his floor (MERC_FEET), under the light a host draws there.
//
// Its pictures are the Legend room's copies of Merc's stills: the coach's
// own live in the web's public/, which the native bundle does not carry,
// and the Ear Lab's may not be imported from outside its folder. They fold
// out of a build without the onboarding with the Legend's (vite.config.ts,
// PREMIUM_IMAGES), on the same switch as the onboarding.
//
// The box keeps the test id and `data-merc-state` MercView had; the live
// Merc inside it takes `${testId}-live` and the still `${testId}-still`.
// `data-presence` says which shows: "live", or "still" once he cannot be
// drawn. Decoration, as MercView is: hidden from a screen reader.

import type { JSX } from 'solid-js'
import { createSignal, Show } from 'solid-js'
import type { MercViewProps } from '@/components/room-kit/MercView'
import { MercView } from '@/components/room-kit/MercView'
import { legendStill } from '../shell/legend/legend-stills'
import styles from './MercOrStill.module.css'

export interface MercOrStillProps extends MercViewProps {
  /** Called once, when his still stands in for him. */
  onStill?: () => void
}

export function MercOrStill(props: MercOrStillProps): JSX.Element {
  const [drawable, setDrawable] = createSignal(true)
  const standIn = (reason: string): void => {
    if (!drawable()) return
    setDrawable(false)
    props.onFailure?.(reason)
    props.onStill?.()
  }

  return (
    <div
      class={
        props.class === undefined ? styles.box : `${styles.box} ${props.class}`
      }
      style={props.style}
      aria-hidden="true"
      data-testid={props.testId}
      data-merc-state={props.state()}
      data-presence={drawable() ? 'live' : 'still'}
    >
      <Show
        when={drawable()}
        fallback={
          <img
            class={styles.still}
            src={legendStill(props.state())}
            alt=""
            draggable={false}
            data-testid={`${props.testId}-still`}
          />
        }
      >
        <MercView
          state={props.state}
          voice={props.voice}
          sparkles={props.sparkles}
          still={props.still}
          rings={props.rings}
          mouth={props.mouth}
          paused={props.paused}
          class={styles.live}
          testId={`${props.testId}-live`}
          onReady={() => props.onReady?.()}
          onFailure={standIn}
        />
      </Show>
    </div>
  )
}
