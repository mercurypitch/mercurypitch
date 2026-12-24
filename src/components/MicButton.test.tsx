// ============================================================
// MicButton — off, opening or listening, and the tour hook a bar hands it
// ============================================================
//
// The mic toggle is shared by every control bar, so a tour that points at
// one bar's mic needs a hook only that bar sets: the Sing tab's Merc tour
// starts at `sing.mic` on a wide screen (R18). A bar that names no hook gets
// none, so the other bars' mics are never mistaken for it.
//
// How a listening mic is drawn has its own tests (mic/MicFace.test.tsx).
// Here the engine's own samples go in, on frames flushed by hand.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const engine = vi.hoisted(() => ({ samples: new Float32Array(64), reads: 0 }))

vi.mock('@/contexts/EngineContext', () => ({
  useEngines: () => ({
    audioEngine: {
      getTimeData: () => {
        engine.reads += 1
        return engine.samples
      },
    },
  }),
}))

import { MicButton } from './MicButton'

let queued: FrameRequestCallback[] = []
let clock = 0

/** `count` screen frames. */
function frames(count: number): void {
  for (let i = 0; i < count; i++) {
    clock += 16
    const due = queued
    queued = []
    for (const callback of due) callback(clock)
  }
}

/** The mic hears this from the next frame on: an RMS level, 0..1. */
const hears = (rms: number): void => void engine.samples.fill(rms)

/** How much light the mic draws over itself now: its circles and its glow. */
const light = (): number =>
  [...screen.getByRole('button').querySelectorAll<HTMLElement>('span')].reduce(
    (sum, part) => sum + Number(part.style.opacity),
    0,
  )

beforeEach(() => {
  queued = []
  clock = 1000
  engine.reads = 0
  hears(0)
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    queued.push(callback)
    return queued.length
  })
  vi.stubGlobal('cancelAnimationFrame', () => undefined)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('MicButton', () => {
  it('is completely still while it is off, and does not read the engine', () => {
    render(() => <MicButton active={false} onClick={() => undefined} />)

    frames(20)

    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
    expect(light()).toBe(0)
    expect(engine.reads).toBe(0)
    expect(queued).toHaveLength(0)
  })

  it('shows it is listening before anyone sings, and lights up with a voice', () => {
    render(() => <MicButton active onClick={() => undefined} />)
    frames(100)
    const silent = light()

    hears(0.32)
    frames(12)

    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    expect(silent).toBeGreaterThan(0)
    expect(light()).toBeGreaterThan(silent * 1.4)
  })

  it('is dimmed and still while it opens, and still says it is off', () => {
    render(() => <MicButton active={false} opening onClick={() => undefined} />)

    frames(20)

    const button = screen.getByRole('button', { name: 'Enable microphone' })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(button.querySelector('[data-state="wait"]')).not.toBeNull()
    expect(light()).toBe(0)
    expect(engine.reads).toBe(0)
  })

  it('goes back to still when it is turned off, and when it cannot be used', () => {
    const [active, setActive] = createSignal(true)
    const [disabled, setDisabled] = createSignal(false)
    render(() => (
      <MicButton
        active={active()}
        disabled={disabled()}
        onClick={() => undefined}
      />
    ))
    frames(60)
    const seen = [light() > 0]

    setActive(false)
    frames(60)
    seen.push(light() > 0)
    setActive(true)
    frames(60)
    seen.push(light() > 0)
    setDisabled(true)
    frames(60)
    seen.push(light() > 0)

    expect(seen).toEqual([true, false, true, false])
    expect(queued).toHaveLength(0)
  })

  it('carries the tour hook its bar names', () => {
    render(() => (
      <MicButton active={false} onClick={() => undefined} tour="sing.mic" />
    ))

    expect(
      screen.getByRole('button', { name: 'Enable microphone' }),
    ).toHaveAttribute('data-tour', 'sing.mic')
  })

  it('carries none when its bar names none', () => {
    render(() => <MicButton active={false} onClick={() => undefined} />)

    expect(
      screen.getByRole('button', { name: 'Enable microphone' }),
    ).not.toHaveAttribute('data-tour')
  })
})
