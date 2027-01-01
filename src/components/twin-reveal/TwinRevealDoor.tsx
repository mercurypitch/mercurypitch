// ============================================================
// Twin reveal door — where a surface puts the reveal
// ============================================================
//
// Shows the card the loader made ready, on the night sky it turns in, and the
// surface's own view of the result where the reveal cannot be shown: its code
// did not arrive, or this browser cannot draw it. The surface hears how far
// it is, so it can keep its own bar away while the card turns.

import type { JSX } from 'solid-js'
import { createSignal, ErrorBoundary, onCleanup, Show, splitProps, untrack, } from 'solid-js'
import type { ReadyReveal, RevealAhead } from './reveal-loader'
import { canDrawReveal } from './reveal-loader'
import type { TwinMatch } from './twin-card'
import type { TwinRevealProps } from './TwinReveal'

/** Not there, on its way to the end, or at rest with its buttons. */
export type RevealState = 'away' | 'turning' | 'resting'

export type RevealBox = Omit<JSX.HTMLAttributes<HTMLDivElement>, 'style'> & {
  readonly style?: JSX.CSSProperties
  readonly [mark: `data-${string}`]: string
}

/**
 * The night the card turns in (RevealStage.module.css), there from the first
 * frame, so nothing flashes while the card is on its way. In here and not in
 * a stylesheet: every page with this door would wait for it to paint.
 */
const NIGHT: JSX.CSSProperties = {
  position: 'absolute',
  top: '0',
  right: '0',
  bottom: '0',
  left: '0',
  overflow: 'hidden',
  background: 'linear-gradient(180deg, #0b1026 0, #141033 55%, #090714 100%)',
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
  let here = true

  const giveUp = (): void => {
    if (!here) return
    own.onState?.('away')
    setMade(null)
  }

  if (untrack(made) === undefined) {
    untrack(() => own.onState?.('turning'))
    void untrack(() => own.ahead.take(own.match)).then((ready) => {
      if (ready === null) giveUp()
      else if (!here) ready.prepared.reveal.dispose()
      else {
        setMade(ready)
        void ready.prepared.reveal.ready.then((kind) => {
          if (kind === 'none') giveUp()
        })
      }
    })
  }
  onCleanup(() => {
    here = false
    own.onState?.('away')
  })

  return (
    <Show when={made() !== null} fallback={own.fallback}>
      <ErrorBoundary
        fallback={() => {
          queueMicrotask(giveUp)
          return null
        }}
      >
        <div {...own.box} style={{ ...NIGHT, ...own.box?.style }}>
          <Show when={made()} keyed>
            {({ View, prepared }) => (
              <View
                {...rest}
                prepared={prepared}
                onRest={(resting) =>
                  own.onState?.(resting ? 'resting' : 'turning')
                }
              />
            )}
          </Show>
        </div>
      </ErrorBoundary>
    </Show>
  )
}
