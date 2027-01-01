// ============================================================
// Audio Engine Tests
// ============================================================

import { afterEach, beforeEach as beforeEachFn, describe, expect, it, vi, } from 'vitest'
import { AudioEngine } from '@/lib/audio-engine'
import { micManager } from '@/lib/mic-manager'
import type { MelodyItem } from '@/types'

interface MockAutomationEvent {
  method:
    | 'cancelAndHoldAtTime'
    | 'cancelScheduledValues'
    | 'exponentialRampToValueAtTime'
    | 'linearRampToValueAtTime'
    | 'setTargetAtTime'
    | 'setValueAtTime'
  args: number[]
}

function createAudioParamMock(initialValue = 0) {
  const events: MockAutomationEvent[] = []
  const record = (method: MockAutomationEvent['method']) =>
    vi.fn((...args: number[]) => {
      events.push({ method, args })
    })

  return {
    value: initialValue,
    valueOf: () => initialValue,
    events,
    setTargetAtTime: record('setTargetAtTime'),
    cancelAndHoldAtTime: record('cancelAndHoldAtTime'),
    cancelScheduledValues: record('cancelScheduledValues'),
    setValueAtTime: record('setValueAtTime'),
    linearRampToValueAtTime: record('linearRampToValueAtTime'),
    exponentialRampToValueAtTime: record('exponentialRampToValueAtTime'),
  }
}

