// ============================================================
// Voiceprint count-in: one screen, 4-3-2-1 on mic ready, never "sing"
// ============================================================
//
// Each take in BeatVoiceprint (glides, hold, and all five match notes)
// opens straight on the take screen with its live canvas mounted, counts
// 4, 3, 2, 1 for a full second each after the first paint, and starts
// recording on that exact same view with no intermediate "Your turn"
// screen. Covers slow phones, refused mics, slow mic opens, leaving in
// the middle, and trying again.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import type { OpenResult, ProbeResult, VoiceSession } from '@/lib/voice-session'

const harness = vi.hoisted(() => ({
  open: (): Promise<OpenResult> => Promise.resolve({ ok: true }),
  probe: (): Promise<ProbeResult> => Promise.resolve('ok'),
  nextTake: (): PitchFrame[] => [],
  realTime: false,
  recordCalls: 0,
  probeCalls: 0,
  closeCalls: 0,
  context: null as AudioContext | null,
  reset(): void {
    harness.open = () => Promise.resolve({ ok: true })
    harness.probe = () => Promise.resolve('ok')
    harness.nextTake = () => []
    harness.realTime = false
    harness.recordCalls = 0
    harness.probeCalls = 0
    harness.closeCalls = 0
    harness.context = null
  },
}))

vi.mock('@/lib/reference-tone', () => ({
  startReferenceTone: (_ctx: unknown, _midi: number, sec = 1) => {
    let doneResolve = (): void => {}
    const done = new Promise<void>((resolve) => {
      doneResolve = resolve
    })
    const id = setTimeout(doneResolve, sec * 1000)
    return {
      done,
      stop: () => {
        clearTimeout(id)
        doneResolve()
      },
    }
  },
}))

vi.mock('@/lib/demo-audio', () => ({
  playSirenSweep: () => ({ stop: () => {} }),
  playHoldTone: () => ({ stop: () => {} }),
}))

vi.mock('@/lib/voice-session', () => ({
  createVoiceSession: (): VoiceSession =>
    ({
      open: (): Promise<OpenResult> => harness.open(),
      probe: (): Promise<ProbeResult> => {
        harness.probeCalls += 1
        return harness.probe()
      },
      arm: (): void => {},
      record: (seconds: number): Promise<PitchFrame[]> => {
        harness.recordCalls += 1
        const frames = harness.nextTake()
        if (!harness.realTime) return Promise.resolve(frames)
        return new Promise((resolve) => {
          setTimeout(() => resolve(frames), seconds * 1000)
        })
      },
      latest: () => null,
      latestSmoothed: () => null,
      level: (): number => 0,
      context: () => harness.context,
      isOpen: (): boolean => true,
      devices: (): Promise<MediaDeviceInfo[]> => Promise.resolve([]),
      useDevice: (): Promise<ProbeResult> => Promise.resolve('ok'),
      close: (): void => {
        harness.closeCalls += 1
      },
    }) as unknown as VoiceSession,
}))

vi.mock('@/features/mirror/TaskDemo', () => ({ TaskDemo: () => null }))
vi.mock('@/features/mirror/LiveViz', () => ({ LiveViz: () => null }))

import { BeatVoiceprint } from './BeatVoiceprint'

const HOP = 0.016

function glide(fromHz: number, toHz: number, seconds = 8): PitchFrame[] {
  const n = Math.round(seconds / HOP)
  return Array.from({ length: n }, (_, i) => ({
    t: i * HOP,
    f0: fromHz * (toHz / fromHz) ** (i / (n - 1)),
    conf: 0.95,
    rms: 0.2,
  }))
}

function held(hz: number, seconds: number): PitchFrame[] {
  return Array.from({ length: Math.round(seconds / HOP) }, (_, i) => ({
    t: i * HOP,
    f0: hz,
    conf: 0.95,
    rms: 0.2,
  }))
}

function audibleSinger(): () => PitchFrame[] {
  const script = [glide(110, 440), glide(440, 110), held(220, 6)]
  return () => script.shift() ?? held(220, 3)
}

const countEl = (): HTMLElement | null =>
  screen.queryByTestId('voiceprint-count')

const takeStage = (): HTMLElement | null =>
  document.querySelector('[data-take-stage]')

const readyButton = (): HTMLElement | null =>
  screen.queryByRole('button', { name: "I'm ready" })

/** Advance past two fake-timer rAFs (16 ms each) so beat 4 has painted. */
async function flushPaint(): Promise<void> {
  await vi.advanceTimersByTimeAsync(32)
}

