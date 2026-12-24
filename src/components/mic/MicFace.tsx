// ============================================================
// The mic as drawn: hollow and still when off, circles going out as it
// listens
// ============================================================
//
// The one drawing of a mic that listens to a singer: the big round button of
// the onboarding, the premium rooms, the Ear Lab and the Legend
// (room-kit/RoomControls.tsx), and the small one in an exercise's header and
// the control bars (components/MicButton.tsx). Whoever draws the button owns
// its name, its tap and its size (--mic-size); this owns the look. Karaoke
// has a mic of its own.
//
// Its four states are the rooms' (room-kit/mic-state.ts):
//
//   ready  off: a hollow disc with a thin rim in the app's colours. It is
//          completely still, so off is never mistaken for listening.
//   wait   open, not the singer's turn: hollow, its rim and mic dimmed in
//          the lit colour, still.
//   sing   listening: the disc lights, the mic fills, and circles go out
//          from it, voice or none. A voice sends more of them, brighter, and
//          lights the glow under the disc (mic-waves.ts has the numbers).
//   done   closed at a result: a faint outline, still.
//
// Only sing moves, and only by scale and opacity, written straight to each
// part from one frame loop: no signal and no layout. The loop runs on for a
// third of a second after the turn passes, while the circles fade, then
// takes everything it wrote off again. With reduced motion the circles stand
// still and light one by one with the voice, and nothing is written while
// it holds. A mic held still (the fixtures) is drawn once, and no loop runs.

import type { JSX } from 'solid-js'
import { createEffect, For, onCleanup, Show, untrack } from 'solid-js'
import { Mic, MicFilled } from '@/components/icons'
import type { MicState } from '@/components/room-kit/mic-state'
import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import type { Look, Wave } from './mic-waves'
import { createMicWaves, discScale, glowLook, REACH, REACH_SMALL, smoothLevel, stepGlow, stepLook, stepsLit, stillWaves, voiceLevel, waveBox, waveLook, } from './mic-waves'
import styles from './MicFace.module.css'

export interface MicFaceProps {
  state: MicState
  /**
   * How loud the singer is, 0..1 (levelFromRms of the newest samples). Read
   * once a frame while it listens; not reactive.
   */
  level: () => number
  /**
   * How much of what it listens for is in, 0..1, on the singer's turn: a
   * white ring round the disc fills with it. Left out, there is no ring.
   */
  progress?: number
  /** One nudge, after the demo's Try it. */
  pulse?: boolean
  /** Nothing moves (a room's `still`, its fixtures). */
  still?: boolean
  /** Beside other controls, in a header or a bar: the circles keep close. */
  small?: boolean
}

/** The circles and the glow fade in as it opens and out as it closes, ms. */
const FADE_MS = 350
/** A longer frame than this is a page that was away: it goes on from there. */
const LONGEST_FRAME_MS = 100

/** The ring that fills with a take: a track, and as much of it lit as is in. */
function FillRing(props: { progress: number }): JSX.Element {
  const filled = (): number => Math.min(1, Math.max(0, props.progress))
  return (
    <svg
      class={styles.fill}
      viewBox="0 0 100 100"
      data-filled={filled().toFixed(2)}
    >
      <circle class={styles.track} cx="50" cy="50" r="48" />
      <circle
        class={styles.filled}
        classList={{ [styles.empty]: filled() === 0 }}
        cx="50"
        cy="50"
        r="48"
        pathLength="1"
        style={{ 'stroke-dashoffset': (1 - filled()).toFixed(3) }}
      />
    </svg>
  )
}

