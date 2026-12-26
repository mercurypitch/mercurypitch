// ============================================================
// Voice Mirror count-in: 4-3-2-1 on the take stage, never "sing"
// ============================================================
//
// The match note used to show "your turn — sing it" beside the count-in
// number, two seconds before recording started, and swap views when the
// take began. Every count-in before a take now sits on the live take
// stage itself, waits for the mic and first paint, counts 4, 3, 2, 1 for
// a full second each without ever saying "sing", and starts recording on
// that exact same stage.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import type * as MicManager from '@/lib/mic-manager'
import { saveCheckpoint } from '@/lib/mirror/checkpoint'
import { markHowItWorksSeen } from '@/lib/mirror/onboarding'
import { MirrorApp } from './MirrorApp'

const f0 = vi.hoisted(() => ({
  startTask: vi.fn(),
  takeFrames: vi.fn(() => []),
  peekFrames: () => [],
  latest: () => null,
  latestSmoothed: () => null,
  latestLevel: () => 0.05,
  maxLevel: () => 0.05,
  dispose: vi.fn(),
}))

const mic = vi.hoisted(() => ({
  acquire: vi.fn<() => Promise<{ getAudioTracks: () => [] }>>(async () => ({
    getAudioTracks: () => [],
  })),
}))

vi.mock('./funnel', () => ({ trackFunnel: vi.fn() }))
vi.mock('@/stores/promo-store', () => ({
  loadFeaturedPromo: async () => undefined,
  offeredPromo: () => null,
}))
vi.mock('./tone-player', () => ({
  playReferenceTone: vi.fn(async () => undefined),
}))
// The demo animation is canvas and matchMedia, neither of which is the point.
vi.mock('./TaskDemo', () => ({ TaskDemo: () => null }))
vi.mock('./LiveViz', () => ({ LiveViz: () => null, MicLevelBar: () => null }))
vi.mock('@/lib/pitch-f0-stream', () => ({ createF0Stream: () => f0 }))
vi.mock('@/lib/mic-manager', async (importOriginal) => ({
  ...(await importOriginal<typeof MicManager>()),
  listAudioInputs: async () => [],
  micManager: {
    acquire: () => mic.acquire(),
    release: vi.fn(),
    getStream: () => null,
    setPreferredDevice: vi.fn(async () => undefined),
  },
}))

const midiToFreq = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)

function glide(from: number, to: number) {
  return Array.from({ length: 25 }, (_, i) => ({
    t: i * 0.32,
    f0: midiToFreq(from + ((to - from) * i) / 24),
    conf: 0.95,
  }))
}

function panel(): HTMLElement {
  const el = document.querySelector<HTMLElement>('.mirror-panel')
  if (el === null) throw new Error('no mirror panel on screen')
  return el
}

function stage(): HTMLElement {
  const el = document.querySelector<HTMLElement>('.mirror-stage')
  if (el === null) throw new Error('no task stage on screen')
  return el
}

const takeStage = (): HTMLElement | null =>
  document.querySelector('[data-take-stage]')

const countNum = (): HTMLElement | null =>
  document.querySelector('.mirror-countdown')

/** Controlled browser vsync frames: nothing paints until tickFrame runs. */
function stubVsync(): { tickFrame: (now?: number) => void } {
  let queued = new Map<number, FrameRequestCallback>()
  let nextId = 1
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    const id = nextId++
    queued.set(id, cb)
    return id
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    queued.delete(id)
  })
  return {
    tickFrame: (now = performance.now()) => {
      const due = [...queued.values()]
      queued = new Map()
      for (const cb of due) cb(now)
    },
  }
}

function seedTwinCheckpoint(): void {
  saveCheckpoint(localStorage, {
    glides: [glide(48, 74), glide(74, 48)],
    hold: glide(60, 60),
    targets: [60, 62, 64, 65, 67],
    range: {
      lowMidi: 48,
      highMidi: 74,
      lowNote: 'C3',
      highNote: 'D5',
      semitones: 26,
      qualifyingMidis: Array.from({ length: 27 }, (_, i) => 48 + i),
      voiceHint: 'Tenor',
    },
  })
  window.history.replaceState(null, '', '/mirror#twin')
}

