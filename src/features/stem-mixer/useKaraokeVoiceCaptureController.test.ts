import { createRoot } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'

const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

import type { KaraokeVoiceCaptureState } from '@/lib/use-karaoke-voice-capture-controller'
import { syncKaraokeCaptureWithMic, useKaraokeVoiceCaptureController, } from '@/lib/use-karaoke-voice-capture-controller'
import type { TakeRecorder } from '@/lib/voice-capture'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'

const SCORE = {
  totalNotes: 100,
  matchedNotes: 40,
  accuracyPct: 40,
  avgCentsOff: 62,
  grade: 'D' as const,
  notesTotal: 12,
  notesHit: 5,
}

describe('karaoke voice capture controller', () => {
  it('discards only an active mic window and starts fresh when scoring returns', () => {
    let state: KaraokeVoiceCaptureState = 'recording'
    const capture = {
      state: () => state,
      startPlayback: vi.fn(),
      dismiss: vi.fn(),
    }

    syncKaraokeCaptureWithMic(capture, false, true)
    expect(capture.dismiss).toHaveBeenCalledOnce()
    expect(capture.startPlayback).not.toHaveBeenCalled()

    state = 'paused'
    syncKaraokeCaptureWithMic(capture, false, false)
    expect(capture.dismiss).toHaveBeenCalledTimes(2)

    state = 'processing'
    syncKaraokeCaptureWithMic(capture, false, false)
    expect(capture.dismiss).toHaveBeenCalledTimes(2)

    state = 'ready'
    syncKaraokeCaptureWithMic(capture, false, false)
    expect(capture.dismiss).toHaveBeenCalledTimes(2)

    syncKaraokeCaptureWithMic(capture, true, true)
    expect(capture.startPlayback).toHaveBeenCalledOnce()

    syncKaraokeCaptureWithMic(capture, true, false)
    expect(capture.startPlayback).toHaveBeenCalledOnce()
  })

  it('pauses with transport and explicitly keeps the scored replay', async () => {
    let clockMs = 1_000
    const start = vi.fn(() => true)
    const pause = vi.fn(async () => true)
    const resume = vi.fn(async () => true)
    const stop = vi.fn(async () =>
      Promise.resolve(new Blob(['voice'], { type: 'audio/webm' })),
    )
    const recorder: TakeRecorder = {
      start,
      pause,
      resume,
      stop,
      discard: vi.fn(),
      dispose: vi.fn(),
    }
    const inspectTake = vi.fn(async () => ({
      durationMs: 2_000,
      peaks: new Float32Array([0.2, 0.8]),
    }))
    const saveTake = vi.fn(async () => ({
      ok: true,
      quotaExceeded: false,
      roomAvailable: true,
      value: {} as never,
    }))

    await createRoot(async (dispose) => {
      const capture = useKaraokeVoiceCaptureController({
        sessionId: 'song-session-42',
        songTitle: 'Heaven Can Wait.flac',
        getStream: () => ({}) as MediaStream,
        getAudioContext: () => ({}) as AudioContext,
        createRecorder: () => recorder,
        inspectTake,
        saveTake,
        nowMs: () => clockMs,
        nowIso: () => '2026-08-03T10:00:00.000Z',
      })

      capture.startPlayback()
      expect(capture.state()).toBe('recording')
      clockMs = 1_500
      capture.pushMicFrame({ f0: 220, conf: 0.8, rms: 0.3 })

      clockMs = 2_000
      capture.pausePlayback()
      expect(capture.state()).toBe('recording')
      await vi.waitFor(() => expect(capture.state()).toBe('paused'))
      clockMs = 3_000
      capture.startPlayback()
      await vi.waitFor(() => expect(capture.state()).toBe('recording'))
      clockMs = 3_500
      capture.pushMicFrame({ f0: 230, conf: 0.75, rms: 0.4 })
      clockMs = 4_000
      capture.finishScoredPlayback(SCORE)

      expect(capture.state()).toBe('processing')
      await vi.waitFor(() => expect(capture.state()).toBe('ready'))
      expect(start).toHaveBeenCalledOnce()
      expect(pause).toHaveBeenCalledOnce()
      expect(resume).toHaveBeenCalledOnce()
      expect(inspectTake).toHaveBeenCalledWith(
        expect.any(Blob),
        expect.anything(),
        2_000,
      )

      await expect(capture.keep()).resolves.toBe(true)
      expect(capture.state()).toBe('saved')
      expect(saveTake).toHaveBeenCalledWith(
        expect.objectContaining({
          sessionId: 'song-session-42',
          songTitle: 'Heaven Can Wait.flac',
          take: expect.objectContaining({
            durationMs: 2_000,
            capturedAt: '2026-08-03T10:00:00.000Z',
            score: SCORE,
            contour: expect.objectContaining({
              p: [
                [500, 5700, 204, 77],
                [1500, 5777, 191, 102],
              ],
            }),
          }),
        }),
      )
      dispose()
    })
  })

  it('reconciles a quick transport resume after a queued pause is ready', async () => {
    let clockMs = 1_000
    let resolvePause!: (ready: boolean) => void
    const pause = vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          resolvePause = resolve
        }),
    )
    const resume = vi.fn(async () => true)
    const recorder: TakeRecorder = {
      start: () => true,
      pause,
      resume,
      stop: vi.fn(async () => null),
      discard: vi.fn(),
      dispose: vi.fn(),
    }

    await createRoot(async (dispose) => {
      const capture = useKaraokeVoiceCaptureController({
        sessionId: 'song-session-42',
        songTitle: 'Heaven Can Wait',
        getStream: () => ({}) as MediaStream,
        getAudioContext: () => null,
        createRecorder: () => recorder,
        nowMs: () => clockMs,
      })

      capture.startPlayback()
      clockMs = 1_500
      capture.pausePlayback()
      clockMs = 1_600
      capture.startPlayback()
      resolvePause(true)

      await vi.waitFor(() => expect(resume).toHaveBeenCalledOnce())
      expect(capture.state()).toBe('recording')
      expect(pause).toHaveBeenCalledOnce()
      expect(resume).toHaveBeenCalledOnce()
      dispose()
    })
  })

  it('discards an unscored run instead of exposing a keep action', () => {
    createRoot((dispose) => {
      const recorder: TakeRecorder = {
        start: () => true,
        pause: async () => true,
        resume: async () => true,
        stop: vi.fn(async () => null),
        discard: vi.fn(),
        dispose: vi.fn(),
      }
      const capture = useKaraokeVoiceCaptureController({
        sessionId: 'song-session-42',
        songTitle: 'Heaven Can Wait',
        getStream: () => ({}) as MediaStream,
        getAudioContext: () => null,
        createRecorder: () => recorder,
      })

      capture.startPlayback()
      capture.finishScoredPlayback(null)

      expect(capture.state()).toBe('idle')
      expect(recorder.discard).toHaveBeenCalledOnce()
      dispose()
    })
  })

  it('keeps the temporary replay while saving and restores Retry after a failed write', async () => {
    let resolveSave!: (result: {
      ok: boolean
      quotaExceeded: boolean
      roomAvailable: boolean
      value: object | null
    }) => void
    const saveTake = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveSave = resolve
          }),
      )
      .mockResolvedValueOnce({
        ok: true,
        quotaExceeded: false,
        roomAvailable: true,
        value: {},
      })
    const recorder: TakeRecorder = {
      start: () => true,
      pause: async () => true,
      resume: async () => true,
      stop: vi.fn(async () => new Blob(['voice'], { type: 'audio/webm' })),
      discard: vi.fn(),
      dispose: vi.fn(),
    }
    const rooted = createRoot((dispose) => ({
      dispose,
      capture: useKaraokeVoiceCaptureController({
        sessionId: 'song-session-42',
        songTitle: 'Heaven Can Wait',
        getStream: () => ({}) as MediaStream,
        getAudioContext: () => null,
        createRecorder: () => recorder,
        inspectTake: async () => ({
          durationMs: 2_000,
          peaks: new Float32Array([0.2, 0.8]),
        }),
        saveTake,
      }),
    }))

    rooted.capture.startPlayback()
    rooted.capture.finishScoredPlayback(SCORE)
    await vi.waitFor(() => expect(rooted.capture.state()).toBe('ready'))

    const firstKeep = rooted.capture.keep()
    expect(rooted.capture.state()).toBe('saving')
    rooted.capture.dismiss()
    expect(rooted.capture.state()).toBe('saving')

    resolveSave({
      ok: false,
      quotaExceeded: false,
      roomAvailable: true,
      value: null,
    })
    await expect(firstKeep).resolves.toBe(false)
    expect(rooted.capture.state()).toBe('ready')
    expect(rooted.capture.message()).toMatch(/temporary replay is still ready/i)

    await expect(rooted.capture.keep()).resolves.toBe(true)
    expect(rooted.capture.state()).toBe('saved')
    expect(saveTake).toHaveBeenCalledTimes(2)
    rooted.dispose()
  })

  it('restores Retry when the keep adapter rejects unexpectedly', async () => {
    const recorder: TakeRecorder = {
      start: () => true,
      pause: async () => true,
      resume: async () => true,
      stop: vi.fn(async () => new Blob(['voice'], { type: 'audio/webm' })),
      discard: vi.fn(),
      dispose: vi.fn(),
    }
    const rooted = createRoot((dispose) => ({
      dispose,
      capture: useKaraokeVoiceCaptureController({
        sessionId: 'song-session-42',
        songTitle: 'Heaven Can Wait',
        getStream: () => ({}) as MediaStream,
        getAudioContext: () => null,
        createRecorder: () => recorder,
        inspectTake: async () => ({
          durationMs: 2_000,
          peaks: new Float32Array([0.2, 0.8]),
        }),
        saveTake: vi.fn().mockRejectedValue(new Error('IndexedDB unavailable')),
      }),
    }))

    rooted.capture.startPlayback()
    rooted.capture.finishScoredPlayback(SCORE)
    await vi.waitFor(() => expect(rooted.capture.state()).toBe('ready'))

    await expect(rooted.capture.keep()).resolves.toBe(false)
    expect(rooted.capture.state()).toBe('ready')
    expect(rooted.capture.message()).toMatch(/temporary replay is still ready/i)
    expect(recorder.discard).not.toHaveBeenCalled()
    rooted.dispose()
  })
})