describe('BeatVoiceprint count-in', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    harness.reset()
    harness.nextTake = audibleSinger()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('shows 4, 3, 2, 1 for a full second each on the take screen, then records without changing views', async () => {
    harness.realTime = true
    render(() => <BeatVoiceprint onComplete={() => {}} onDenied={() => {}} />)
    await vi.advanceTimersByTimeAsync(0)

    fireEvent.click(readyButton() as HTMLElement)
    await Promise.resolve()

    // Immediately on the take screen: what to sing + live stage + "4", no recording yet.
    const stageDuringCount = takeStage()
    expect(stageDuringCount).not.toBeNull()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Glide up',
    )
    expect(countEl()).toHaveTextContent('4')
    expect(screen.getByText('Recording')).not.toBeVisible()
    expect(harness.recordCalls).toBe(0)
    expect(document.body.textContent).not.toMatch(/\bsing\b|your turn/i)

    await flushPaint()

    // Full second on 4.
    await vi.advanceTimersByTimeAsync(999)
    expect(countEl()).toHaveTextContent('4')
    await vi.advanceTimersByTimeAsync(1)
    expect(countEl()).toHaveTextContent('3')

    // Full second on 3.
    await vi.advanceTimersByTimeAsync(999)
    expect(countEl()).toHaveTextContent('3')
    await vi.advanceTimersByTimeAsync(1)
    expect(countEl()).toHaveTextContent('2')

    // Full second on 2.
    await vi.advanceTimersByTimeAsync(999)
    expect(countEl()).toHaveTextContent('2')
    await vi.advanceTimersByTimeAsync(1)
    expect(countEl()).toHaveTextContent('1')
    expect(harness.recordCalls).toBe(0)

    // Full second on 1, then recording starts at once on the exact same DOM node.
    await vi.advanceTimersByTimeAsync(999)
    expect(countEl()).toHaveTextContent('1')
    expect(harness.recordCalls).toBe(0)
    await vi.advanceTimersByTimeAsync(1)

    expect(countEl()).toBeNull()
    expect(screen.getByText('Recording')).toBeVisible()
    expect(screen.queryByText('Get ready')).toBeNull()
    expect(harness.recordCalls).toBe(1)
    expect(takeStage()).toBe(stageDuringCount)
  })

  it('removes the intermediate Your turn step before match notes and never says sing while counting', async () => {
    harness.realTime = true
    harness.context = { state: 'running' } as AudioContext
    const onComplete = vi.fn()
    render(() => <BeatVoiceprint onComplete={onComplete} onDenied={() => {}} />)

    const violations: string[] = []
    let sawMatchCount = false
    let matchStageDuringCount: HTMLElement | null = null
    let matchStageKept = false

    for (
      let tick = 0;
      tick < 1200 && onComplete.mock.calls.length === 0;
      tick++
    ) {
      const ready = readyButton()
      if (ready !== null) fireEvent.click(ready)

      const count = countEl()
      const text = document.body.textContent ?? ''
      if (count !== null) {
        if (/\bsing\b|your turn/i.test(text)) violations.push(text)
        if (text.includes('Note 1 of 5') && matchStageDuringCount === null) {
          sawMatchCount = true
          matchStageDuringCount = takeStage()
          expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
            /^Match /,
          )
        }
      } else if (
        matchStageDuringCount !== null &&
        !matchStageKept &&
        text.includes('Note 1 of 5') &&
        screen.getByText('Recording').parentElement?.style.visibility ===
          'visible'
      ) {
        expect(takeStage()).toBe(matchStageDuringCount)
        matchStageKept = true
      }

      await vi.advanceTimersByTimeAsync(200)
    }

    expect(onComplete).toHaveBeenCalledOnce()
    expect(sawMatchCount).toBe(true)
    expect(matchStageKept).toBe(true)
    expect(violations).toEqual([])
  })

  it('holds 4 for a full second after paint on a slow phone', async () => {
    // Arrange: slow phone whose paint takes 600 ms (two delayed rAF callbacks).
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      frames.push(cb)
      return frames.length
    })
    vi.stubGlobal('cancelAnimationFrame', () => {})

    render(() => <BeatVoiceprint onComplete={() => {}} onDenied={() => {}} />)
    await vi.advanceTimersByTimeAsync(0)
    fireEvent.click(readyButton() as HTMLElement)
    await Promise.resolve()

    expect(countEl()).toHaveTextContent('4')
    await vi.advanceTimersByTimeAsync(500)
    frames.shift()?.(500)
    await vi.advanceTimersByTimeAsync(100)
    expect(countEl()).toHaveTextContent('4')
    frames.shift()?.(600)

    // 999 ms after paint: still showing 4.
    await vi.advanceTimersByTimeAsync(999)
    expect(countEl()).toHaveTextContent('4')

    // 1000 ms after paint: moves to 3.
    await vi.advanceTimersByTimeAsync(1)
    expect(countEl()).toHaveTextContent('3')
  })

  it('never shows a countdown when the microphone is refused or dead', async () => {
    const onDenied = vi.fn()
    harness.open = () =>
      Promise.resolve({ ok: false, message: 'Microphone blocked' })
    render(() => <BeatVoiceprint onComplete={() => {}} onDenied={onDenied} />)

    // While open() is resolving, no "0" countdown is shown after the body.
    expect(countEl()).toBeNull()
    expect(document.body.textContent).not.toMatch(/Waking the microphone…\s*0/)

    await vi.advanceTimersByTimeAsync(0)
    expect(onDenied).toHaveBeenCalledOnce()
    expect(countEl()).toBeNull()
    expect(harness.recordCalls).toBe(0)

    cleanup()
    onDenied.mockClear()
    harness.reset()
    harness.probe = () => Promise.resolve('silent')
    render(() => <BeatVoiceprint onComplete={() => {}} onDenied={onDenied} />)
    await vi.advanceTimersByTimeAsync(0)
    expect(onDenied).toHaveBeenCalledOnce()
    expect(countEl()).toBeNull()
    expect(harness.recordCalls).toBe(0)
  })

  it('waits without counting while a slow microphone opens, then counts 4, 3, 2, 1', async () => {
    let finishOpen = (_result: OpenResult): void => {}
    harness.open = () =>
      new Promise<OpenResult>((resolve) => {
        finishOpen = resolve
      })

    render(() => <BeatVoiceprint onComplete={() => {}} onDenied={() => {}} />)

    // Five seconds pass while the mic wakes: still waking, no count, no ready gate.
    await vi.advanceTimersByTimeAsync(5000)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Getting ready',
    )
    expect(countEl()).toBeNull()
    expect(readyButton()).toBeNull()
    expect(harness.recordCalls).toBe(0)

    // Mic finishes opening: Step 1 intro appears, then counts 4-3-2-1.
    finishOpen({ ok: true })
    await vi.advanceTimersByTimeAsync(0)
    expect(readyButton()).not.toBeNull()

    fireEvent.click(readyButton() as HTMLElement)
    await Promise.resolve()
    expect(countEl()).toHaveTextContent('4')
    await flushPaint()
    await vi.advanceTimersByTimeAsync(4000)
    expect(harness.recordCalls).toBe(1)
  })

  it('stops cleanly when leaving while waking the mic or mid-count, and works on retry', async () => {
    // 1. Leave while mic is still opening: late refusal must not trigger onDenied.
    let finishOpen = (_result: OpenResult): void => {}
    harness.open = () =>
      new Promise<OpenResult>((resolve) => {
        finishOpen = resolve
      })
    const onDenied = vi.fn()
    const onComplete = vi.fn()
    const first = render(() => (
      <BeatVoiceprint onComplete={onComplete} onDenied={onDenied} />
    ))
    first.unmount()
    finishOpen({ ok: false, message: 'denied' })
    await vi.advanceTimersByTimeAsync(100)
    expect(onDenied).not.toHaveBeenCalled()
    expect(harness.probeCalls).toBe(0)

    // 2. Leave mid-count on beat 3: recording never starts.
    harness.reset()
    harness.nextTake = audibleSinger()
    const second = render(() => (
      <BeatVoiceprint onComplete={onComplete} onDenied={onDenied} />
    ))
    await vi.advanceTimersByTimeAsync(0)
    fireEvent.click(readyButton() as HTMLElement)
    await Promise.resolve()
    await flushPaint()
    await vi.advanceTimersByTimeAsync(1200)
    expect(countEl()).toHaveTextContent('3')

    second.unmount()
    await vi.advanceTimersByTimeAsync(10_000)
    expect(harness.recordCalls).toBe(0)
    expect(onComplete).not.toHaveBeenCalled()

    // 3. Try again: fresh mount counts 4, 3, 2, 1 and starts recording cleanly.
    render(() => <BeatVoiceprint onComplete={onComplete} onDenied={onDenied} />)
    await vi.advanceTimersByTimeAsync(0)
    fireEvent.click(readyButton() as HTMLElement)
    await Promise.resolve()
    expect(countEl()).toHaveTextContent('4')
    await flushPaint()
    await vi.advanceTimersByTimeAsync(4000)
    expect(harness.recordCalls).toBe(1)
  })
})