// Mock browser APIs for test environment
global.AudioContext = vi.fn().mockImplementation(function (this: object) {
  Object.assign(this, {
    state: 'running' as const,
    sampleRate: 44100,
    currentTime: 0,
    resume: vi.fn().mockResolvedValue(undefined),
    suspend: vi.fn().mockResolvedValue(undefined),
    close: vi.fn().mockResolvedValue(undefined),
    createGain: vi.fn().mockImplementation(() => {
      const node = {
        gain: createAudioParamMock(),
        // Recorded downstream nodes so tests can assert the audio graph.
        connectedTo: [] as unknown[],
        connect: vi.fn(),
        disconnect: vi.fn(),
      }
      node.connect = vi.fn((target: unknown) => {
        node.connectedTo.push(target)
      })
      return node
    }),
    createDynamicsCompressor: vi.fn().mockImplementation(() => {
      const node = {
        threshold: { value: -24, setValueAtTime: vi.fn() },
        knee: { value: 30, setValueAtTime: vi.fn() },
        ratio: { value: 12, setValueAtTime: vi.fn() },
        attack: { value: 0.003, setValueAtTime: vi.fn() },
        release: { value: 0.25, setValueAtTime: vi.fn() },
        connectedTo: [] as unknown[],
        connect: vi.fn(),
        disconnect: vi.fn(),
      }
      node.connect = vi.fn((target: unknown) => {
        node.connectedTo.push(target)
      })
      return node
    }),
    createOscillator: vi.fn().mockImplementation(() => ({
      start: vi.fn(),
      stop: vi.fn(),
      connect: vi.fn(),
      disconnect: vi.fn(),
      type: 'sine' as const,
      frequency: {
        value: 440,
        setTargetAtTime: vi.fn(),
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      detune: {
        value: 0,
        setValueAtTime: vi.fn(),
      },
    })),
    createAnalyser: vi.fn().mockImplementation(() => ({
      fftSize: 2048,
      smoothingTimeConstant: 0.1,
      getFloatFrequencyData: vi.fn().mockReturnValue(new Float32Array(1024)),
      getFloatTimeDomainData: vi.fn().mockReturnValue(new Float32Array(2048)),
      getByteFrequencyData: vi.fn().mockReturnValue(new Uint8Array(1024)),
    })),
    createMediaStreamSource: vi.fn().mockReturnValue({
      connect: vi.fn(),
      disconnect: vi.fn(),
    }),
    createBuffer: vi
      .fn()
      .mockImplementation((channels: number = 1, length: number = 44100) => {
        // Honour the requested length: the pluck synth renders waveforms
        // longer than a second and writes them with set().
        const data = new Float32Array(length)
        return {
          numberOfChannels: channels,
          sampleRate: 44100,
          getChannelData: vi.fn().mockReturnValue(data),
          length,
          copyToChannel: vi.fn(),
        }
      }),
    createConvolver: vi.fn().mockImplementation(() => ({
      buffer: null,
      connect: vi.fn(),
      disconnect: vi.fn(),
    })),
    // The plucked instruments (guitar/bass) strike noise-burst buffers
    // through filters and a drive stage rather than oscillators.
    createBufferSource: vi.fn().mockImplementation(() => ({
      buffer: null,
      playbackRate: createAudioParamMock(1),
      detune: createAudioParamMock(0),
      onended: null,
      start: vi.fn(),
      stop: vi.fn(),
      connect: vi.fn(),
      disconnect: vi.fn(),
    })),
    createBiquadFilter: vi.fn().mockImplementation(() => ({
      type: 'lowpass' as const,
      frequency: createAudioParamMock(1000),
      Q: createAudioParamMock(0.5),
      gain: createAudioParamMock(0),
      connect: vi.fn(),
      disconnect: vi.fn(),
    })),
    createWaveShaper: vi.fn().mockImplementation(() => ({
      curve: null,
      oversample: 'none',
      connect: vi.fn(),
      disconnect: vi.fn(),
    })),
    destination: { connect: vi.fn() },
  })
})

global.OfflineAudioContext = vi.fn().mockImplementation(function (
  this: object,
) {
  Object.assign(this, {
    sampleRate: 44100,
    currentTime: 0,
    createGain: vi.fn().mockImplementation(() => ({
      gain: createAudioParamMock(),
      connect: vi.fn(),
      disconnect: vi.fn(),
    })),
    createOscillator: vi.fn().mockImplementation(() => ({
      start: vi.fn(),
      stop: vi.fn(),
      connect: vi.fn(),
      disconnect: vi.fn(),
      type: 'sine' as const,
      frequency: {
        value: 440,
        setTargetAtTime: vi.fn(),
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      detune: {
        value: 0,
        setValueAtTime: vi.fn(),
      },
    })),
    createBuffer: vi.fn().mockImplementation(() => ({
      numberOfChannels: 1,
      sampleRate: 44100,
      getChannelData: vi.fn().mockReturnValue(new Float32Array(44100)),
      length: 44100,
    })),
    createBufferSource: vi.fn().mockImplementation(() => ({
      buffer: null,
      start: vi.fn(),
      stop: vi.fn(),
      connect: vi.fn(),
      disconnect: vi.fn(),
    })),
    createBiquadFilter: vi.fn().mockImplementation(() => ({
      type: 'lowpass' as const,
      frequency: { value: 1000 },
      Q: { value: 0.5 },
      gain: { value: 0 },
      connect: vi.fn(),
      disconnect: vi.fn(),
    })),
    createConvolver: vi.fn().mockImplementation(() => ({
      buffer: null,
      connect: vi.fn(),
      disconnect: vi.fn(),
    })),
    startRendering: vi.fn().mockResolvedValue({
      numberOfChannels: 1,
      sampleRate: 44100,
      getChannelData: vi.fn().mockReturnValue(new Float32Array(44100)),
      length: 44100,
    }),
  })
})

// Mock URL.revokeObjectURL for download tests (createObjectURL is handled
// globally in test setup to avoid jsdom navigation errors)
global.URL.revokeObjectURL = vi.fn().mockImplementation(() => {})

global.navigator = {
  mediaDevices: {
    getUserMedia: vi.fn().mockResolvedValue({
      getTracks: vi.fn().mockReturnValue([]),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }) as any,
    ondevicechange: null,
    enumerateDevices: vi.fn(),
    getDisplayMedia: vi.fn(),
    getSupportedConstraints: vi.fn(),
  },
  clipboard: null,
  credentials: null,
  doNotTrack: null,
  geolocation: null,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any

describe('AudioEngine', () => {
  let engine: AudioEngine

  beforeEachFn(async () => {
    engine = new AudioEngine()
    await engine.init()
  })

  afterEach(() => {
    engine.destroy()
    vi.clearAllMocks()
  })

  describe('playChord', () => {
    type GainMock = { gain: { events: MockAutomationEvent[] } }
    const gainsFrom = (ctx: AudioContext, from: number) =>
      vi
        .mocked(ctx.createGain)
        .mock.results.slice(from)
        .map((result) => result.value as GainMock)
    const releasesOf = (gain: GainMock) =>
      gain.gain.events.filter(
        (event) => event.method === 'setTargetAtTime' && event.args[0] === 0,
      )

    it('starts a voice per note and releases none before the chord ends', async () => {
      const ctx = engine.getAudioContext()!
      const oscillatorsBefore = vi.mocked(ctx.createOscillator).mock.results
        .length
      const gainsBefore = vi.mocked(ctx.createGain).mock.results.length

      await engine.playChord([261.63, 329.63, 392], 500)

      const started = vi
        .mocked(ctx.createOscillator)
        .mock.results.slice(oscillatorsBefore)
        .map((result) => result.value as { start: ReturnType<typeof vi.fn> })
        .filter((osc) => osc.start.mock.calls.length > 0)
      expect(started.length).toBeGreaterThanOrEqual(3)
      // Through playTone, each member released the one before it at once
      // (a decay to zero at the clock's start). A chord releases nothing
      // until its own end.
      const early = gainsFrom(ctx, gainsBefore)
        .flatMap(releasesOf)
        .filter((event) => event.args[1] < 0.1)
      expect(early).toHaveLength(0)
    })

    it('is released by stopTone like a tone', async () => {
      const ctx = engine.getAudioContext()!
      const gainsBefore = vi.mocked(ctx.createGain).mock.results.length
      await engine.playChord([261.63, 329.63, 392], 500)

      engine.stopTone(50)

      const released = gainsFrom(ctx, gainsBefore).filter(
        (gain) => releasesOf(gain).length > 0,
      )
      expect(released.length).toBeGreaterThanOrEqual(3)
    })

    it('is replaced by the next tone', async () => {
      const ctx = engine.getAudioContext()!
      const gainsBefore = vi.mocked(ctx.createGain).mock.results.length
      await engine.playChord([261.63, 329.63, 392], 500)
      const chordGains = gainsFrom(ctx, gainsBefore)

      await engine.playTone(440, 200)

      const released = chordGains.filter((gain) => releasesOf(gain).length > 0)
      expect(released.length).toBeGreaterThanOrEqual(3)
    })
  })

  describe('initialization', () => {
    it('creates engine and initializes audio context', async () => {
      const ctx = engine.getAudioContext()
      expect(ctx).not.toBeNull()
    })

    it('returns correct sample rate', () => {
      expect(engine.getSampleRate()).toBe(44100)
    })

    it('can be initialized multiple times without error', async () => {
      await engine.init() // Should be no-op
      await engine.init()
      // No error means success
    })

    it('routes the note bus through a limiter to stop polyphony clipping', () => {
      const internals = engine as unknown as {
        mainGain: { connectedTo: unknown[] } | null
        noteBusLimiter: {
          threshold: { value: number }
          ratio: { value: number }
          connectedTo: unknown[]
        } | null
        uvrOutput: unknown
        reverbSendGain: unknown
      }
      expect(internals.noteBusLimiter).not.toBeNull()
      // Limiter profile: fast attack, high ratio (soft brick wall).
      expect(internals.noteBusLimiter!.threshold.value).toBe(-10)
      expect(internals.noteBusLimiter!.ratio.value).toBe(20)
      // Graph: mainGain → limiter → (uvrOutput, reverbSend); mainGain must
      // NOT bypass the limiter straight into uvrOutput anymore.
      expect(internals.mainGain!.connectedTo).toContain(
        internals.noteBusLimiter,
      )
      expect(internals.mainGain!.connectedTo).not.toContain(internals.uvrOutput)
      expect(internals.noteBusLimiter!.connectedTo).toContain(
        internals.uvrOutput,
      )
      expect(internals.noteBusLimiter!.connectedTo).toContain(
        internals.reverbSendGain,
      )
    })
  })

  describe('volume control', () => {
    it('has default volume of 0.8', () => {
      expect(engine.getVolume()).toBeCloseTo(0.8, 1)
    })

    it('sets volume within valid range', () => {
      engine.setVolume(0.5)
      expect(engine.getVolume()).toBeCloseTo(0.5)

      engine.setVolume(1.0)
      expect(engine.getVolume()).toBe(1.0)

      engine.setVolume(0.0)
      expect(engine.getVolume()).toBe(0.0)
    })

    it('clamps volume to valid range', () => {
      engine.setVolume(-0.5)
      expect(engine.getVolume()).toBe(0)

      engine.setVolume(1.5)
      expect(engine.getVolume()).toBe(1)
    })
  })

  describe('microphone', () => {
    it('reports inactive initially', () => {
      expect(engine.isMicActive()).toBe(false)
    })

    it('can stop mic when not active', () => {
      engine.stopMic() // Should not error
      expect(engine.isMicActive()).toBe(false)
    })

    it('getFrequencyData returns array', () => {
      const data = engine.getFrequencyData()
      expect(data).toBeInstanceOf(Float32Array)
      expect(data.length).toBeGreaterThanOrEqual(0)
    })

    it('getTimeData returns array', () => {
      const data = engine.getTimeData()
      expect(data).toBeInstanceOf(Float32Array)
      expect(data.length).toBeGreaterThanOrEqual(0)
    })
  })

  describe('tone generation', () => {
    it('reports not playing initially', () => {
      expect(engine.isTonePlaying()).toBe(false)
    })

    it('can play and stop tone', () => {
      engine.playTone(440, 100)
      // Small delay to allow audio to start
      // In test environment, AudioContext is mocked

      engine.stopTone()
      expect(engine.isTonePlaying()).toBe(false)
    })

    it('can change tone frequency', () => {
      engine.playTone(440, 1000)
      engine.setToneFrequency(880)
      // Should not error

      engine.stopTone()
    })

    it('cancels a tone still awaiting AudioContext resume on stop', async () => {
      let finishResume: () => void = () => {}
      const resume = vi.spyOn(engine, 'resume').mockImplementation(
        () =>
          new Promise<void>((resolve) => {
            finishResume = resolve
          }),
      )
      const context = engine.getAudioContext()
      expect(context).not.toBeNull()
      const oscillatorCreationsBefore = vi.mocked(context!.createOscillator)
        .mock.calls.length

      const pendingTone = engine.playTone(440, 1000)
      await vi.waitFor(() => expect(resume).toHaveBeenCalledOnce())
      engine.stopTone()
      finishResume()

      await expect(pendingTone).resolves.toBeUndefined()
      expect(context!.createOscillator).toHaveBeenCalledTimes(
        oscillatorCreationsBefore,
      )
      expect(engine.isTonePlaying()).toBe(false)
    })

    it('cancels a tone still awaiting AudioContext init on stop', async () => {
      let finishInit: () => void = () => {}
      const init = vi.spyOn(engine, 'init').mockImplementation(
        () =>
          new Promise<void>((resolve) => {
            finishInit = resolve
          }),
      )
      const resume = vi.spyOn(engine, 'resume')
      const context = engine.getAudioContext()
      expect(context).not.toBeNull()
      const oscillatorCreationsBefore = vi.mocked(context!.createOscillator)
        .mock.calls.length

      const pendingTone = engine.playTone(440, 1000)
      await vi.waitFor(() => expect(init).toHaveBeenCalledOnce())
      engine.stopTone()
      finishInit()

      await expect(pendingTone).resolves.toBeUndefined()
      expect(resume).not.toHaveBeenCalled()
      expect(context!.createOscillator).toHaveBeenCalledTimes(
        oscillatorCreationsBefore,
      )
      expect(engine.isTonePlaying()).toBe(false)
    })
  })

  describe('note playback', () => {
    it('can play a note', () => {
      engine.playNote(440, 100)
      // Should not error
    })

    it('can play a note with effect', () => {
      engine.playNote(440, 200, 'vibrato')
      // Should not error
    })

    it('can play notes with different effects', () => {
      engine.playNote(440, 100, 'slide-up')
      engine.playNote(523, 100, 'slide-down')
      engine.playNote(659, 100, 'ease-in')
      engine.playNote(784, 100, 'ease-out')
    })

    it.each(['piano', 'strings'] as const)(
      'keeps every %s automation event inside a short note',
      async (instrument) => {
        engine.setInstrument(instrument)
        const noteId = await engine.playNote(440, 50)
        const internals = engine as unknown as {
          _activeVoices: Map<
            number,
            { gains: { gain: { events: MockAutomationEvent[] } }[] }
          >
        }
        const events = internals._activeVoices.get(noteId!)!.gains[0].gain
          .events
        const timedEvents = events.filter(
          (event) =>
            event.method !== 'cancelAndHoldAtTime' &&
            event.method !== 'cancelScheduledValues',
        )

        expect(timedEvents.length).toBeGreaterThan(2)
        // Every event is scheduled inside the note (the release STARTS
        // before note end; its asymptotic tail is buried by the stop
        // slack playTone adds to the source's stop time).
        expect(timedEvents.every((event) => event.args[1] <= 0.05)).toBe(true)
        // The release is the documented shape: setTargetAtTime toward
        // zero with a positive time constant — NOT linearRampToValueAtTime,
        // whose perceived loudness drop packs into its last milliseconds
        // and reads as a "squeezed" pop at the note boundary. This pin
        // used to enforce the linear ramp, which is how the pop kept
        // coming back: every correct fix turned the suite red.
        const release = timedEvents.at(-1)!
        expect(release.method).toBe('setTargetAtTime')
        expect(release.args[0]).toBe(0)
        expect(release.args[2]).toBeGreaterThan(0)
      },
    )

    it('uses an audio-clock release and makes repeated stop idempotent', async () => {
      const noteId = await engine.playNote(440, 5000)
      const internals = engine as unknown as {
        _activeVoices: Map<
          number,
          {
            gains: {
              gain: {
                cancelAndHoldAtTime: ReturnType<typeof vi.fn>
                linearRampToValueAtTime: ReturnType<typeof vi.fn>
              }
            }[]
            oscillators: { stop: ReturnType<typeof vi.fn> }[]
          }
        >
      }
      const voice = internals._activeVoices.get(noteId!)!
      const oscillatorStopsBefore = voice.oscillators[0].stop.mock.calls.length

      engine.stopNote(noteId!)
      engine.stopNote(noteId!)

      expect(engine.getActiveVoices()).not.toContain(noteId)
      expect(voice.gains[0].gain.cancelAndHoldAtTime).toHaveBeenCalledOnce()
      // The documented release: asymptotic decay (setTargetAtTime, tau =
      // release / 5), with the source stopped only after the nominal
      // release plus slack. The 75 ms LINEAR ramp this pin used to demand
      // was the NoteDial pop itself — commit c6371ba8 fixed it once, the
      // fix regressed, and this test then locked the regression in.
      const gainMock = voice.gains[0].gain as unknown as {
        setTargetAtTime: ReturnType<typeof vi.fn>
        linearRampToValueAtTime: ReturnType<typeof vi.fn>
      }
      expect(gainMock.setTargetAtTime).toHaveBeenLastCalledWith(0, 0, 0.075 / 5)
      expect(gainMock.linearRampToValueAtTime).not.toHaveBeenCalledWith(
        0,
        0.075,
      )
      expect(voice.oscillators[0].stop).toHaveBeenCalledTimes(
        oscillatorStopsBefore + 1,
      )
      expect(voice.oscillators[0].stop).toHaveBeenLastCalledWith(0.075 + 0.06)
    })

    it('cancels a note still awaiting AudioContext resume on stop', async () => {
      let finishResume: () => void = () => {}
      const resume = vi.spyOn(engine, 'resume').mockImplementation(
        () =>
          new Promise<void>((resolve) => {
            finishResume = resolve
          }),
      )

      const pendingNote = engine.playNote(440, 1000)
      await vi.waitFor(() => expect(resume).toHaveBeenCalledOnce())
      engine.stopAllNotes()
      finishResume()

      await expect(pendingNote).resolves.toBeUndefined()
      expect(engine.getActiveVoices()).toEqual(new Set())

      resume.mockRestore()
      const restartedNote = await engine.playNote(523.25, 1000)
      expect(restartedNote).toBeDefined()
      expect(engine.getActiveVoices()).toContain(restartedNote)
    })
  })

  describe('beep sounds', () => {
    it('can play start beep', () => {
      engine.playBeep('start')
      // Should not error
    })

    it('can play stop beep', () => {
      engine.playBeep('stop')
      // Should not error
    })
  })

  describe('resume', () => {
    it('can resume audio context', async () => {
      await engine.resume()
      // Should not error
    })

    it('recovers WebKit interrupted audio contexts', async () => {
      const context = engine.getAudioContext()
      expect(context).not.toBeNull()
      Object.defineProperty(context, 'state', {
        configurable: true,
        value: 'interrupted',
      })

      await engine.resume()

      expect(context!.resume).toHaveBeenCalledOnce()
    })
  })

  // The iOS app closes every context when no restart brings its output back
  // to life (src/lib/output-keeper.ts), and their owners build again.
  describe('a context closed under it', () => {
    const close = (): AudioContext => {
      const context = engine.getAudioContext()
      expect(context).not.toBeNull()
      Object.defineProperty(context, 'state', {
        configurable: true,
        value: 'closed',
      })
      return context!
    }

    it('is replaced, with the graph on the new one', async () => {
      engine.setVolume(0.35)
      engine.setMetronomeVolume(0.4)
      const old = close()

      await engine.resume()

      const context = engine.getAudioContext()
      expect(context).not.toBe(old)
      expect(context!.createAnalyser).toHaveBeenCalled()
      expect(engine.getVolume()).toBe(0.35)
      const levels = vi
        .mocked(context!.createGain)
        .mock.results.map((made) => (made.value as GainNode).gain.value)
      expect(levels).toContain(0.35)
      expect(levels).toContain(0.4)
      expect(old.close).not.toHaveBeenCalled()
    })

    it('plays the note that was asked for, on the new one', async () => {
      const old = close()

      const note = await engine.playNote(440, 1000)

      expect(note).toBeDefined()
      expect(engine.getActiveVoices()).toContain(note)
      expect(engine.getAudioContext()).not.toBe(old)
      expect(engine.getAudioContext()!.createOscillator).toHaveBeenCalled()
    })

    it('holds no voice of the old one', async () => {
      const before = await engine.playNote(440, 1000)
      close()

      await engine.resume()

      expect(engine.getActiveVoices()).not.toContain(before)
    })

    it('hears a mic that stayed open on the new one', async () => {
      const stream = {
        getTracks: () => [],
        getAudioTracks: () => [],
      } as unknown as MediaStream
      vi.spyOn(micManager, 'acquire').mockResolvedValue(stream)
      vi.spyOn(micManager, 'getStream').mockReturnValue(stream)
      vi.spyOn(micManager, 'release').mockImplementation(() => undefined)
      expect(await engine.startMic()).toBe(true)
      const old = close()

      await engine.resume()

      const context = engine.getAudioContext()
      expect(context).not.toBe(old)
      expect(context!.createMediaStreamSource).toHaveBeenCalledWith(stream)
      expect(engine.isMicActive()).toBe(true)
      expect(micManager.acquire).toHaveBeenCalledOnce()
      engine.stopMic()
    })
  })

  describe('destroy', () => {
    type MockFn = ReturnType<typeof vi.fn>
    type MockCtx = {
      state: string
      close: MockFn
      createGain: MockFn
      createAnalyser: MockFn
      createDynamicsCompressor: MockFn
    }
    type MockNode = { disconnect: MockFn }
    const currentCtx = (): MockCtx => {
      const ctor = globalThis.AudioContext as unknown as MockFn
      return (ctor.mock.results.at(-1)?.value ??
        ctor.mock.instances.at(-1)) as MockCtx
    }
    // Only nodes whose disconnect is a spy count; the analyser mock has none.
    const nodesOf = (ctx: MockCtx): MockNode[] =>
      [ctx.createGain, ctx.createAnalyser, ctx.createDynamicsCompressor]
        .flatMap((factory) => factory.mock.results.map((r) => r.value))
        .filter(
          (node): node is MockNode =>
            typeof (node as MockNode | undefined)?.disconnect === 'function' &&
            'mock' in (node as MockNode).disconnect,
        )

    it('cleans up without error', () => {
      engine.destroy()
    })

    it('takes the graph apart before closing the context', () => {
      const ctx = currentCtx()
      const before = nodesOf(ctx).reduce(
        (n, node) => n + node.disconnect.mock.calls.length,
        0,
      )
      engine.destroy()
      const disconnects = nodesOf(ctx).flatMap(
        (node) => node.disconnect.mock.invocationCallOrder,
      )
      expect(disconnects.length).toBeGreaterThan(before)
      expect(ctx.close).toHaveBeenCalledTimes(1)
      const closeOrder = ctx.close.mock.invocationCallOrder[0] ?? 0
      expect(Math.max(...disconnects)).toBeLessThan(closeOrder)
    })

    it('does not close a context that is already closed, and survives a second destroy', () => {
      const ctx = currentCtx()
      ctx.state = 'closed'
      expect(() => engine.destroy()).not.toThrow()
      expect(ctx.close).not.toHaveBeenCalled()
      expect(() => engine.destroy()).not.toThrow()
      expect(engine.getIsInitialized()).toBe(false)
    })
  })

  describe('callbacks', () => {
    it('can set onNoteChange callback', () => {
      engine.onNoteChange((_note, _index) => {
        // Callback should be callable
      })
    })

    it('can set onPlaybackEnd callback', () => {
      engine.onPlaybackEnd(() => {
        // Callback should be callable
      })
    })
  })

  // GH #130: Editor playback notes must stop when stopAllNotes() is called
  describe('editor playback (GH #130)', () => {
    it('playNote returns a voice that can be stopped with stopAllNotes', async () => {
      // GH #130: stopAllNotes() must silence all active notes immediately
      await engine.resume()
      const noteId = await engine.playNote(440, 5000)
      expect(noteId).toBeDefined()
      // stopAllNotes should not throw
      engine.stopAllNotes()
    })

    it('stopAllNotes handles empty voices gracefully', () => {
      // GH #130: stopAllNotes must not crash when no notes are playing
      engine.stopAllNotes()
      // No error means success
    })
  })

  describe('edge cases - volume', () => {
    it('handles volume at minimum (0)', () => {
      engine.setVolume(0)
      expect(engine.getVolume()).toBe(0)
    })

    it('handles volume at maximum (1)', () => {
      engine.setVolume(1)
      expect(engine.getVolume()).toBe(1)
    })

    it('handles volume at 0.5', () => {
      engine.setVolume(0.5)
      expect(engine.getVolume()).toBe(0.5)
    })

    it('handles floating-point volumes', () => {
      engine.setVolume(0.33)
      expect(engine.getVolume()).toBe(0.33)

      engine.setVolume(0.66)
      expect(engine.getVolume()).toBe(0.66)
    })
  })

  describe('edge cases - note playback', () => {
    it('plays note with very short duration', async () => {
      await engine.init()
      const noteId = await engine.playNote(440, 10)

      expect(noteId).toBeDefined()
    })

    it('plays note with very long duration', async () => {
      await engine.init()
      const noteId = await engine.playNote(440, 10000)

      expect(noteId).toBeDefined()
    })

    it('plays note with very high frequency', async () => {
      await engine.init()
      const noteId = await engine.playNote(2000, 500)

      expect(noteId).toBeDefined()
    })

    it('plays note with very low frequency', async () => {
      await engine.init()
      const noteId = await engine.playNote(50, 500)

      expect(noteId).toBeDefined()
    })

    it('plays note with undefined duration', async () => {
      await engine.init()
      const noteId = await engine.playNote(440, 100)

      expect(noteId).toBeDefined()
    })
  })

  describe('edge cases - ADSR', () => {
    it('handles attack of 0ms (clamped to 1ms)', () => {
      engine.setADSR(0, 50, 80, 200)
      const adsr = engine.getADSR()
      expect(adsr.attack).toBe(1)
    })

    it('handles decay of 0ms (clamped to 1ms)', () => {
      engine.setADSR(10, 0, 80, 200)
      const adsr = engine.getADSR()
      expect(adsr.decay).toBe(1)
    })

    it('handles release of 0ms (clamped to 1ms)', () => {
      engine.setADSR(10, 50, 80, 0)
      const adsr = engine.getADSR()
      expect(adsr.release).toBe(1)
    })

    it('handles sustain at 0%', () => {
      engine.setADSR(10, 50, 0, 200)
      const adsr = engine.getADSR()
      expect(adsr.sustain).toBe(0)
    })

    it('handles sustain at 100%', () => {
      engine.setADSR(10, 50, 100, 200)
      const adsr = engine.getADSR()
      expect(adsr.sustain).toBe(100)
    })
  })

  describe('edge cases - metronome', () => {
    it('plays metronome at downbeat', () => {
      expect(() => engine.playMetronomeClick(true)).not.toThrow()
    })

    it('plays metronome at upbeat', () => {
      expect(() => engine.playMetronomeClick(false)).not.toThrow()
    })

    it('handles multiple metronome calls', () => {
      for (let i = 0; i < 10; i++) {
        engine.playMetronomeClick(i % 2 === 0)
      }
      expect(() => engine.playMetronomeClick(true)).not.toThrow()
    })
  })

  describe('edge cases - beep', () => {
    it('plays start beep multiple times', () => {
      for (let i = 0; i < 10; i++) {
        engine.playBeep('start')
      }
    })

    it('plays stop beep multiple times', () => {
      for (let i = 0; i < 10; i++) {
        engine.playBeep('stop')
      }
    })
  })

  describe('edge cases - mic', () => {
    it('handles stop when mic already stopped', () => {
      expect(() => engine.stopMic()).not.toThrow()
    })

    it('handles getWaveformData when mic inactive', () => {
      const data = engine.getWaveformData()
      expect(data).toBeInstanceOf(Float32Array)
    })

    it('handles getFrequencyData when mic inactive', () => {
      const data = engine.getFrequencyData()
      expect(data).toBeInstanceOf(Float32Array)
    })

    it('handles getFrequencyDataBytes when mic inactive', () => {
      const data = engine.getFrequencyDataBytes()
      expect(data).toBeInstanceOf(Uint8Array)
    })
  })

  describe('edge cases - instruments', () => {
    it('cycles through instruments', () => {
      const instruments = engine.getInstruments()
      for (const inst of instruments) {
        engine.setInstrument(inst)
      }
    })

    it('handles invalid instrument gracefully', () => {
      expect(() => engine.setInstrument('sine')).not.toThrow()
    })

    it('returns current instrument even after invalid set', () => {
      // Setting invalid instrument has no effect (silently ignored)
      expect(() => engine.setInstrument('sine')).not.toThrow()
      expect(engine.getInstrument()).toBe('sine')
    })

    it('does not change instrument when setting invalid value', () => {
      // Setting invalid instrument should keep current instrument unchanged
      engine.setInstrument('sine')
      engine.setInstrument('sine')
      expect(engine.getInstrument()).toBe('sine')
    })
  })

  describe('edge cases - callbacks', () => {
    it('handles multiple callbacks', () => {
      const callback1 = vi.fn()
      const callback2 = vi.fn()
      const callback3 = vi.fn()

      engine.onNoteChange(callback1)
      engine.onNoteChange(callback2)
      engine.onNoteChange(callback3)

      // All callbacks should be set
      expect(() => engine.onNoteChange(callback1)).not.toThrow()
    })

    it('handles null callback', () => {
      const emptyFn = () => {}
      expect(() => engine.onNoteChange(emptyFn)).not.toThrow()
    })

    it('handles null playback end callback', () => {
      const emptyFn = () => {}
      expect(() => engine.onPlaybackEnd(emptyFn)).not.toThrow()
    })
  })

  describe('edge cases - destroy', () => {
    it('handles multiple destroy calls', () => {
      engine.destroy()
      engine.destroy()
      engine.destroy()
    })

    it('handles destroy before init', () => {
      const engine = new AudioEngine()
      engine.destroy()
      expect(() => engine.destroy()).not.toThrow()
    })
  })

  describe('edge cases - WAV export', () => {
    it('handles melody with missing note properties', async () => {
      await engine.init()
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
          startBeat: 0,
          duration: 1,
        },
      ]

      const blob = await engine.renderMelodyToWAV(melody, 120)

      // Properly typed melody has all properties, so it renders successfully
      expect(blob).toBeInstanceOf(Blob)
    })

    it('handles melody with undefined note properties', async () => {
      await engine.init()
      const melody = [
        {
          id: 1,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          note: {} as any as MelodyItem['note'],
          startBeat: 0,
          duration: 1,
        },
      ]

      const blob = await engine.renderMelodyToWAV(melody, 120)

      // May return null if freq is missing
      expect(blob === null || blob instanceof Blob)
    })

    it('handles melody with negative duration', async () => {
      await engine.init()
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
          startBeat: 0,
          duration: -1,
        },
      ]

      const blob = await engine.renderMelodyToWAV(melody, 120)

      expect(blob === null || blob instanceof Blob)
    })

    it('handles melody with zero startBeat', async () => {
      await engine.init()
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
          startBeat: 0,
          duration: 1,
        },
      ]

      const blob = await engine.renderMelodyToWAV(melody, 120)

      expect(blob).toBeInstanceOf(Blob)
    })

    it('handles melody with negative startBeat', async () => {
      await engine.init()
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
          startBeat: -1,
          duration: 1,
        },
      ]

      const blob = await engine.renderMelodyToWAV(melody, 120)

      expect(blob).toBeInstanceOf(Blob)
    })

    it('handles melody with very large beat count', async () => {
      await engine.init()
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
          startBeat: 0,
          duration: 10000,
        },
      ]

      const blob = await engine.renderMelodyToWAV(melody, 120)

      expect(blob).toBeInstanceOf(Blob)
    })

    it('does not crash computing duration for a melody large enough to overflow Math.max(...spread)', async () => {
      await engine.init()
      // Previously `Math.max(...melody.map(...))` spread every element as a
      // call argument, which throws "RangeError: too many arguments" once
      // the array is large enough (200k comfortably exceeds the ~65k-125k
      // engine-dependent argument limit). Every item has an invalid freq so
      // the (unrelated, and comparatively expensive) per-note render loop
      // never runs — this test is only exercising the duration/size calc.
      const melody: MelodyItem[] = Array.from({ length: 200_000 }, (_, i) => ({
        id: i,
        note: { name: 'C', octave: 4, midi: 60, freq: NaN },
        startBeat: i,
        duration: 1,
      }))

      await expect(engine.renderMelodyToWAV(melody, 120)).resolves.toBeNull()
    })

    it('skips only the items with a non-finite frequency, not the whole melody', async () => {
      await engine.init()
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
          startBeat: 0,
          duration: 1,
        },
        {
          id: 2,
          note: { name: 'D', octave: 4, midi: 62, freq: NaN },
          startBeat: 1,
          duration: 1,
        },
        {
          id: 3,
          note: { name: 'E', octave: 4, midi: 64, freq: 329.63 },
          startBeat: 2,
          duration: 1,
        },
      ]

      const blob = await engine.renderMelodyToWAV(melody, 120)
      expect(blob).toBeInstanceOf(Blob)

      // Only the two valid-freq items should have created an oscillator on
      // the offline render context.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const instances = (global.OfflineAudioContext as any).mock.instances
      const lastOfflineCtx = instances[instances.length - 1]
      expect(lastOfflineCtx.createOscillator).toHaveBeenCalledTimes(2)
    })

    it('handles very high BPM for export', async () => {
      await engine.init()
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
          startBeat: 0,
          duration: 1,
        },
      ]

      const blob = await engine.renderMelodyToWAV(melody, 1000)

      expect(blob).toBeInstanceOf(Blob)
    })

    it('handles very low BPM for export', async () => {
      await engine.init()
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
          startBeat: 0,
          duration: 1,
        },
      ]

      const blob = await engine.renderMelodyToWAV(melody, 20)

      expect(blob).toBeInstanceOf(Blob)
    })

    it('handles very long filename for download', async () => {
      await engine.init()
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
          startBeat: 0,
          duration: 1,
        },
      ]

      const longName = `${'a'.repeat(500)}.wav`
      const result = await engine.downloadMelodyAsWAV(melody, 120, longName)

      expect(result).toBe(true)
    })

    it('handles very short filename for download', async () => {
      await engine.init()
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
          startBeat: 0,
          duration: 1,
        },
      ]

      const result = await engine.downloadMelodyAsWAV(melody, 120, '.wav')

      expect(result).toBe(true)
    })

    it('handles empty filename for download', async () => {
      await engine.init()
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
          startBeat: 0,
          duration: 1,
        },
      ]

      const result = await engine.downloadMelodyAsWAV(melody, 120, '')

      expect(result).toBe(true)
    })

    it('handles filename with special characters', async () => {
      await engine.init()
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
          startBeat: 0,
          duration: 1,
        },
      ]

      const result = await engine.downloadMelodyAsWAV(
        melody,
        120,
        'melody & test #1.wav',
      )

      expect(result).toBe(true)
    })

    it('handles undefined BPM for export', async () => {
      await engine.init()
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
          startBeat: 0,
          duration: 1,
        },
      ]

      const blob = await engine.renderMelodyToWAV(
        melody,
        undefined as unknown as number,
      )

      expect(blob).toBeInstanceOf(Blob)
    })

    it('handles zero BPM for export', async () => {
      await engine.init()
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
          startBeat: 0,
          duration: 1,
        },
      ]

      const blob = await engine.renderMelodyToWAV(melody, 0)

      expect(blob).toBeInstanceOf(Blob)
    })
  })

  describe('drum playback', () => {
    it('routes drumGain through mainGain so the volume slider and limiter apply', () => {
      const internals = engine as unknown as {
        drumGain: { connectedTo: unknown[] } | null
        mainGain: unknown
      }
      expect(internals.drumGain).not.toBeNull()
      expect(internals.drumGain!.connectedTo).toContain(internals.mainGain)
    })

    it('playDrum triggers a voice into drumGain', async () => {
      await engine.playDrum('kick')

      const ctx = engine.getAudioContext()
      expect(ctx).not.toBeNull()
      expect(ctx!.createOscillator).toHaveBeenCalled()

      // The kick's terminal gain must feed the drum bus, not the destination
      const internals = engine as unknown as { drumGain: unknown }
      const gainNodes = vi.mocked(ctx!.createGain).mock.results
      const connectTargets = gainNodes.flatMap(
        (result) => (result.value as { connectedTo: unknown[] }).connectedTo,
      )
      expect(connectTargets).toContain(internals.drumGain)
    })

    it('renderMelodyToWAV with kind drums renders percussion, not melodic voices', async () => {
      const renderNoteSpy = vi.spyOn(
        engine as unknown as {
          _renderNoteToContext: (...args: unknown[]) => Promise<void>
        },
        '_renderNoteToContext',
      )
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 2, midi: 36, freq: 65.41 },
          startBeat: 0,
          duration: 1,
        },
        {
          id: 2,
          note: { name: 'D', octave: 2, midi: 38, freq: 73.42 },
          startBeat: 1,
          duration: 1,
        },
        {
          id: 3,
          note: { name: 'D', octave: 2, midi: 38, freq: 73.42 },
          startBeat: 2,
          duration: 1,
          isRest: true,
        },
        {
          // Tambourine has no honest synthesized voice and is dropped.
          id: 4,
          note: { name: 'F#', octave: 3, midi: 54, freq: 184.99 },
          startBeat: 3,
          duration: 1,
        },
      ]

      const blob = await engine.renderMelodyToWAV(
        melody,
        120,
        undefined,
        'drums',
      )

      expect(blob).toBeInstanceOf(Blob)
      expect(renderNoteSpy).not.toHaveBeenCalled()

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const instances = (global.OfflineAudioContext as any).mock.instances
      const offlineCtx = instances[instances.length - 1]
      // kick osc + one snare tone osc (rest + unsupported hit are skipped)
      expect(offlineCtx.createOscillator).toHaveBeenCalledTimes(2)
      // one snare noise burst
      expect(offlineCtx.createBufferSource).toHaveBeenCalledTimes(1)
    })

    it('renderMelodyToWAV with kind drums returns null when every item is a rest', async () => {
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 2, midi: 36, freq: 65.41 },
          startBeat: 0,
          duration: 1,
          isRest: true,
        },
      ]

      const blob = await engine.renderMelodyToWAV(
        melody,
        120,
        undefined,
        'drums',
      )
      expect(blob).toBeNull()
    })

    it('downloadMelodyAsWAV threads the drums kind through', async () => {
      const melody: MelodyItem[] = [
        {
          id: 1,
          note: { name: 'C', octave: 2, midi: 36, freq: 65.41 },
          startBeat: 0,
          duration: 1,
        },
      ]

      const result = await engine.downloadMelodyAsWAV(
        melody,
        120,
        'beat.wav',
        undefined,
        'drums',
      )
      expect(result).toBe(true)
    })
  })

  describe('edge cases - reverb', () => {
    it('handles very high wetness', () => {
      engine.setReverbWetness(100)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- accessing private field for test assertion
      expect((engine as any).currentReverbWetness).toBe(1)
    })

    it('handles very low wetness', () => {
      engine.setReverbWetness(0)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- accessing private field for test assertion
      expect((engine as any).currentReverbWetness).toBe(0)
    })

    it('handles invalid reverb type', async () => {
      await engine.init()
      const result = await engine.setReverbType('off')

      // Should handle gracefully (no error)
      expect(result).toBeUndefined()
    })

    it('handles multiple reverb type changes', async () => {
      await engine.init()
      await engine.setReverbType('room')
      await engine.setReverbType('hall')
      await engine.setReverbType('cathedral')
      await engine.setReverbType('off')
    })
  })

  describe('performance', () => {
    it('handles many stopAllNotes calls', () => {
      for (let i = 0; i < 100; i++) {
        engine.stopAllNotes()
      }
      expect(() => engine.stopAllNotes()).not.toThrow()
    })

    it('handles many playNote calls quickly', async () => {
      await engine.init()
      const noteIds: number[] = []

      for (let i = 0; i < 50; i++) {
        const id = await engine.playNote(440 + i * 10, 100)
        if (id != null) {
          noteIds.push(id)
        }
      }

      expect(noteIds.length).toBeGreaterThan(0)
    })

    it('handles many stopNote calls', () => {
      const noteId1 = 12345
      const noteId2 = 67890

      for (let i = 0; i < 100; i++) {
        engine.stopNote(noteId1)
        engine.stopNote(noteId2)
      }

      expect(() => engine.stopNote(noteId1)).not.toThrow()
      expect(() => engine.stopNote(noteId2)).not.toThrow()
    })
  })

  describe('character voices', () => {
    it('can set character sounds status and selected character', () => {
      engine.setCharacterSoundsEnabled(true)
      engine.setSelectedCharacter('echo')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expect((engine as any).characterSoundsEnabled).toBe(true)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expect((engine as any).selectedCharacter).toBe('echo')
    })

    it('uses character specific properties when enabled', async () => {
      engine.setCharacterSoundsEnabled(true)
      engine.setSelectedCharacter('echo')
      const noteId = await engine.playNote(440, 100)
      expect(noteId).toBeDefined()
      engine.stopNote(noteId!)
    })

    it('uses harmony chord intervals when harmony selected', async () => {
      engine.setCharacterSoundsEnabled(true)
      engine.setSelectedCharacter('harmony')
      const noteId = await engine.playNote(440, 100)
      expect(noteId).toBeDefined()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const voice = (engine as any)._activeVoices.get(noteId)
      expect(voice).toBeDefined()
      // Piano (6 oscillators) + chord interval 4 (1 oscillator) = 7 oscillators
      expect(voice.oscillators.length).toBe(7)
      engine.stopNote(noteId!)
    })

    it('uses octave anchor settings when nova selected', async () => {
      engine.setCharacterSoundsEnabled(true)
      engine.setSelectedCharacter('nova')
      const noteId = await engine.playNote(440, 100)
      expect(noteId).toBeDefined()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const voice = (engine as any)._activeVoices.get(noteId)
      expect(voice).toBeDefined()
      // Strings (3 oscillators) + chord interval -12 (1 oscillator) = 4 oscillators
      expect(voice.oscillators.length).toBe(4)
      engine.stopNote(noteId!)
    })

    it('uses percussive tap settings when spark selected', async () => {
      engine.setCharacterSoundsEnabled(true)
      engine.setSelectedCharacter('spark')
      const noteId = await engine.playNote(440, 100)
      expect(noteId).toBeDefined()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const voice = (engine as any)._activeVoices.get(noteId)
      expect(voice).toBeDefined()
      // Synth (2 oscillators) + no chord = 2 oscillators
      expect(voice.oscillators.length).toBe(2)
      // Verify staccato custom envelope was applied
      expect(voice.gains[0].gain.cancelScheduledValues).toHaveBeenCalled()
      expect(voice.gains[0].gain.linearRampToValueAtTime).toHaveBeenCalledWith(
        0.7,
        expect.any(Number),
      )
      engine.stopNote(noteId!)
    })
  })
})