// A recording takes a moment to be written after the song stops, and a yes to
// keep it can come inside that moment: from then on it is theirs.
describe('a yes while the recording is still being written', () => {
  const inTheMiddle = () => {
    let clockMs = 0
    const writes: Array<(take: Blob | null) => void> = []
    const start = vi.fn(() => true)
    const recorder: TakeRecorder = {
      start,
      pause: async () => true,
      resume: async () => true,
      stop: async () =>
        new Promise<Blob | null>((resolve) => {
          writes.push(resolve)
        }),
      discard: vi.fn(),
      dispose: vi.fn(),
    }
    const saveTake = vi.fn(async () => ({
      ok: true,
      quotaExceeded: false,
      roomAvailable: true,
      value: {} as never,
    }))
    const rooted = createRoot((dispose) => ({
      dispose,
      capture: useKaraokeVoiceCaptureController({
        sessionId: 'song-session-42',
        songTitle: 'Heaven Can Wait',
        getStream: () => ({}) as MediaStream,
        getAudioContext: () => null,
        createRecorder: () => recorder,
        saveTake,
        nowMs: () => (clockMs += 2_000),
      }),
    }))
    rooted.capture.startPlayback()
    rooted.capture.finishScoredPlayback(SCORE)
    expect(rooted.capture.state()).toBe('processing')
    return {
      ...rooted,
      start,
      saveTake,
      /** The recording that was stopped first, or the one after it. */
      write: (which = 0) =>
        writes[which](new Blob(['voice'], { type: 'audio/webm' })),
      cannotWrite: () => writes[0](null),
    }
  }
  const settled = async (): Promise<void> =>
    new Promise((resolve) => setTimeout(resolve, 0))

  it('keeps it once it is written', async () => {
    const { capture, saveTake, write, dispose } = inTheMiddle()
    const kept = capture.keep()
    await settled()
    expect(saveTake).not.toHaveBeenCalled()

    write()

    await expect(kept).resolves.toBe(true)
    expect(capture.state()).toBe('saved')
    expect(saveTake).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        take: expect.objectContaining({ durationMs: 2_000, score: SCORE }),
      }),
    )
    dispose()
  })

  it('keeps it for a singer who leaves the song before it is', async () => {
    const { capture, saveTake, write, dispose } = inTheMiddle()
    void capture.keep()
    dispose()

    write()
    await settled()

    expect(saveTake).toHaveBeenCalledTimes(1)
  })

  it('holds on to it when the card it was asked on closes', async () => {
    const { capture, start, saveTake, write, dispose } = inTheMiddle()
    const kept = capture.keep()

    capture.dismiss()
    // Nothing is recorded over it either.
    capture.startPlayback()
    expect(capture.state()).toBe('processing')
    expect(start).toHaveBeenCalledTimes(1)
    write()

    await expect(kept).resolves.toBe(true)
    expect(saveTake).toHaveBeenCalledTimes(1)
    // Kept, it can be let go of like any other.
    capture.dismiss()
    expect(capture.state()).toBe('idle')
    dispose()
  })

  it('keeps that one alone, whatever was let go of before it', async () => {
    const { capture, saveTake, write, dispose } = inTheMiddle()
    capture.dismiss()
    capture.startPlayback()
    capture.finishScoredPlayback({ ...SCORE, accuracyPct: 95 })
    const kept = capture.keep()

    write(1)
    await expect(kept).resolves.toBe(true)
    // The first is written last, and nobody asked for it.
    write(0)
    await settled()

    expect(capture.state()).toBe('saved')
    expect(saveTake).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        take: expect.objectContaining({
          score: expect.objectContaining({ accuracyPct: 95 }),
        }),
      }),
    )
    dispose()
  })

  it('drops one nobody asked to keep, as they leave', async () => {
    const { saveTake, write, dispose } = inTheMiddle()
    dispose()

    write()
    await settled()

    expect(saveTake).not.toHaveBeenCalled()
  })

  it('keeps nothing of one that could not be written, nor the one after it unasked', async () => {
    const { capture, saveTake, write, cannotWrite, dispose } = inTheMiddle()
    const kept = capture.keep()

    cannotWrite()

    await expect(kept).resolves.toBe(false)
    expect(capture.state()).toBe('error')
    capture.dismiss()
    capture.startPlayback()
    capture.finishScoredPlayback(SCORE)
    write(1)
    await vi.waitFor(() => expect(capture.state()).toBe('ready'))
    expect(saveTake).not.toHaveBeenCalled()
    dispose()
  })
})

