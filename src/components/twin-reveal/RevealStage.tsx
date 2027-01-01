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
import { createEffect, createSignal, on, onCleanup, onMount, Show, } from 'solid-js'
import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import type { StageInsets, StageLayout } from '@/lib/twin-reveal/reveal-frame'
import { NO_INSETS, paintSky } from '@/lib/twin-reveal/reveal-frame'
import type { TwinReveal } from '@/lib/twin-reveal/twin-reveal'
import { endsTheTurn } from './reveal-keys'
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
  /** The turning card stands still on the twin. */
  onLand?: () => void
  /** True as the card comes to rest, false as it is played again. */
  onRest?: (resting: boolean) => void
  /** The buttons. `playAgain` is there only where there is something to play. */
  children: (ways: { playAgain: (() => void) | undefined }) => JSX.Element
}

const REDUCED = '(prefers-reduced-motion: reduce)'

const pixels = (length: string): number => {
  const n = parseFloat(length)
  return Number.isFinite(n) ? n : 0
}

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

  // Only the stage's own focus moves on, and the button's that is hidden as
  // the card is played again. In an effect: the page has the words in view
  // by then, and a browser gives the focus to nothing hidden.
  createEffect(
    on(
      done,
      (now) => {
        if (!stage.contains(document.activeElement)) return
        ;(now ? heading : stage).focus({ preventScroll: true })
      },
      { defer: true },
    ),
  )

  onMount(() => {
    // One handle for the stage's life, whatever the prop does later.
    const reveal = props.reveal
    stage.focus({ preventScroll: true })
    // It may have been switched off since the card was printed.
    reveal.setStill(prefersReducedMotion())
    reveal.mount({
      seen: props.seen,
      host,
      pool,
      ring,
      needs: () => {
        const { top, bottom } = props.insets ?? NO_INSETS
        const edges = window.getComputedStyle(stage)
        return {
          top,
          bottom: Math.max(bottom, pixels(edges.paddingBottom)),
          left: pixels(edges.paddingLeft),
          right: pixels(edges.paddingRight),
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
      onLand: () => props.onLand?.(),
      onDone: (now) => {
        setDone(now)
        props.onRest?.(now)
      },
      onCanPlay: setPlayable,
    })
    // The stage for its foot, which the cookie banner takes and gives back.
    const grown =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(() => reveal.relayout())
        : null
    grown?.observe(end)
    grown?.observe(stage)

    const onKey = (e: KeyboardEvent): void => {
      if (done() || !endsTheTurn(e)) return
      e.preventDefault()
      reveal.skip()
    }
    // On the stage itself: an overlay keeps its keys from the page behind it.
    stage.addEventListener('keydown', onKey)
    // What a button does may begin with a copy of this screen (the app fades
    // one out), and a WebGL canvas can be copied only in the task it was
    // drawn in.
    const onPress = (): void => reveal.relayout()
    stage.addEventListener('click', onPress, true)

    const motion =
      typeof window.matchMedia === 'function'
        ? window.matchMedia(REDUCED)
        : null
    const onMotion = (): void => reveal.setStill(motion?.matches === true)
    motion?.addEventListener('change', onMotion)

    onCleanup(() => {
      grown?.disconnect()
      stage.removeEventListener('keydown', onKey)
      stage.removeEventListener('click', onPress, true)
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
      data-low={layout()?.low}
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