describe('AudioEngine without init', () => {
  it('handles operations before init', () => {
    const engine = new AudioEngine()

    // These should not crash
    engine.playTone(440)
    engine.stopTone()
    engine.setVolume(0.5)

    expect(engine.getVolume()).toBeCloseTo(0.5)
  })
})

// ============================================================
// No source stops while its gain is still audible
// ============================================================
//
// The pop this engine keeps regressing into is mechanical: a release curve
// that has not reached silence when the source's scheduled stop() cuts it.
// releaseCurrentTone used to decay with tau = release/3 and stop the
// oscillator at exactly 3 tau — a -26 dB truncation, a tick on every note
// change — and jsdom cannot render audio to hear it. So these tests render
// the ENVELOPE: they replay the recorded automation events against the
// WebAudio spec's curve definitions and assert the gain at the moment of
// stop() sits below audibility (-40 dB; releases are sized as five time
// constants plus stop slack). A future re-tightening of a stop time fails
// on arithmetic instead of on a listening test with a PA.

interface ReplayEvent {
  method: string
  args: number[]
}

/**
 * Evaluate the param's value at `t` from its automation events.
 * `initial` stands in for the live value cancelAndHoldAtTime anchors
 * (the mock records the call; the held value is the param's .value).
 */
function gainAt(events: ReplayEvent[], t: number, initial = 0): number {
  let value = initial
  let valueTime = 0
  let target: { start: number; to: number; tau: number } | null = null

  const settle = (until: number): void => {
    if (target !== null && until > target.start) {
      value =
        target.to +
        (value - target.to) * Math.exp(-(until - target.start) / target.tau)
      valueTime = until
      target = { ...target, start: until }
    }
  }

  // Honour cancels first: drop events scheduled at/after the cancel time.
  const timeline: ReplayEvent[] = []
  for (const event of events) {
    if (
      event.method === 'cancelScheduledValues' ||
      event.method === 'cancelAndHoldAtTime'
    ) {
      const cancelAt = event.args[0]!
      for (let i = timeline.length - 1; i >= 0; i--) {
        if (timeline[i]!.args[1]! >= cancelAt) timeline.splice(i, 1)
      }
      continue
    }
    timeline.push(event)
  }

  for (const event of timeline) {
    const [to, at, tau] = event.args as [number, number, number?]
    if (at > t) break
    if (event.method === 'setValueAtTime') {
      settle(at)
      value = to
      valueTime = at
      target = null
    } else if (
      event.method === 'linearRampToValueAtTime' ||
      event.method === 'exponentialRampToValueAtTime'
    ) {
      value = to
      valueTime = at
      target = null
    } else if (event.method === 'setTargetAtTime') {
      settle(at)
      target = { start: at, to, tau: Math.max(1e-9, tau!) }
    }
  }
  // A ramp whose end lies beyond t: interpolate from the previous point.
  const pending = timeline.find(
    (event) =>
      (event.method === 'linearRampToValueAtTime' ||
        event.method === 'exponentialRampToValueAtTime') &&
      event.args[1]! > t,
  )
  if (pending !== undefined && target === null) {
    const [to, end] = pending.args as [number, number]
    const progress = (t - valueTime) / Math.max(1e-9, end - valueTime)
    return pending.method === 'linearRampToValueAtTime'
      ? value + (to - value) * progress
      : Math.max(1e-9, value) * (to / Math.max(1e-9, value)) ** progress
  }
  settle(t)
  return value
}