// The app is no browser, so its lines name the device in hand.
describe('a replay that cannot be made', () => {
  afterEach(() => {
    build.native = false
  })

  type Controller = ReturnType<typeof useKaraokeVoiceCaptureController>

  async function withController(
    parts: { recorder: TakeRecorder | null },
    run: (capture: Controller) => Promise<void> | void,
  ): Promise<void> {
    await createRoot(async (dispose) => {
      const capture = useKaraokeVoiceCaptureController({
        sessionId: 'song-session-42',
        songTitle: 'Long Road North.m4a',
        getStream: () => ({}) as MediaStream,
        getAudioContext: () => ({}) as AudioContext,
        createRecorder: () => parts.recorder,
        // A recording nothing can be read from.
        inspectTake: async () =>
          Promise.resolve({ durationMs: 0, peaks: new Float32Array() }),
      })
      await run(capture)
      dispose()
    })
  }

  const recorder = (): TakeRecorder => ({
    start: () => true,
    pause: async () => Promise.resolve(true),
    resume: async () => Promise.resolve(true),
    stop: async () =>
      Promise.resolve(new Blob(['voice'], { type: 'audio/webm' })),
    discard: vi.fn(),
    dispose: vi.fn(),
  })

  const unsupported = async (): Promise<string> => {
    let said = ''
    await withController({ recorder: null }, (capture) => {
      capture.startPlayback()
      expect(capture.state()).toBe('unsupported')
      said = capture.message()
    })
    return said
  }

  const unreadable = async (): Promise<string> => {
    let said = ''
    await withController({ recorder: recorder() }, async (capture) => {
      capture.startPlayback()
      capture.finishScoredPlayback(SCORE)
      await vi.waitFor(() => expect(capture.state()).toBe('error'))
      said = capture.message()
    })
    return said
  }

  it('names the browser on the web', async () => {
    expect([await unsupported(), await unreadable()]).toEqual([
      'Pitch scoring worked, but this browser cannot prepare an audio replay.',
      'Your score is safe, but the replay could not be prepared in this browser.',
    ])
  })

  it('names the phone in the app, and the iPad on one', async () => {
    build.native = true
    expect([await unsupported(), await unreadable()]).toEqual([
      'Pitch scoring worked, but this phone cannot prepare an audio replay.',
      'Your score is safe, but the replay could not be prepared on this phone.',
    ])

    const restore = actAsIpad()
    try {
      expect(await unsupported()).toBe(
        'Pitch scoring worked, but this iPad cannot prepare an audio replay.',
      )
    } finally {
      restore()
    }
  })
})
