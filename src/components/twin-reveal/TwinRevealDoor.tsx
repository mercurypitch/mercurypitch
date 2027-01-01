// ============================================================
// Twin reveal door — where a surface puts the reveal
// ============================================================
//
// Shows the card the loader made ready, on the night sky it turns in, and the
// surface's own view of the result where the reveal cannot be shown: it did
// not come in time, or this browser cannot draw it. The surface hears how far
// it is, so it can keep its own bar away while the card turns.
//
// A tap counts from the first moment: one that comes before the card does has
// it open on its end. And a card that is late is announced by its light, so
// the night is never just a dark screen.

import type { JSX } from 'solid-js'
import { batch, createSignal, ErrorBoundary, onCleanup, onMount, Show, splitProps, untrack, } from 'solid-js'
import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import { endsTheTurn } from './reveal-keys'
import type { ReadyReveal, RevealAhead } from './reveal-loader'
import { canDrawReveal } from './reveal-loader'
import type { TwinMatch } from './twin-card'
import type { TwinRevealProps } from './TwinReveal'

/** Nobody looks at an empty sky for longer than this, whatever is late. */
const LONGEST_WAIT_MS = 6000

/** Not there, on its way to the end, or at rest with its buttons. */
export type RevealState = 'away' | 'turning' | 'resting'

export type RevealBox = Omit<JSX.HTMLAttributes<HTMLDivElement>, 'style'> & {
  readonly style?: JSX.CSSProperties
  readonly [mark: `data-${string}`]: string
}

const WHOLE: JSX.CSSProperties = {
  position: 'absolute',
  top: '0',
  right: '0',
  bottom: '0',
  left: '0',
}

/**
 * The night the card turns in (RevealStage.module.css), there from the first
 * frame, so nothing flashes while the card is on its way. In here and not in
 * a stylesheet: every page with this door would wait for it to paint.
 */
const NIGHT: JSX.CSSProperties = {
  ...WHOLE,
  overflow: 'hidden',
  outline: 'none',
  background: 'linear-gradient(180deg, #0b1026 0, #141033 55%, #090714 100%)',
}

/** The light the card will stand in. */
const LIGHT: JSX.CSSProperties = {
  ...WHOLE,
  'z-index': '1',
  opacity: '0',
  background:
    'radial-gradient(circle at 50% 46%, rgba(178, 150, 255, 0.34) 0, rgba(130, 100, 255, 0.16) 24%, rgba(20, 16, 51, 0) 52%)',
  'pointer-events': 'none',
}

/** Comes up after a moment, as a card in time is there by then, and goes on
 *  breathing; where less motion is asked for, it only comes up. */
function breathe(light: HTMLElement): void {
  if (typeof light.animate !== 'function') return
  const still = prefersReducedMotion()
  light.animate([{ opacity: 0 }, { opacity: 1 }], {
    delay: 600,
    duration: 1200,
    easing: 'ease-in-out',
    direction: still ? 'normal' : 'alternate',
    iterations: still ? 1 : Infinity,
    fill: 'forwards',
  })
}

export interface TwinRevealDoorProps extends Omit<
  TwinRevealProps,
  'prepared' | 'onRest'
> {
  ahead: RevealAhead
  match: TwinMatch
  /** In its place where it cannot be shown. */
  fallback: JSX.Element
  /** What the surface adds to the reveal's box: a class, a mark, a role. */
  box?: RevealBox
  onState?: (state: RevealState) => void
}

export function TwinRevealDoor(props: TwinRevealDoorProps): JSX.Element {
  const [own, rest] = splitProps(props, [
    'ahead',
    'match',
    'fallback',
    'box',
    'onState',
  ])
  /** Undefined while it is on its way, null where it will not come. */
  const [made, setMade] = createSignal<ReadyReveal | null | undefined>(
    canDrawReveal() ? undefined : null,
  )
  const [late, setLate] = createSignal(true)
  let box: HTMLDivElement | undefined
  let here = true
  let early = false
  /** What the stage says. Told on once there is a card on it: a surface does
   *  something for a card at rest, and one that cannot be had rests too. */
  let resting = false
  const tell = (): void => own.onState?.(resting ? 'resting' : 'turning')
  const waiting = (): boolean => here && untrack(made) === undefined

  const giveUp = (): void => {
    if (!here || untrack(made) === null) return
    // A view that broke after its card had come to rest has none any more.
    resting = false
    // At once: a surface that looks for its own view then finds it.
    batch(() => {
      setMade(null)
      own.onState?.('away')
    })
  }

  if (waiting()) {
    untrack(() => own.onState?.('turning'))
    const limit = setTimeout(giveUp, LONGEST_WAIT_MS)
    const settle = (shown: boolean): void => {
      clearTimeout(limit)
      setLate(false)
      if (!shown) giveUp()
      else if (here && resting) tell()
    }
    onCleanup(() => clearTimeout(limit))
    void untrack(() => own.ahead.take(own.match)).then((ready) => {
      if (ready === null) settle(false)
      else if (!waiting()) ready.prepared.reveal.dispose()
      else {
        setMade(ready)
        void ready.prepared.reveal.ready.then((kind) => settle(kind !== 'none'))
      }
    })
    // The keys are for the card from now on, not for the page behind it.
    onMount(() => box?.focus({ preventScroll: true }))
  }
  onCleanup(() => {
    here = false
    own.onState?.('away')
  })

  return (
    <Show when={made() !== null} fallback={own.fallback}>
      <ErrorBoundary
        fallback={() => {
          // Broken before it was on its stage, which would let go of it.
          untrack(made)?.prepared.reveal.dispose()
          queueMicrotask(giveUp)
          return null
        }}
      >
        <div
          tabIndex={-1}
          {...own.box}
          ref={(el) => {
            box = el
            const given = own.box?.ref
            if (typeof given === 'function') given(el)
          }}
          style={{ ...NIGHT, ...own.box?.style }}
          on:pointerdown={() => (early ||= waiting())}
          on:keydown={(e) => {
            if (!waiting() || !endsTheTurn(e)) return
            e.preventDefault()
            early = true
          }}
        >
          <Show when={made()} keyed>
            {({ View, prepared }) => (
              <View
                {...rest}
                prepared={prepared}
                seen={early || rest.seen}
                onRest={(now) => {
                  resting = now
                  if (!late()) tell()
                }}
              />
            )}
          </Show>
          <Show when={late()}>
            <div
              ref={(el) => onMount(() => breathe(el))}
              style={LIGHT}
              aria-hidden="true"
              data-testid="twin-reveal-light"
            />
          </Show>
        </div>
      </ErrorBoundary>
    </Show>
  )
}