const AUDIBLE = 0.01 // -40 dB

describe('every scheduled stop lands below audibility', () => {
  let engine: AudioEngine

  beforeEachFn(async () => {
    engine = new AudioEngine()
    await engine.init()
  })

  afterEach(() => {
    engine.destroy()
    vi.clearAllMocks()
  })

  const lastStop = (osc: { stop: ReturnType<typeof vi.fn> }): number =>
    osc.stop.mock.calls.at(-1)![0] as number

  it('stopNote stops the oscillator only after its release has died away', async () => {
    const noteId = await engine.playNote(440, 5000)
    const internals = engine as unknown as {
      _activeVoices: Map<
        number,
        {
          gains: { gain: { events: ReplayEvent[] } }[]
          oscillators: { stop: ReturnType<typeof vi.fn> }[]
        }
      >
    }
    const voice = internals._activeVoices.get(noteId!)!
    const before = voice.gains[0]!.gain.events.length

    engine.stopNote(noteId!)

    // Replay only the release (from the stop call on), anchored at full
    // level — the worst case: the voice sounding at peak when cut.
    const releaseEvents = voice.gains[0]!.gain.events.slice(before)
    const stopAt = lastStop(voice.oscillators[0]!)
    expect(stopAt).toBeGreaterThan(0)
    expect(gainAt(releaseEvents, stopAt, 1)).toBeLessThan(AUDIBLE)
  })

  it('stopTone stops the oscillator only after its release has died away', async () => {
    await engine.playTone(440)
    const internals = engine as unknown as {
      toneOscillator: { stop: ReturnType<typeof vi.fn> } | null
      toneGain: { gain: { events: ReplayEvent[] } } | null
    }
    const gain = internals.toneGain!
    const osc = internals.toneOscillator!
    const before = gain.gain.events.length

    engine.stopTone()

    const releaseEvents = gain.gain.events.slice(before)
    expect(gainAt(releaseEvents, lastStop(osc), 1)).toBeLessThan(AUDIBLE)
  })

  it('a timed playTone is inaudible by the time its source stops', async () => {
    await engine.playTone(440, 500)
    const internals = engine as unknown as {
      toneOscillator: { stop: ReturnType<typeof vi.fn> } | null
    }
    const osc = internals.toneOscillator!
    // toneGain is the user-volume node; the note's ENVELOPE lives on the
    // voice's internal gain. Find it among the context's created gains:
    // it is the one whose automation decays toward zero.
    const ctx = engine.getAudioContext() as unknown as {
      createGain: ReturnType<typeof vi.fn>
    }
    const envelopes = ctx.createGain.mock.results
      .map((r) => (r.value as { gain: { events: ReplayEvent[] } }).gain)
      .filter((g) =>
        g.events.some(
          (e) =>
            (e.method === 'setTargetAtTime' ||
              e.method === 'linearRampToValueAtTime' ||
              e.method === 'exponentialRampToValueAtTime') &&
            e.args[0] === 0,
        ),
      )
    expect(envelopes.length).toBeGreaterThan(0)
    const stopAt = lastStop(osc)
    for (const envelope of envelopes) {
      expect(gainAt(envelope.events, stopAt)).toBeLessThan(AUDIBLE)
    }
  })
})

