// ============================================================
// Stem Mixer Mic Controller — cross-tab handoff recovery tests
// ============================================================

import { createRoot } from 'solid-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { HeardFrame } from '@/lib/heard-run'
import type { MicState } from '@/lib/mic-manager'
import { FROM_THE_SPEAKERS, HARDLY_SUNG, SUNG } from '@/lib/whole-run.fixture'

const listeners = new Set<(state: MicState) => void>()
let managerState: MicState = {
  active: false,
  error: null,
  consumers: [],
  blockedBy: null,
}

const micManager = {
  acquire: vi.fn(),
  release: vi.fn(),
  getStream: vi.fn(() => null as MediaStream | null),
  getResolvedDevice: vi.fn(() => null as string | null),
  getPreferredDevice: vi.fn(() => null as string | null),
  subscribe: vi.fn((listener: (state: MicState) => void) => {
    listeners.add(listener)
    listener(managerState)
    return () => listeners.delete(listener)
  }),
}

vi.mock('@/lib/mic-manager', () => ({ micManager }))
vi.mock('@/lib/mic-sentinel', () => ({
  registerMicIndicator: vi.fn(() => () => undefined),
}))

const latency = vi.hoisted(() => ({ sec: 0 }))
vi.mock('@/stores/mic-latency-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  micLatencySec: () => latency.sec,
}))

const { useStemMixerMicController } =
  await import('./useStemMixerMicController')

const fakeAudioNode = () => ({
  connect: vi.fn(),
  disconnect: vi.fn(),
})

const fakeAudioContext = () => ({
  sampleRate: 48_000,
  createMediaStreamSource: vi.fn(() => fakeAudioNode()),
  createGain: vi.fn(() => ({
    ...fakeAudioNode(),
    gain: { value: 1 },
  })),
  createAnalyser: vi.fn(() => ({
    ...fakeAudioNode(),
    fftSize: 1024,
    smoothingTimeConstant: 0.3,
    getFloatTimeDomainData: vi.fn(),
  })),
})

function emitManagerState(next: MicState): void {
  managerState = next
  for (const listener of listeners) listener(next)
}

