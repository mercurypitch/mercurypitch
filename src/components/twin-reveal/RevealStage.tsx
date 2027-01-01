// ============================================================
// Reveal stage — the night sky the voice twin's card turns in
// ============================================================
//
// The screen of mockup B: stars, a pool of light, the card, and at its end
// the words and the buttons. Full size over whatever it is mounted in. It
// owns no product words and no data: TwinReveal.tsx fills it for a real
// match, and a bench can fill it with anything.
//
// The words beside the card show on a wide stage only; on a phone the card
// says them itself, and they stay in the page for a screen reader. The stage
// has the focus while the card turns, so that a key brings it to its end, and
// the heading takes it at rest: it is read out then, and Tab goes on to the
// buttons.

import type { JSX } from 'solid-js'
import { createSignal, onCleanup, onMount, Show } from 'solid-js'
import type { StageInsets, StageLayout } from '@/lib/twin-reveal/reveal-frame'
import { NO_INSETS, paintSky } from '@/lib/twin-reveal/reveal-frame'
import type { TwinReveal } from '@/lib/twin-reveal/twin-reveal'
import styles from './RevealStage.module.css'

export interface RevealStageProps {
  /** Mounted here, and let go of with the stage. */
  reveal: TwinReveal
  /** What a screen reader calls the stage while the card turns. */
  label: string
  heading: JSX.Element
  /** Under the heading. */
  line: string
  /** What the page keeps of the stage for itself. */
  insets?: StageInsets
  /** Seen before: it opens on its end. */
  seen?: boolean
  /** True as the card comes to rest, false as it is played again. */
  onRest?: (resting: boolean) => void
  /** The buttons. `playAgain` is there only where there is something to play. */
  children: (ways: { playAgain: (() => void) | undefined }) => JSX.Element
}

const REDUCED = '(prefers-reduced-motion: reduce)'

export function RevealStage(props: RevealStageProps): JSX.Element {
  const [done, setDone] = createSignal(false)
  const [playable, setPlayable] = createSignal(false)
  const [layout, setLayout] = createSignal<StageLayout | null>(null)
  let stage!: HTMLDivElement
  let heading!: HTMLHeadingElement
  let sky!: HTMLCanvasElement
  let host!: HTMLDivElement
  let pool!: HTMLDivElement
  let ring!: HTMLDivElement
  let end!: HTMLDivElement

  onMount(() => {
    // One handle for the stage's life, whatever the prop does later.
    const reveal = props.reveal
    stage.focus({ preventScroll: true })
    reveal.mount({
      seen: props.seen,
      host,
      pool,
      ring,
      needs: () => {
        const { top, bottom } = props.insets ?? NO_INSETS
        const edge = parseFloat(window.getComputedStyle(stage).paddingBottom)
        return {
          top,
          bottom: Math.max(bottom, Number.isFinite(edge) ? edge : 0),
          foot: end.offsetHeight,
        }
      },
      onLayout: (next) => {
        const last = layout()
        if (last?.width !== next.width || last.height !== next.height) {
          paintSky(sky, next.width, next.height)
        }
        setLayout(next)
      },
      onDone: (now) => {
        setPlayable(reveal.canPlay())
        setDone(now)
        props.onRest?.(now)
        // Only the stage's own focus moves on, and the button's that is
        // hidden as the card is played again.
        if (!stage.contains(document.activeElement)) return
        ;(now ? heading : stage).focus({ preventScroll: true })
      },
    })
    const grown =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(() => reveal.relayout())
        : null
    grown?.observe(end)

    const onKey = (e: KeyboardEvent): void => {
      if (done() || e.defaultPrevented) return
      if (e.key !== ' ' && e.key !== 'Enter' && e.key !== 'Escape') return
      e.preventDefault()
      reveal.skip()
    }
    // On the stage itself: an overlay keeps its keys from the page behind it.
    stage.addEventListener('keydown', onKey)

    const motion =
      typeof window.matchMedia === 'function'
        ? window.matchMedia(REDUCED)
        : null
    const onMotion = (): void => reveal.setStill(motion?.matches === true)
    motion?.addEventListener('change', onMotion)

    onCleanup(() => {
      grown?.disconnect()
      stage.removeEventListener('keydown', onKey)
      motion?.removeEventListener('change', onMotion)
      reveal.dispose()
      // The sky's canvas too: iOS counts every one of them.
      sky.width = 0
      sky.height = 0
    })
  })

  return (
    <div
      ref={stage}
      class={styles.stage}
      role="group"
      aria-label={props.label}
      tabindex="-1"
      data-wide={layout()?.wide === true ? 'on' : 'off'}
      data-done={done() ? 'on' : 'off'}
      data-testid="twin-reveal"
    >
      <canvas ref={sky} class={styles.sky} aria-hidden="true" />
      <div ref={pool} class={styles.pool} />
      <div ref={ring} class={styles.ring} />
      <div
        ref={host}
        class={styles.host}
        aria-hidden="true"
        data-testid="twin-reveal-card"
      />
      <div ref={end} class={styles.end} style={layout()?.end}>
        <h1 ref={heading} class={styles.heading} tabindex="-1">
          {props.heading}
        </h1>
        <p class={styles.line}>{props.line}</p>
        <div class={styles.acts}>
          <Show when={layout() !== null}>
            {props.children({
              get playAgain() {
                return playable() ? () => props.reveal.play() : undefined
              },
            })}
          </Show>
        </div>
      </div>
    </div>
  )
}
