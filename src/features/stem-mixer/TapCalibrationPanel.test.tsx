// ============================================================
// Reaction calibration: the panel's sentences, drawn with their numbers
// ============================================================
//
// The intro, the too-few-taps line and the result lines are all built from
// counts and measurements. The clock is the audio context's, so the test
// owns one and moves it: a tap is then exactly as late as the test says.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TapCalibrationPanel } from './TapCalibrationPanel'

const clock = { now: 0 }

class FakeAudioContext {
  outputLatency = 0
  baseLatency = 0
  destination = {}
  get currentTime(): number {
    return clock.now
  }
  resume(): Promise<void> {
    return Promise.resolve()
  }
  close(): Promise<void> {
    return Promise.resolve()
  }
  createOscillator(): unknown {
    return {
      type: 'sine',
      frequency: { value: 0 },
      connect: (node: unknown) => node,
      start: () => undefined,
      stop: () => undefined,
    }
  }
  createGain(): unknown {
    return {
      gain: {
        setValueAtTime: () => undefined,
        linearRampToValueAtTime: () => undefined,
      },
      connect: () => undefined,
    }
  }
}

/** Start a run and tap once per click, each tap `late(i)` seconds behind. */
function runWithTaps(late: (click: number) => number, taps = 10): void {
  fireEvent.click(screen.getByRole('button', { name: 'Start' }))
  for (let i = 0; i < taps; i++) {
    // The first click lands 1.5 s in, then one a second.
    clock.now = 1.5 + i + late(i)
    fireEvent.click(screen.getByRole('button', { name: 'Tap with the click' }))
  }
  vi.advanceTimersByTime(12_000)
}

describe('TapCalibrationPanel', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    clock.now = 0
    vi.stubGlobal('AudioContext', FakeAudioContext)
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  const draw = (): HTMLElement =>
    render(() => (
      <TapCalibrationPanel
        currentOffsetMs={120}
        onApply={() => undefined}
        onClose={() => undefined}
      />
    )).container

  it('says how many clicks there are and what to tap with', () => {
    const panel = draw()
    expect(panel.textContent).toContain(
      'Tap once on each of 10 clicks: space, enter, or the button.',
    )
  })

  it('says how many taps landed and how many are needed', () => {
    const panel = draw()
    runWithTaps(() => 0.2, 2)
    expect(panel.textContent).toContain(
      'Only 2 taps landed near a click: 4 are needed. Try again.',
    )
  })

  it('gives the reaction time, the typical span and a steady verdict', () => {
    const panel = draw()
    runWithTaps(() => 0.2)
    expect(panel.textContent).toContain(
      '200 msyour reaction time (150-250 ms is typical)',
    )
    expect(panel.textContent).toContain('taps varied by 0 ms: consistent')
    expect(panel.textContent).toContain('replaces 120 ms')
  })

  it('says so when the taps were scattered', () => {
    const panel = draw()
    runWithTaps((i) => (i % 2 === 0 ? 0.05 : 0.4))
    expect(panel.textContent).toContain(
      'taps varied by 350 ms: scattered, so this median is shaky; worth another run',
    )
  })
})