export function MicFace(props: MicFaceProps): JSX.Element {
  // Where a mic stands does not change under it.
  const reach = untrack(() => props.small === true) ? REACH_SMALL : REACH
  const reduced = prefersReducedMotion()
  const air = createMicWaves()
  const circles: HTMLSpanElement[] = []
  let face: HTMLSpanElement | undefined
  let glow: HTMLSpanElement | undefined
  let disc: HTMLSpanElement | undefined

  /** The voice's level, eased. */
  let level = 0
  /** How far the look has faded in, 0..1. */
  let shown = 0
  /** How long it has been open, ms: the disc pops once as it opens. */
  let open = 0
  /** Reduced motion: how many circles the voice had lit when last drawn. */
  let lit = -1

  const put = (el: HTMLElement | undefined, look: Look): void => {
    if (el === undefined) return
    el.style.transform = `scale(${look.scale.toFixed(3)})`
    el.style.opacity = (look.opacity * shown).toFixed(3)
  }

  const draw = (waves: readonly Wave[]): void => {
    circles.forEach((el, i) => put(el, waveLook(waves[i], level, reach)))
    put(glow, glowLook(level))
    if (disc !== undefined) {
      disc.style.transform = `scale(${discScale(level, open / 1000).toFixed(4)})`
    }
  }

  const drawSteps = (): void => {
    if (stepsLit(level) === lit) return
    lit = stepsLit(level)
    circles.forEach((el, i) => put(el, stepLook(i, level, reach)))
    put(glow, stepGlow(level))
  }

  /** As the styles alone draw it: nothing written on any part. */
  const undraw = (): void => {
    lit = -1
    for (const el of [...circles, glow, disc]) {
      el?.style.removeProperty('transform')
      el?.style.removeProperty('opacity')
    }
  }

  let frame = 0
  let last = 0
  let listening = false

  const stop = (): void => {
    if (frame !== 0) cancelAnimationFrame(frame)
    frame = 0
    face?.removeAttribute('data-live')
    undraw()
  }

  const follow = (now: number): void => {
    // A frame is stamped as it starts, so the first can be from just before
    // the tap that opened the mic.
    const ms = Math.min(LONGEST_FRAME_MS, Math.max(0, now - last))
    last = now
    open += ms
    level = smoothLevel(level, listening ? voiceLevel(props.level()) : 0, ms)
    if (reduced) {
      drawSteps()
    } else {
      shown += (listening ? ms : -ms) / FADE_MS
      shown = Math.min(1, Math.max(0, shown))
      if (!listening && shown === 0) {
        stop()
        return
      }
      air.step(ms / 1000, level, listening)
      draw(air.waves)
    }
    frame = requestAnimationFrame(follow)
  }

  const start = (): void => {
    open = 0
    // Taken up again while the last take's circles still fade.
    if (frame !== 0) return
    air.clear()
    level = 0
    shown = reduced ? 1 : 0
    last = performance.now()
    face?.setAttribute('data-live', '')
    frame = requestAnimationFrame(follow)
  }

  createEffect(() => {
    const live = props.state === 'sing'
    if (props.still === true) {
      listening = false
      stop()
      if (!live) return
      level = voiceLevel(untrack(() => props.level()))
      shown = 1
      open = Number.POSITIVE_INFINITY
      if (reduced) drawSteps()
      else draw(stillWaves(level))
      return
    }
    if (live === listening) return
    listening = live
    if (live) start()
    else if (reduced) stop()
  })
  onCleanup(() => {
    if (frame !== 0) cancelAnimationFrame(frame)
    frame = 0
  })

  return (
    <span
      ref={face}
      class={styles.face}
      classList={{
        [styles.small]: props.small === true,
        [styles.nudge]: props.pulse === true,
        [styles.still]: props.still === true,
      }}
      style={{ '--wave-box': waveBox(reach).toFixed(4) }}
      data-state={props.state}
      aria-hidden="true"
    >
      <span ref={glow} class={styles.glow} />
      <For each={air.waves}>
        {(_, i) => (
          <span
            ref={(el) => {
              circles[i()] = el
            }}
            class={styles.wave}
          />
        )}
      </For>
      <Show when={props.state === 'sing' && props.progress !== undefined}>
        <FillRing progress={props.progress ?? 0} />
      </Show>
      <span ref={disc} class={styles.disc}>
        <Show when={props.state === 'sing'} fallback={<Mic />}>
          <MicFilled />
        </Show>
      </span>
    </span>
  )
}