describe('useStemMixerMicController', () => {
  beforeEach(() => {
    latency.sec = 0
    listeners.clear()
    managerState = {
      active: false,
      error: null,
      consumers: [],
      blockedBy: null,
    }
    micManager.acquire.mockReset()
    micManager.release.mockReset()
    micManager.getStream.mockReturnValue(null)
  })

  it('judges the singer against what the key shifter let them hear', () => {
    const root = createRoot((dispose) => ({
      controller: useStemMixerMicController({
        getAudioCtx: () => ({}) as AudioContext,
        ensureAudioCtx: () => ({}) as AudioContext,
        outputDelaySec: () => 0.12,
      }),
      dispose,
    }))

    // Half a second of matching frames at 30 Hz.
    for (let frame = 0; frame <= 15; frame++)
      root.controller.pushComparison(frame / 30, 440, 440)

    const points = root.controller.comparisonData()
    expect(points.length).toBeGreaterThan(0)
    // Each frame is judged against the song 0.12 s earlier...
    expect(points.at(-1)?.time).toBeCloseTo(15 / 30 - 0.12, 9)
    // ...and nothing before the song had reached the speakers.
    expect(points[0].time).toBeGreaterThanOrEqual(0)
    root.dispose()
  })

  it('settles how late an unmeasured microphone runs, and judges the run at that', () => {
    const root = createRoot((dispose) => ({
      controller: useStemMixerMicController({
        getAudioCtx: () => ({}) as AudioContext,
        ensureAudioCtx: () => ({}) as AudioContext,
      }),
      dispose,
    }))
    const { controller } = root
    // Quarter-second notes, sung exactly, reaching the judge 0.2 s late.
    const NOTES = [60, 64, 67, 62, 65, 69, 59, 66]
    const songAt = (frame: number): number =>
      frame < 0
        ? 0
        : 440 * 2 ** ((NOTES[Math.floor(frame / 8) % NOTES.length] - 69) / 12)
    const hear = (from: number, to: number): void => {
      for (let frame = from; frame < to; frame++)
        controller.pushComparison(frame / 30, songAt(frame), songAt(frame - 6))
    }

    hear(0, 450)
    expect(controller.computeScore().accuracyPct).toBeLessThan(60)

    controller.settleDelay(0, 15)
    expect(controller.computeScore().accuracyPct).toBe(100)
    expect(controller.computeScore().notesHit).toBeGreaterThan(50)
    // The rest of the song is judged the same way.
    hear(450, 600)
    expect(controller.computeScore().accuracyPct).toBe(100)
    expect(controller.iterationComparisonData()).toEqual(
      controller.comparisonData(),
    )

    controller.clearComparisonData()
    expect(controller.comparisonData()).toEqual([])
    root.dispose()
  })

  describe('a run at its end', () => {
    const after = (
      run: readonly HeardFrame[],
      artist: number | (() => number) = 0.8,
    ) => {
      const root = createRoot((dispose) => ({
        controller: useStemMixerMicController({
          getAudioCtx: () => ({}) as AudioContext,
          ensureAudioCtx: () => ({}) as AudioContext,
          artistLevel: typeof artist === 'number' ? () => artist : artist,
        }),
        dispose,
      }))
      for (const { time, ref, mic } of run)
        root.controller.pushComparison(time, ref, mic)
      return root
    }

    it('is scored at the delay its microphone runs', () => {
      const { controller, dispose } = after(SUNG)
      expect(controller.computeScore().accuracyPct).toBeLessThan(60)

      const score = controller.judgeRun()
      expect(score).toMatchObject({ accuracyPct: 100, grade: 'S' })
      expect(score?.notesHit).toBe(score?.notesTotal)
      expect(controller.noScore()).toBeNull()
      dispose()
    })

    it('has no score where the song itself was heard', () => {
      const { controller, dispose } = after(FROM_THE_SPEAKERS)
      expect(controller.judgeRun()).toBeNull()
      expect(controller.noScore()).toBe('song')
      dispose()
    })

    it('has none where hardly anybody sang', () => {
      const { controller, dispose } = after(HARDLY_SUNG)
      expect(controller.comparisonData().length).toBeGreaterThan(0)
      expect(controller.judgeRun()).toBeNull()
      expect(controller.noScore()).toBe('little')
      dispose()
    })

    // The band alone hits the song's note now and then, and so does somebody
    // who is far off: with the artist singing it can only be the second.
    const FAR_OFF = SUNG.map((frame, i) => ({
      ...frame,
      mic: frame.mic === 0 ? 110 : frame.mic * (i % 128 < 96 ? 1.12 : 1),
    }))
    it('has a score for whoever is far off, unless the artist was turned off', () => {
      const judged = (artist: number) => {
        const root = after(FAR_OFF, artist)
        const score = root.controller.judgeRun()
        const why = root.controller.noScore()
        root.dispose()
        return { score, why }
      }
      expect(judged(0)).toEqual({ score: null, why: 'song' })
      const { score, why } = judged(0.8)
      expect(why).toBeNull()
      expect(score?.accuracyPct).toBeGreaterThan(15)
      expect(score?.accuracyPct).toBeLessThan(33)
    })

    // A singer keeps the recording of a verse and goes on: the next recording
    // begins there, and is scored by what is on it.
    describe('with a recording kept on the way', () => {
      /** This run, a recording kept there, and then this one. */
      const inTwo = (
        first: readonly HeardFrame[],
        then: readonly HeardFrame[],
        artist?: () => number,
      ) => {
        const root = after(first, artist)
        root.controller.startPart()
        for (const { time, ref, mic } of then)
          root.controller.pushComparison(time, ref, mic)
        return root
      }
      const offKey = SUNG.map((frame) => ({ ...frame, mic: frame.mic * 1.08 }))

      it('scores the next one alone, the song sung from its start again', () => {
        const { controller, dispose } = inTwo(offKey, SUNG)
        const whole = controller.judgeRun()
        expect(whole?.accuracyPct).toBeCloseTo(50, 0)
        expect(controller.partScore(whole)).toMatchObject({
          accuracyPct: 100,
          grade: 'S',
        })
        dispose()
      })

      it('has no score for one with hardly any singing on it', () => {
        const { controller, dispose } = inTwo(SUNG, HARDLY_SUNG)
        const whole = controller.judgeRun()
        expect(whole).not.toBeNull()
        expect(controller.partScore(whole)).toBeNull()
        dispose()
      })

      it('has none for one with the song itself on it', () => {
        const { controller, dispose } = inTwo(SUNG, FROM_THE_SPEAKERS)
        expect(controller.partScore(controller.computeScore())).toBeNull()
        dispose()
      })

      it('asks how loud the artist was on it, and not before', () => {
        // Off until the recording was kept, and turned on for the rest.
        let heard = 0
        const { controller, dispose } = inTwo(SUNG, FAR_OFF, () =>
          heard++ < SUNG.length ? 0 : 0.8,
        )
        const whole = controller.judgeRun()
        expect(whole?.accuracyPct).toBeGreaterThan(50)
        expect(controller.partScore(whole)?.accuracyPct).toBeLessThan(33)
        dispose()
      })

      it('scores the only one by the whole run, and one of a run without a score not at all', () => {
        const { controller, dispose } = after(SUNG)
        const whole = controller.judgeRun()
        expect(controller.partScore(whole)).toBe(whole)
        controller.startPart()
        for (const { time, ref, mic } of SUNG)
          controller.pushComparison(time, ref, mic)
        expect(controller.partScore(null)).toBeNull()

        controller.clearComparisonData()
        expect(controller.partScore(whole)).toBe(whole)
        dispose()
      })
    })

    it('leaves the next run nothing of why this one had none', () => {
      const { controller, dispose } = after(FROM_THE_SPEAKERS)
      controller.judgeRun()
      controller.resetScore()
      expect(controller.noScore()).toBeNull()
      dispose()
    })
  })

  it('leaves a measured delay as it was measured', () => {
    latency.sec = 0.05
    const root = createRoot((dispose) => ({
      controller: useStemMixerMicController({
        getAudioCtx: () => ({}) as AudioContext,
        ensureAudioCtx: () => ({}) as AudioContext,
      }),
      dispose,
    }))
    for (let frame = 0; frame < 300; frame++)
      root.controller.pushComparison(frame / 30, 440, 440)
    const before = root.controller.comparisonData()
    root.controller.settleDelay(0, 10)
    expect(root.controller.comparisonData()).toBe(before)
    root.dispose()
  })

  it('clears a stale cross-tab error after a successful microphone handoff', async () => {
    const heldElsewhere = {
      kind: 'held-elsewhere' as const,
      message:
        'Another Mercury Pitch tab is using your microphone. Use it here instead to move it over.',
    }
    micManager.acquire.mockImplementationOnce(async () => {
      emitManagerState({
        active: false,
        error: heldElsewhere,
        consumers: [],
        blockedBy: { tabId: 'other-tab', label: 'Karaoke', at: Date.now() },
      })
      throw heldElsewhere
    })

    const root = createRoot((dispose) => ({
      controller: useStemMixerMicController({
        getAudioCtx: () => ({}) as AudioContext,
        ensureAudioCtx: () => ({}) as AudioContext,
      }),
      dispose,
    }))

    await root.controller.toggleMic()
    expect(root.controller.micError()).toBe(heldElsewhere.message)

    emitManagerState({
      active: false,
      error: null,
      consumers: [],
      blockedBy: null,
    })

    expect(root.controller.micError()).toBe('')
    expect(root.controller.micActive()).toBe(false)
    root.dispose()
  })

  it('shows the yielding tab as mic off after an intentional handoff', async () => {
    const stream = {} as MediaStream
    const context = fakeAudioContext() as unknown as AudioContext
    micManager.acquire.mockResolvedValueOnce(stream)
    micManager.getStream.mockReturnValue(stream)

    const root = createRoot((dispose) => ({
      controller: useStemMixerMicController({
        getAudioCtx: () => context,
        ensureAudioCtx: () => context,
      }),
      dispose,
    }))

    await root.controller.toggleMic()
    expect(root.controller.micActive()).toBe(true)

    micManager.getStream.mockReturnValue(null)
    emitManagerState({
      active: false,
      error: null,
      consumers: [],
      blockedBy: null,
    })

    expect(root.controller.micActive()).toBe(false)
    expect(root.controller.micError()).toBe('')
    root.dispose()
  })

  // The iOS app closes the song's clock when nothing else brings the phone's
  // output back (src/lib/output-keeper.ts), and Play again is on a new one.
  it('is heard on the song’s new clock once the old one was closed under it', async () => {
    let frame: (() => void) | undefined
    vi.stubGlobal('requestAnimationFrame', (next: () => void) => {
      frame = next
      return 1
    })
    vi.stubGlobal('cancelAnimationFrame', () => undefined)
    const stream = {} as MediaStream
    micManager.acquire.mockResolvedValue(stream)
    micManager.getStream.mockReturnValue(stream)
    const first = fakeAudioContext()
    const second = { ...fakeAudioContext(), sampleRate: 44_100 }
    let song: ReturnType<typeof fakeAudioContext> | null = first
    const root = createRoot((dispose) => ({
      controller: useStemMixerMicController({
        getAudioCtx: () => song as unknown as AudioContext | null,
        ensureAudioCtx: () => first as unknown as AudioContext,
      }),
      dispose,
    }))
    await root.controller.toggleMic()
    frame?.()
    const old = root.controller.getMicAnalyserNode()
    const detector = root.controller.getMicPitchDetector()

    // Closed: there is none until the next press of play.
    song = null
    frame?.()
    expect(root.controller.getMicAnalyserNode()).toBe(old)

    song = second
    frame?.()

    expect(second.createMediaStreamSource).toHaveBeenCalledExactlyOnceWith(
      stream,
    )
    expect(root.controller.getMicAnalyserNode()).toBe(
      second.createAnalyser.mock.results[0].value,
    )
    expect(root.controller.getMicPitchDetector()).not.toBe(detector)
    expect(old?.disconnect).toHaveBeenCalled()
    expect(root.controller.micActive()).toBe(true)

    // Once, and not again with every frame.
    frame?.()
    expect(second.createMediaStreamSource).toHaveBeenCalledOnce()
    root.dispose()
    vi.unstubAllGlobals()
  })
})