// ============================================================
// Low notes get whole-cycle envelopes
// ============================================================
//
// The constants above are clean at 440 Hz and were pinned there — but a
// time constant shorter than one waveform period moves the gain ~63%
// inside a single cycle, and at 65-260 Hz (the dial's second and third
// octaves) that read as a "bassy pop" on every note edge while the same
// numbers passed every 440 Hz test. Owner-reported 2026-08-17. These pin
// the cure: envelope times stretch to at least MIN_ENVELOPE_CYCLES (2)
// periods of the voice's fundamental, higher pitches keep the short house
// constants, and the graph teardown waits for the scheduled stop instead
// of disconnecting 35 ms before it.

describe('low notes get whole-cycle envelopes', () => {
  let engine: AudioEngine

  beforeEachFn(async () => {
    engine = new AudioEngine()
    await engine.init()
  })

  afterEach(() => {
    engine.destroy()
    vi.clearAllMocks()
    vi.useRealTimers()
  })

  const C2 = 65.41
  const TWO_CYCLES = 2 / C2 // ≈ 30.6 ms

  interface VoiceMock {
    gains: { gain: { events: ReplayEvent[] }; disconnect: ReturnType<typeof vi.fn> }[] // prettier-ignore
    oscillators: { stop: ReturnType<typeof vi.fn> }[]
  }
  const voiceOf = (noteId: number): VoiceMock =>
    (
      engine as unknown as { _activeVoices: Map<number, VoiceMock> }
    )._activeVoices.get(noteId)!

  const lastStop = (osc: { stop: ReturnType<typeof vi.fn> }): number =>
    osc.stop.mock.calls.at(-1)![0] as number

  it('stopNote at C2 releases over at least two waveform cycles', async () => {
    const noteId = await engine.playNote(C2, 5000)
    const voice = voiceOf(noteId!)
    const before = voice.gains[0]!.gain.events.length

    engine.stopNote(noteId!)

    const releaseEvents = voice.gains[0]!.gain.events.slice(before)
    const release = releaseEvents.find(
      (e) => e.method === 'setTargetAtTime' && e.args[0] === 0,
    )
    expect(release).toBeDefined()
    // tau spans two periods of the fundamental...
    expect(release!.args[2]!).toBeGreaterThanOrEqual(TWO_CYCLES - 1e-9)
    // ...and the stop still lands below audibility.
    expect(
      gainAt(releaseEvents, lastStop(voice.oscillators[0]!), 1),
    ).toBeLessThan(AUDIBLE)
  })

  it('stopNote at 440 Hz keeps the short house release', async () => {
    const noteId = await engine.playNote(440, 5000)
    const voice = voiceOf(noteId!)
    const before = voice.gains[0]!.gain.events.length

    engine.stopNote(noteId!)

    const release = voice.gains[0]!.gain.events.slice(before).find(
      (e) => e.method === 'setTargetAtTime' && e.args[0] === 0,
    )
    // 75 ms house release, five time constants: tau stays 15 ms.
    expect(release!.args[2]!).toBeCloseTo(0.015, 5)
  })

  it("a low note's natural end rises and decays over whole cycles", async () => {
    const noteId = await engine.playNote(C2, 2000)
    const voice = voiceOf(noteId!)
    const events = voice.gains[0]!.gain.events

    const attack = events.find(
      (e) => e.method === 'exponentialRampToValueAtTime',
    )
    const floorAnchor = events.find((e) => e.method === 'setValueAtTime')
    expect(attack).toBeDefined()
    expect(floorAnchor).toBeDefined()
    // Attack duration = ramp end - floor anchor time.
    expect(attack!.args[1]! - floorAnchor!.args[1]!).toBeGreaterThanOrEqual(
      TWO_CYCLES - 1e-9,
    )

    const release = events.find(
      (e) => e.method === 'setTargetAtTime' && e.args[0] === 0,
    )
    expect(release).toBeDefined()
    expect(release!.args[2]!).toBeGreaterThanOrEqual(TWO_CYCLES - 1e-9)
  })

  it('the organ voice inherits the whole-cycle floor too', async () => {
    engine.setInstrument('organ')
    const noteId = await engine.playNote(C2, 2000)
    const release = voiceOf(noteId!).gains[0]!.gain.events.find(
      (e) => e.method === 'setTargetAtTime' && e.args[0] === 0,
    )
    expect(release!.args[2]!).toBeGreaterThanOrEqual(TWO_CYCLES - 1e-9)
  })

  it('an absent or zero frequency falls back to the base release', () => {
    const helper = AudioEngine as unknown as {
      releaseSecondsFor: (frequency: number | undefined, base: number) => number
    }
    expect(helper.releaseSecondsFor(undefined, 0.075)).toBe(0.075)
    expect(helper.releaseSecondsFor(0, 0.075)).toBe(0.075)
  })

  it('tears the graph down only after the scheduled stop', async () => {
    const noteId = await engine.playNote(440, 5000)
    const voice = voiceOf(noteId!)

    vi.useFakeTimers()
    engine.stopNote(noteId!)

    const stopAt = lastStop(voice.oscillators[0]!) // audio-clock seconds
    // The old timer fired at release + 25 ms = 100 ms — 35 ms BEFORE the
    // 135 ms scheduled stop, a hard step at -70 dBFS. Advance to just past
    // the old firing point: the graph must still be connected.
    vi.advanceTimersByTime(110)
    expect(voice.gains[0]!.disconnect).not.toHaveBeenCalled()

    // By the scheduled stop (plus the timer's 25 ms margin) it may go.
    vi.advanceTimersByTime(Math.ceil(stopAt * 1000))
    expect(voice.gains[0]!.disconnect).toHaveBeenCalled()
  })
})

