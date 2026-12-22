import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createTranscriptionTrainer } from '@/features/guitar-practice/TranscriptionTrainerState'
import type { AudioEngine } from '@/lib/audio-engine'

function createFakeSourceNode() {
  return {
    buffer: null as AudioBuffer | null,
    playbackRate: { value: 1 },
    loop: false,
    loopStart: 0,
    loopEnd: 0,
    connect: vi.fn(),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  }
}

/** An audio engine whose context exists already, or is made by `init`. */
function engineWith(ctx: unknown, made = true): AudioEngine {
  const engine = {
    audioCtx: made ? ctx : null,
    init: vi.fn(async () => {
      engine.audioCtx = ctx
      return Promise.resolve()
    }),
    resume: vi.fn(async () => Promise.resolve()),
  }
  return engine as unknown as AudioEngine
}

/** A file picked from the device. */
const recording = {
  arrayBuffer: async () => Promise.resolve(new ArrayBuffer(0)),
} as unknown as File

describe('createTranscriptionTrainer', () => {
  let rafCallback: (() => void) | null = null
  let fakeCtx: {
    currentTime: number
    createBufferSource: ReturnType<typeof vi.fn>
    decodeAudioData: ReturnType<typeof vi.fn>
  }
  let sourceNodes: ReturnType<typeof createFakeSourceNode>[]

  beforeEach(() => {
    rafCallback = null
    sourceNodes = []
    fakeCtx = {
      currentTime: 0,
      createBufferSource: vi.fn(() => {
        const node = createFakeSourceNode()
        sourceNodes.push(node)
        return node
      }),
      decodeAudioData: vi.fn(async () => ({ duration: 10 }) as AudioBuffer),
    }
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((cb: () => void) => {
        rafCallback = cb
        return 1
      }),
    )
    vi.stubGlobal('cancelAnimationFrame', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('does not tear down and recreate the source node at the loop boundary', async () => {
    // The AudioBufferSourceNode already loops natively (loop/loopStart/
    // loopEnd) — the previous behavior of also calling restartSource() from
    // the JS polling loop at the same boundary caused an audible glitch by
    // stopping a perfectly-fine, already-looping source and replacing it.
    await createRoot(async (dispose) => {
      const trainer = createTranscriptionTrainer(engineWith(fakeCtx))
      await trainer.loadAudio(recording)

      trainer.setLoopEnd(5)
      trainer.setLoopStart(2)
      trainer.toggleLoop() // loopEnabled = true (not playing yet, no restart)

      trainer.play() // creates + starts the (looping) source node
      expect(sourceNodes.length).toBe(1)
      expect(sourceNodes[0].loop).toBe(true)

      // Advance real audio-clock time past loopEnd and run the polling
      // loop's callback, simulating the native loop having already wrapped.
      fakeCtx.currentTime = 5.2
      rafCallback?.()

      expect(sourceNodes.length).toBe(1) // no new source was created
      expect(sourceNodes[0].stop).not.toHaveBeenCalled() // original never stopped
      expect(trainer.currentTime()).toBe(2) // display re-synced to loopStart

      dispose()
    })
  })

  it('loads a recording before the app has made a sound, and wakes the audio to play it', async () => {
    await createRoot(async (dispose) => {
      const engine = engineWith(fakeCtx, false)
      const trainer = createTranscriptionTrainer(engine)
      await trainer.loadAudio(recording)
      const loaded = [trainer.phase(), trainer.duration()]
      trainer.play()

      expect([loaded, trainer.phase()]).toEqual([['loaded', 10], 'playing'])
      expect(engine.resume).toHaveBeenCalledTimes(1)
      dispose()
    })
  })

  it('is ready to play again once a recording has come to its end', async () => {
    await createRoot(async (dispose) => {
      const trainer = createTranscriptionTrainer(engineWith(fakeCtx))
      await trainer.loadAudio(recording)
      trainer.play()
      fakeCtx.currentTime = 10.1
      rafCallback?.()
      const atTheEnd = [trainer.phase(), trainer.currentTime()]
      trainer.play()

      expect([atTheEnd, trainer.phase()]).toEqual([['loaded', 0], 'playing'])
      expect(sourceNodes.at(-1)?.start).toHaveBeenCalledWith(0, 0)
      dispose()
    })
  })
})