beforeAll(() => {
  Object.defineProperty(HTMLImageElement.prototype, 'decode', {
    configurable: true,
    value: () => Promise.resolve(),
  })
})

beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'performance',
    ],
  })
  localStorage.clear()
  mic.acquire.mockReset()
  mic.acquire.mockImplementation(async () => ({ getAudioTracks: () => [] }))
  f0.startTask.mockClear()
  seedTwinCheckpoint()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('the count-in before a take', () => {
  it('counts 4, 3, 2, 1 on the take stage without saying sing, then records on the same view', async () => {
    const { tickFrame } = stubVsync()
    render(() => <MirrorApp entryIntent="voice-mirror" />)
    await vi.advanceTimersByTimeAsync(0)

    // The resumed run: mic, a passing level check, then the match intro.
    fireEvent.click(
      screen.getByRole('button', { name: 'Add my accuracy score' }),
    )
    await vi.advanceTimersByTimeAsync(1000)
    fireEvent.click(screen.getByRole('button', { name: "I'm ready" }))
    await vi.advanceTimersByTimeAsync(0)
    // The level check opened a short task of its own; count takes from here.
    f0.startTask.mockClear()

    // Lead before the first note plays.
    expect(stage()).toHaveTextContent('Ready…')
    expect(stage()).toHaveTextContent('Here comes the first note.')
    expect(panel().textContent).not.toMatch(/\bsing\b|your turn/i)

    // The tone has played; the take stage mounts once and counts 4, 3, 2, 1.
    await vi.advanceTimersByTimeAsync(2000)
    const stageDuringCount = takeStage()
    expect(stageDuringCount).not.toBeNull()
    expect(stage()).toHaveTextContent('Ready…')
    expect(stage()).toHaveTextContent('Keep that note in your head.')
    expect(countNum()).toHaveTextContent('4')
    expect(panel().textContent).not.toMatch(/\bsing\b|your turn/i)
    expect(f0.startTask).not.toHaveBeenCalled()

    // Paint beat 4 (two animation frames).
    tickFrame()
    tickFrame()
    await Promise.resolve()

    await vi.advanceTimersByTimeAsync(999)
    expect(countNum()).toHaveTextContent('4')
    await vi.advanceTimersByTimeAsync(1)
    expect(countNum()).toHaveTextContent('3')

    await vi.advanceTimersByTimeAsync(1000)
    expect(countNum()).toHaveTextContent('2')

    await vi.advanceTimersByTimeAsync(1000)
    expect(countNum()).toHaveTextContent('1')
    expect(f0.startTask).not.toHaveBeenCalled()

    // Recording starts at once on the exact same take-stage DOM element.
    await vi.advanceTimersByTimeAsync(1000)
    expect(f0.startTask).toHaveBeenCalledTimes(1)
    expect(takeStage()).toBe(stageDuringCount)
    expect(countNum()).toBeNull()
    expect(stage()).toHaveTextContent('Your turn. Sing it back.')
    expect(stage()).not.toHaveTextContent('Ready…')

    // Retry after an unheard take counts 4, 3, 2, 1 cleanly without saying sing.
    await vi.advanceTimersByTimeAsync(3100)
    expect(screen.getByText(/One more try/)).toBeInTheDocument()
    expect(stage()).not.toHaveTextContent('Your turn')
    await vi.advanceTimersByTimeAsync(1200)
    expect(countNum()).toHaveTextContent('4')
    expect(panel().textContent).not.toMatch(/\bsing\b|your turn/i)
  })

  it('gives 4 a full second after paint on a slow phone', async () => {
    const { tickFrame } = stubVsync()

    render(() => <MirrorApp entryIntent="voice-mirror" />)
    await vi.advanceTimersByTimeAsync(0)
    fireEvent.click(
      screen.getByRole('button', { name: 'Add my accuracy score' }),
    )
    await vi.advanceTimersByTimeAsync(1000)
    fireEvent.click(screen.getByRole('button', { name: "I'm ready" }))
    await vi.advanceTimersByTimeAsync(2000)

    expect(countNum()).toHaveTextContent('4')
    // 600 ms slow paint before the second vsync frame lands.
    await vi.advanceTimersByTimeAsync(500)
    tickFrame(500)
    await vi.advanceTimersByTimeAsync(100)
    expect(countNum()).toHaveTextContent('4')
    tickFrame(600)
    await Promise.resolve()

    // Still 4 after 999 ms; switches to 3 at 1000 ms.
    await vi.advanceTimersByTimeAsync(999)
    expect(countNum()).toHaveTextContent('4')
    await vi.advanceTimersByTimeAsync(1)
    expect(countNum()).toHaveTextContent('3')
  })

  it('counts 4, 3, 2, 1 on the same stage without saying sing in Free Sing', async () => {
    const { tickFrame } = stubVsync()
    localStorage.clear()
    window.history.replaceState(null, '', '/mirror')
    render(() => <MirrorApp entryIntent="free-sing" />)
    await vi.advanceTimersByTimeAsync(0)

    fireEvent.click(screen.getByRole('button', { name: /Just sing/ }))
    await vi.advanceTimersByTimeAsync(1000)
    f0.startTask.mockClear()

    const stageDuringCount = takeStage()
    expect(stageDuringCount).not.toBeNull()
    expect(countNum()).toHaveTextContent('4')
    expect(panel().textContent).not.toMatch(/\bsing\b|your turn/i)

    tickFrame()
    tickFrame()
    await Promise.resolve()
    await vi.advanceTimersByTimeAsync(4000)
    expect(f0.startTask).toHaveBeenCalledTimes(1)
    expect(takeStage()).toBe(stageDuringCount)
    expect(stage()).toHaveTextContent('Your turn. Sing anything.')
  })

  it('never counts while a slow mic opens, recovers from refusal on retry, and cancels on leave', async () => {
    const { tickFrame } = stubVsync()
    localStorage.clear()
    markHowItWorksSeen(localStorage)
    window.history.replaceState(null, '', '/mirror')

    // 1. Refused mic -> error + Try again, no count-in.
    mic.acquire.mockRejectedValueOnce({
      message: 'Microphone blocked',
    })
    render(() => <MirrorApp entryIntent="voice-mirror" />)
    await vi.advanceTimersByTimeAsync(0)

    fireEvent.click(screen.getByRole('button', { name: 'Find my voice twin' }))
    await vi.advanceTimersByTimeAsync(0)
    expect(screen.getByText('Microphone blocked')).toBeVisible()
    expect(countNum()).toBeNull()
    expect(f0.startTask).not.toHaveBeenCalled()

    // 2. Retry with a slow mic that takes 5 seconds to open.
    let allowMic = (_stream: { getAudioTracks: () => [] }): void => {}
    mic.acquire.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          allowMic = resolve
        }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    await vi.advanceTimersByTimeAsync(5000)
    expect(countNum()).toBeNull()
    expect(f0.startTask).not.toHaveBeenCalled()

    allowMic({ getAudioTracks: () => [] })
    await vi.advanceTimersByTimeAsync(1000)
    f0.startTask.mockClear()

    // 3. Glide up intro -> click I'm ready -> leave mid-count on beat 3.
    fireEvent.click(screen.getByRole('button', { name: "I'm ready" }))
    await vi.advanceTimersByTimeAsync(0)
    expect(countNum()).toHaveTextContent('4')
    tickFrame()
    tickFrame()
    await Promise.resolve()
    await vi.advanceTimersByTimeAsync(1200)
    expect(countNum()).toHaveTextContent('3')

    cleanup()
    await vi.advanceTimersByTimeAsync(10_000)
    expect(f0.startTask).not.toHaveBeenCalled()
  })
})
