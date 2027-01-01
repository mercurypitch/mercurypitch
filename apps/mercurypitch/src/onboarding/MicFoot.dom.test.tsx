// ============================================================
// MicFoot: the mic answers a voice under reduced motion too
// ============================================================
//
// The beats hand the foot "nothing moves" for a phone that asks for less
// motion. The foot gave that to the mic as well, which holds a mic still
// for good: its circles stood there the same for a voice and for none, at
// the one moment somebody sings to be heard.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RenderedShell } from '../shell/render-for-test'
import { renderShell } from '../shell/render-for-test'
import { MicFoot } from './MicFoot'
import { flushFrame, stubFrames } from './onboarding-capture.test-fixtures'

let view: RenderedShell | null = null
let clock = 0

/** `count` screen frames, 16 ms apart. */
function frames(count: number): void {
  for (let i = 0; i < count; i++) {
    clock += 16
    flushFrame()
  }
}

/** How bright each lit part of the mic is now: its glow and its circles. */
const light = (): number[] =>
  [
    ...(view?.container.querySelectorAll<HTMLElement>(
      '[data-testid="onboarding-mic"] span',
    ) ?? []),
  ]
    .map((part) => Number(part.style.opacity))
    .filter((opacity) => opacity > 0)

const sum = (parts: number[]): number => parts.reduce((a, b) => a + b, 0)

beforeEach(() => {
  clock = 1000
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
  stubFrames()
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduce'),
  }))
})

afterEach(() => {
  view?.unmount()
  view = null
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the mic at the foot of a beat, with reduced motion', () => {
  it('brightens as somebody sings and settles as they stop', () => {
    let level = 0
    view = renderShell(() => (
      <MicFoot
        state="sing"
        level={() => level}
        still
        label="Start the mic"
        onTap={() => undefined}
        mercHas={false}
        onMyTurn={() => undefined}
      />
    ))
    frames(20)
    const quiet = light()

    level = 0.9
    frames(30)
    const sung = light()
    level = 0
    frames(90)

    expect(quiet.length).toBeGreaterThan(0)
    expect(sum(sung)).toBeGreaterThan(sum(quiet) * 1.4)
    expect(light()).toEqual(quiet)
  })
})
