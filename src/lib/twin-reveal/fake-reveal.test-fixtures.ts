// ============================================================
// A reveal's engine for tests of the screens around it
// ============================================================
//
//   vi.mock('@/lib/twin-reveal/twin-reveal', async () =>
//     import('@/lib/twin-reveal/fake-reveal.test-fixtures'))
//
// It prints and draws nothing (jsdom has no canvas). The test says when the
// card comes to rest.

import { vi } from 'vitest'
import type { RevealKind, RevealStage, TwinReveal, TwinRevealOptions, } from './twin-reveal'

export interface FakeReveal extends TwinReveal {
  readonly options: TwinRevealOptions
  /** Set once it is on a stage. */
  stage: RevealStage | null
  disposed: boolean
  /** The card comes to rest. */
  readonly land: () => void
}

/** Every engine made, newest last. Empty it between tests. */
export const reveals: FakeReveal[] = []

/** What the next engines turn out to be. */
export const fakeWorld: { kind: RevealKind } = { kind: 'live' }

export function createTwinReveal(options: TwinRevealOptions): FakeReveal {
  const { kind } = fakeWorld
  const made: FakeReveal = {
    options,
    stage: null,
    disposed: false,
    ready: Promise.resolve(kind),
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
      if (stage.seen === true || options.still || kind !== 'live') made.land()
    },
    land: () => made.stage?.onDone(true),
    play: vi.fn(() => made.stage?.onDone(false)),
    skip: vi.fn(() => made.land()),
    seek: vi.fn(),
    canPlay: () => kind === 'live' && !options.still,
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
  vi.stubGlobal('CanvasRenderingContext2D', class {})
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
}