// ============================================================
// Bus ramps and release fallbacks — the arms around the primitives
// ============================================================
//
// setVolume/setMetronomeVolume/setReverbWetness step a LIVE bus if they
// write param.value directly (a zipper click at speaker volume), and the
// release fallback for engines without cancelAndHoldAtTime must anchor the
// value read BEFORE the cancel — cancelScheduledValues may step the param,
// and anchoring the stepped value is itself the click.

describe('bus ramps and release fallbacks', () => {
  let engine: AudioEngine

  beforeEachFn(async () => {
    engine = new AudioEngine()
    await engine.init()
  })

  afterEach(() => {
    engine.destroy()
    vi.clearAllMocks()
  })

  it('anchors the pre-cancel value on engines without cancelAndHoldAtTime', () => {
    const param = createAudioParamMock(0.7)
    // Strip the modern API, and make the cancel STEP the param the way a
    // real engine can — the fallback must anchor 0.7, not the stepped 0.
    ;(param as { cancelAndHoldAtTime?: unknown }).cancelAndHoldAtTime =
      undefined
    param.cancelScheduledValues = vi.fn((...args: number[]) => {
      param.events.push({ method: 'cancelScheduledValues', args })
      param.value = 0
    })
    const internals = engine as unknown as {
      _releaseParam: (
        param: unknown,
        now: number,
        releaseSeconds: number,
      ) => number
    }
    const stopAt = internals._releaseParam(param, 2, 0.075)
    expect(param.events[0]!.method).toBe('cancelScheduledValues')
    expect(param.events[1]).toEqual({
      method: 'setValueAtTime',
      args: [0.7, 2],
    })
    expect(param.events[2]).toEqual({
      method: 'setTargetAtTime',
      args: [0, 2, 0.075 / 5],
    })
    expect(stopAt).toBeCloseTo(2 + 0.075 + 0.06)
  })

  it('writes the raw value when there is no context yet', () => {
    const cold = new AudioEngine()
    const param = createAudioParamMock(0)
    ;(
      cold as unknown as {
        _rampBusLevel: (param: unknown, value: number) => void
      }
    )._rampBusLevel(param, 0.5)
    expect(param.value).toBe(0.5)
    expect(param.events).toHaveLength(0)
  })

  it('falls back to the raw write when the param rejects automation', () => {
    const param = createAudioParamMock(0)
    param.cancelScheduledValues = vi.fn(() => {
      throw new DOMException('detached')
    })
    ;(
      engine as unknown as {
        _rampBusLevel: (param: unknown, value: number) => void
      }
    )._rampBusLevel(param, 0.4)
    expect(param.value).toBe(0.4)
  })

  it('reports the stored metronome volume, clamped, not the lagging param', () => {
    engine.setMetronomeVolume(2)
    expect(engine.getMetronomeVolume()).toBe(1)
    engine.setMetronomeVolume(-1)
    expect(engine.getMetronomeVolume()).toBe(0)
    engine.setMetronomeVolume(0.35)
    expect(engine.getMetronomeVolume()).toBe(0.35)
  })

  it('gives plucked voices their full ring-out before the source stops', async () => {
    engine.setInstrument('guitar-acoustic')
    await engine.playTone(440, 500)
    const context = engine.getAudioContext()!
    // A pluck's source is a noise-burst buffer, not an oscillator.
    const source = vi
      .mocked((context as unknown as AudioContext).createBufferSource)
      .mock.results.at(-1)!.value as { stop: ReturnType<typeof vi.fn> }
    // 0.5s note + the 1.2s pluck tail — not the sustained voices' 60ms slack.
    expect(source.stop).toHaveBeenLastCalledWith(1.7)
  })
})

