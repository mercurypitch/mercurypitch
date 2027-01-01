// ============================================================
// Scrubber — pointer-captured seek bar with scrub preview.
// ============================================================
//
// Extracted verbatim from KaraokeMobileStage's progress row. While the
// finger is down the fill follows the touch (preview) without seeking;
// release commits one seek; pointercancel aborts without seeking. The
// parent can mirror the preview (e.g. in a time readout) via onScrub.
//
// Skin via --scrubber-* props; the tap zone is padded well past the 4px
// track so it meets the touch-target rule.
//
// `loop` draws an A-B loop's marks over the track (the karaoke stage sets
// them from its More sheet), and `mark` one more place to look forward to
// (Karaoke Night's score after a verse). Drawn only: they take no taps, so a
// seek near A is still a seek.

import type { Component } from 'solid-js'
import { createSignal, onCleanup, Show } from 'solid-js'
import type { DragGestureOptions } from '@/components/shared/drag-gesture'
import { dragGesture } from '@/components/shared/drag-gesture'
import { SCRUBBER } from './scrubber.messages'
import styles from './Scrubber.module.css'

interface ScrubberProps {
  /** Elapsed seconds (drives the fill when not scrubbing). */
  value: number
  /** Total seconds; a non-positive duration disables interaction. */
  duration: number
  /** Asked as a press begins: false leaves the song where it is. */
  canStart?: (press: PointerEvent) => boolean
  /** Commit a seek (fires once, on release). */
  onSeek: (t: number) => void
  /** Preview while dragging: seconds, or null when the drag ends. */
  onScrub?: (t: number | null) => void
  /** An A-B loop to draw, in seconds; null for a point not set. */
  loop?: { start: number | null; end: number | null; on: boolean }
  /** One more place on the bar, in seconds. */
  mark?: number | null
  /** On a stage whose controls hide (stage-controls-hider.ts) the line stays
      and answers at once, and has a knob that goes with them. */
  stay?: boolean
  /** Those controls are away: the line thins, its knob and its marks go. */
  hidden?: boolean
  class?: string
}

export const Scrubber: Component<ScrubberProps> = (props) => {
  const [scrub, setScrub] = createSignal<number | null>(null)

  let trackRef: HTMLDivElement | undefined

  const pct = (): number => {
    if (props.duration <= 0) return 0
    const t = scrub() ?? props.value
    return Math.max(0, Math.min(100, (t / props.duration) * 100))
  }

  /** A loop point as a share of the bar, or null where none is drawn. */
  const at = (t: number | null | undefined): number | null =>
    t === null || t === undefined || props.duration <= 0
      ? null
      : Math.max(0, Math.min(100, (t / props.duration) * 100))
  const markA = () => at(props.loop?.start)
  const markB = () => at(props.loop?.end)

  const setPreview = (t: number | null): void => {
    setScrub(t)
    props.onScrub?.(t)
  }

  // Where the finger came down on a line that stays. The same touch can bring
  // the controls back, and on a phone on its side the line is shorter then. So
  // the place is read before they come, and from there the finger's way counts.
  let press: { x: number; time: number } | null = null

  const timeFromPointer = (e: PointerEvent): number => {
    const rect = trackRef!.getBoundingClientRect()
    if (press !== null) {
      const way = ((e.clientX - press.x) / rect.width) * props.duration
      return Math.max(0, Math.min(props.duration, press.time + way))
    }
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left))
    return (x / rect.width) * props.duration
  }

  const onPressAnywhere = (e: PointerEvent): void => {
    // A second finger changes nothing for the one on the line.
    if (e.isPrimary === false) return
    press = null
    if (props.stay !== true || !(e.target instanceof Node)) return
    if (trackRef?.contains(e.target) !== true) return
    press = { x: e.clientX, time: timeFromPointer(e) }
  }
  // On the window, which hears a touch before the stage does.
  window.addEventListener('pointerdown', onPressAnywhere, true)
  onCleanup(() =>
    window.removeEventListener('pointerdown', onPressAnywhere, true),
  )

  const scrubberDrag: DragGestureOptions = {
    canStart: (event) => props.canStart?.(event) !== false,
    onStart: (event) => setPreview(timeFromPointer(event)),
    onEnd: (_event, reason) => {
      const t = scrub()
      setPreview(null)
      if (reason === 'pointerup' && t !== null) props.onSeek(t)
    },
    slider: {
      getAriaLabel: () => SCRUBBER.position,
      getValue: () => scrub() ?? props.value,
      getMin: () => 0,
      getMax: () => Math.max(0, props.duration),
      getStep: () => 1,
      getValueFromPointer: timeFromPointer,
      isDisabled: () => props.duration <= 0,
      onChange: (value) => props.onSeek(value),
      onPointerValue: setPreview,
    },
  }

  return (
    <div
      ref={(element) => {
        trackRef = element
        dragGesture(element, () => scrubberDrag)
      }}
      class={`${styles.scrubber} ${props.class ?? ''}`}
      data-controls-stay={props.stay === true ? '' : undefined}
      data-controls-hidden={props.hidden === true ? 'true' : undefined}
    >
      <div class={styles.track}>
        <div class={styles.fill} style={{ width: `${pct()}%` }} />
      </div>
      <Show when={props.stay === true}>
        <span
          class={styles.knob}
          style={{ left: `${pct()}%` }}
          aria-hidden="true"
        />
      </Show>
      <Show when={markA() !== null || markB() !== null}>
        <div
          class={styles.loop}
          data-on={props.loop?.on === true ? 'true' : 'false'}
          aria-hidden="true"
        >
          <Show when={markA() !== null && markB() !== null}>
            <span
              class={styles.loopSpan}
              data-testid="scrubber-loop-span"
              data-on={props.loop?.on === true ? 'true' : 'false'}
              style={{
                left: `${markA()}%`,
                width: `${Math.max(0, markB()! - markA()!)}%`,
              }}
            />
          </Show>
          <Show when={markA() !== null}>
            <span
              class={styles.loopMark}
              data-testid="scrubber-loop-a"
              style={{ left: `${markA()}%` }}
            />
          </Show>
          <Show when={markB() !== null}>
            <span
              class={styles.loopMark}
              data-testid="scrubber-loop-b"
              style={{ left: `${markB()}%` }}
            />
          </Show>
        </div>
      </Show>
      <Show when={at(props.mark) !== null}>
        <span
          class={styles.mark}
          data-testid="scrubber-mark"
          style={{ left: `${at(props.mark)}%` }}
          aria-hidden="true"
        />
      </Show>
    </div>
  )
}
