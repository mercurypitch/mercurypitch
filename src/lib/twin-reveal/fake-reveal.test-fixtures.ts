// ============================================================
// A reveal's engine for tests of the screens around it
// ============================================================
//
//   vi.mock('@/lib/twin-reveal/twin-reveal', async () =>
//     import('@/lib/twin-reveal/fake-reveal.test-fixtures'))
//
// It prints and draws nothing (jsdom has no canvas). The test says when the
// card lands, and with `fakeWorld.late` when there is one at all. Like the
// real one, a card that was ready before comes to its end inside `mount`.

import { vi } from 'vitest'
import type { RevealKind, RevealStage, TwinReveal, TwinRevealOptions, } from './twin-reveal'

export interface FakeReveal extends TwinReveal {
  readonly options: TwinRevealOptions
  /** Set once it is on a stage. */
  stage: RevealStage | null
  disposed: boolean
  /** The card lands and comes to rest. */
  readonly land: () => void
}

/** Every engine made, newest last. Empty it between tests. */
export const reveals: FakeReveal[] = []

interface FakeWorld {
  /** What the next engines turn out to be. */
  kind: RevealKind
  /** What they wait for; null for a card printed ahead. */
  late: Promise<unknown> | null
}

export const fakeWorld: FakeWorld = { kind: 'live', late: null }

/** Empties the list, and the next engines are live and ready again. */
export function resetReveals(): void {
  reveals.length = 0
  Object.assign(fakeWorld, { kind: 'live', late: null })
}

export function createTwinReveal(options: TwinRevealOptions): FakeReveal {
  const { kind, late } = fakeWorld
  let ready = late === null
  let hurried = false
  const begin = (): void => {
    const { stage } = made
    if (!ready || stage === null || made.disposed) return
    const plays = kind === 'live' && !options.still
    stage.onCanPlay(plays)
    if (stage.seen === true || hurried || !plays) stage.onDone(true)
  }
  const made: FakeReveal = {
    options,
    stage: null,
    disposed: false,
    ready:
      late === null
        ? Promise.resolve(kind)
        : late.then(() => {
            ready = true
            begin()
            return kind
          }),
    mount: (stage) => {
      made.stage = stage
      stage.onLayout({
        width: 390,
        height: 844,
        wide: false,
        middle: { x: 195, y: 422, height: 539 },
        rest: { x: 195, y: 380, height: 560 },
        end: {
          left: '20px',
          right: '20px',
          top: 'auto',
          bottom: '18px',
          width: 'auto',
          'margin-top': '0',
        },
      })
      begin()
    },
    land: () => {
      made.stage?.onLand?.()
      made.stage?.onDone(true)
    },
    play: vi.fn(() => made.stage?.onDone(false)),
    skip: vi.fn(() => {
      if (ready) made.land()
      else hurried = true
    }),
    seek: vi.fn(),
    setStill: vi.fn(),
    relayout: vi.fn(),
    dispose: vi.fn(() => {
      made.disposed = true
    }),
  }
  reveals.push(made)
  return made
}

/** jsdom has no canvas: says it has one, and hands out no context. */
export function pretendCanvas(): void {
  vi.stubGlobal('CanvasRenderingContext2D', vi.fn())
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
}