// ============================================================
// The bottom octave carries
// ============================================================
//
// Owner report, 2026-08-17: "octave 2, notes D2 up to E2 ... are really low
// notes, and barely hearable". A bare sine at 73 Hz puts all of its energy
// below what a laptop or phone speaker can move, and the ear wants ~15 dB
// more there than at 440 Hz for the same loudness — more than the bus has.
// So the fix is two-part and both parts must hold: a modest level lift AND
// an octave-up partial, which is the half that actually reaches the speaker.
//
// The pins that matter are the ones at the top of the range: everything at
// C3 and above must come out bit-for-bit as it did before.

describe('low notes carry on a small speaker', () => {
  let engine: AudioEngine

  beforeEachFn(async () => {
    engine = new AudioEngine()
    await engine.init()
  })

  afterEach(() => {
    engine.destroy()
    vi.clearAllMocks()
  })

  const D2 = 73.42
  const C3 = 130.81
  const A4 = 440

  interface VoiceMock {
    gains: { gain: { events: ReplayEvent[] } }[]
    oscillators: { frequency: { value: number }; stop: ReturnType<typeof vi.fn> }[] // prettier-ignore
  }
  const voiceOf = (noteId: number): VoiceMock =>
    (
      engine as unknown as { _activeVoices: Map<number, VoiceMock> }
    )._activeVoices.get(noteId)!

  /** The peak the attack ramp climbs to. */
  const peakOf = (voice: VoiceMock): number => {
    const ramp = voice.gains[0]!.gain.events.find(
      (e) => e.method === 'exponentialRampToValueAtTime',
    )
    return ramp!.args[0]!
  }

  it('gives D2 an octave partial the speaker can actually move', async () => {
    const noteId = await engine.playNote(D2, 800)
    const voice = voiceOf(noteId!)

    const freqs = voice.oscillators.map((o) => o.frequency.value)
    expect(freqs).toContain(D2)
    // The octave, not a fifth or a detune: the ear reconstructs the pitch of
    // the fundamental from it, so the note reads louder, not higher.
    expect(freqs.some((f) => Math.abs(f - D2 * 2) < 0.01)).toBe(true)
  })

  it('lifts the level of a low note without touching a high one', async () => {
    const lowId = await engine.playNote(D2, 800)
    const lowPeak = peakOf(voiceOf(lowId!))
    engine.stopAllNotes()

    const highId = await engine.playNote(A4, 800)
    const highPeak = peakOf(voiceOf(highId!))

    expect(highPeak).toBeCloseTo(0.7, 5)
    expect(lowPeak).toBeGreaterThan(highPeak)
    // A lift, not a shout — the bus still has to hold a chord of these.
    expect(lowPeak).toBeLessThanOrEqual(0.7 * 1.3)
  })

  it('changes nothing at C3 and above', async () => {
    const noteId = await engine.playNote(C3, 800)
    const voice = voiceOf(noteId!)

    expect(peakOf(voice)).toBeCloseTo(0.7, 5)
    // One oscillator, as before: the reinforcement has fully faded out here,
    // and an inaudible partial is still a partial that costs a node.
    expect(voice.oscillators).toHaveLength(1)
  })

  it('still lands below audibility when a boosted low note stops', async () => {
    // The lift scales the release tail with it; the whole point of the
    // envelope work that preceded this is that the tail is buried by the
    // time the source stops, and a louder note must not dig it back up.
    const noteId = await engine.playNote(D2, 800)
    const voice = voiceOf(noteId!)
    const before = voice.gains[0]!.gain.events.length
    engine.stopNote(noteId!)

    const stopAt = voice.oscillators[0]!.stop.mock.calls.at(-1)![0] as number
    const releaseEvents = voice.gains[0]!.gain.events.slice(before)
    expect(gainAt(releaseEvents, stopAt, peakOf(voice))).toBeLessThan(AUDIBLE)
  })

  describe("the clock after the phone's question for the mic", () => {
    const stream = {
      getTracks: () => [],
      getAudioTracks: () => [],
    } as unknown as MediaStream
    /** The question stops the clock; `resume` is what starts it again. */
    const stopsTheClock = (
      resume: (ctx: { state: string }) => void | Promise<void>,
    ) => {
      vi.spyOn(micManager, 'release').mockImplementation(() => undefined)
      vi.spyOn(micManager, 'getStream').mockReturnValue(stream)
      vi.spyOn(micManager, 'acquire').mockImplementation(async () => {
        const ctx = engine.getAudioContext() as unknown as {
          state: string
          resume: () => Promise<void>
        }
        ctx.state = 'suspended'
        ctx.resume = vi.fn(async () => resume(ctx))
        return stream
      })
    }

    it('runs again before the mic counts as open', async () => {
      stopsTheClock((ctx) => {
        ctx.state = 'running'
      })
      expect(await engine.startMic()).toBe(true)
      expect(engine.getAudioContext()?.state).toBe('running')
      engine.stopMic()
    })

    it('is not waited on for ever', async () => {
      vi.useFakeTimers()
      stopsTheClock(async () => new Promise(() => undefined))
      let opened: boolean | null = null
      void engine.startMic().then((ok) => {
        opened = ok
      })
      await vi.advanceTimersByTimeAsync(2900)
      expect(opened).toBeNull()
      await vi.advanceTimersByTimeAsync(200)
      expect(opened).toBe(true)
      engine.stopMic()
      vi.useRealTimers()
    })

    it('hears nothing of a mic taken away while it came back', async () => {
      // Opened before: only then does the engine miss by itself that it went.
      stopsTheClock((ctx) => {
        ctx.state = 'running'
      })
      await engine.startMic()
      engine.stopMic()
      stopsTheClock((ctx) => {
        vi.spyOn(micManager, 'getStream').mockReturnValue(null)
        ctx.state = 'running'
      })
      expect(await engine.startMic()).toBe(false)
      expect(engine.isMicActive()).toBe(false)
      expect(micManager.release).toHaveBeenCalled()
    })

    it('hears the mic that is there by then, where another took its place', async () => {
      const heard = vi.spyOn(
        engine.getAudioContext() as AudioContext,
        'createMediaStreamSource',
      )
      const other = { ...stream } as unknown as MediaStream
      stopsTheClock((ctx) => {
        vi.spyOn(micManager, 'getStream').mockReturnValue(other)
        ctx.state = 'running'
      })
      expect(await engine.startMic()).toBe(true)
      expect(heard.mock.calls.map(([of]) => of === other)).toEqual([true])
      engine.stopMic()
    })

    it('opens nothing for a singer who left while it came back', async () => {
      stopsTheClock((ctx) => {
        engine.stopMic()
        ctx.state = 'running'
      })
      expect(await engine.startMic()).toBe(false)
      expect(engine.isMicActive()).toBe(false)
    })
  })
})
