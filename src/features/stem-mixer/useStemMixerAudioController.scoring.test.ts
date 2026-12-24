// ============================================================
// StemMixer: what the mixer reads while a singer is scored
// ============================================================
//
// Two things a singer has no part in used to decide whether there was a score:
//
// - The device. A phone that reports four cores, which is what an iPhone
//   does, read its microphone 15 times a second. The judge of a run is made
//   for 30 (whose-voice.ts).
// - The guide. The song's pitch was read after the vocal's volume control, so
//   a singer who turned the artist off, as karaoke is sung, had nothing to be
//   judged against.
//
// The sound here is real as far as it goes: sources, gains and analysers carry
// samples, and the mixer's own detector reads them.

import { createSignal, untrack } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as DeviceTier from '@/lib/device-tier'
import type { AudioHarness, FakeStemTrack, } from '@/tests/helpers/stem-mixer-audio-harness'
import { createAudioHarness, SONG_SECONDS, stemTrack, } from '@/tests/helpers/stem-mixer-audio-harness'
import type { StemMixerAudioDeps } from './useStemMixerAudioController'

vi.mock('@/lib/audio-unlock', () => ({
  installAudioUnlock: () => () => undefined,
  unlockAudio: () => undefined,
  unlockForPlayback: (ensure: () => AudioContext | null) => ensure(),
}))

/** Four cores: drawing capped at 45 a second, analysis at 24. */
vi.mock('@/lib/device-tier', async (importOriginal) => ({
  ...(await importOriginal<typeof DeviceTier>()),
  presentationFps: () => 45,
  analysisFps: () => 24,
}))

/** What the artist sings, and all the microphone hears. */
const ARTIST_HZ = 220
const SAMPLE_RATE = 48_000

/** A phone's song, which plays from its file a second at a time. */
vi.mock('./stem-stream-source', () => ({
  canStreamStems: () => true,
  readStemShape: async () => null,
  openStemStream: async () => ({
    sampleRate: SAMPLE_RATE,
    channelCount: 1,
    durationSeconds: SONG_SECONDS,
    chunks: async function* (fromSeconds: number) {
      for (let at = fromSeconds; at < SONG_SECONDS; at++) {
        yield { buffer: aSecond(), timestamp: at }
      }
    },
    dispose: () => undefined,
  }),
}))
const aSecond = (): AudioBuffer => {
  const samples = new Float32Array(SAMPLE_RATE)
  return {
    duration: 1,
    length: SAMPLE_RATE,
    numberOfChannels: 1,
    sampleRate: SAMPLE_RATE,
    getChannelData: () => samples,
    copyToChannel: () => undefined,
  } as unknown as AudioBuffer
}

/** A piece of the audio graph: what is connected to it, times its gain. */
class Sounding {
  readonly inputs = new Set<Sounding>()
  constructor(private readonly own: (at: number, heard: number) => number) {}
  connect(to: unknown): void {
    if (to instanceof Sounding) to.inputs.add(this)
  }
  disconnect(): void {}
  sample(at: number): number {
    let heard = 0
    for (const input of this.inputs) heard += input.sample(at)
    return this.own(at, heard)
  }
}

/** Gives the rig's silent context a voice: every source sings ARTIST_HZ. */
function giveItSound(context: AudioHarness['context']): void {
  const audible = context as unknown as Record<string, () => unknown>
  audible.createGain = () => {
    const set = (value: number): void => {
      gain.value = value
    }
    const gain = {
      value: 1,
      setValueAtTime: set,
      linearRampToValueAtTime: set,
      setTargetAtTime: set,
      cancelScheduledValues: () => undefined,
    }
    return Object.assign(new Sounding((_, heard) => heard * gain.value), {
      gain,
    })
  }
  audible.createBufferSource = () =>
    Object.assign(
      new Sounding((at) => 0.4 * Math.sin(2 * Math.PI * ARTIST_HZ * at)),
      {
        buffer: null,
        playbackRate: { value: 1 },
        onended: null,
        start: () => void starts++,
        stop: () => undefined,
      },
    )
  audible.createBuffer = aSecond
  audible.createAnalyser = () => {
    const analyser = Object.assign(new Sounding((_, heard) => heard), {
      fftSize: 2048,
      smoothingTimeConstant: 0,
      getFloatTimeDomainData: (into: Float32Array) => {
        for (let i = 0; i < into.length; i++) {
          const back = (into.length - 1 - i) / SAMPLE_RATE
          into[i] = analyser.sample(context.currentTime - back)
        }
      },
    })
    return analyser
  }
}

interface Moment {
  time: number
  ref: number
  mic: number
}

let active: AudioHarness | null = null
let judged: Moment[] = []
/** Sounds started since the last song. */
let starts = 0

/** The song playing, its vocal track set like this, the microphone on or off. */
async function play(
  vocalTrack: Partial<FakeStemTrack>,
  { micOn = true, streams = false } = {},
): Promise<AudioHarness> {
  const [vocal, setVocal] = createSignal<FakeStemTrack>({
    ...stemTrack('Vocal', '/v.m4a'),
    ...vocalTrack,
  })
  const silence = {
    fftSize: 2048,
    getFloatTimeDomainData: (into: Float32Array) => into.fill(0),
  }
  const heard = {
    frequency: ARTIST_HZ,
    clarity: 0.95,
    noteName: 'A',
    octave: 3,
    cents: 0,
  }
  active = createAudioHarness({
    deps: {
      vocal,
      setVocal,
      tracks: () => [vocal()],
      forceStream: streams,
      micActive: () => micOn,
      getMicAnalyserNode: () => silence,
      getMicPitchDetector: () => ({ detect: () => heard }),
      pushComparison: (time: number, ref: number, mic: number) =>
        judged.push({ time, ref, mic }),
    } as unknown as Partial<StemMixerAudioDeps>,
  })
  giveItSound(active.context)
  await active.load()
  expect(untrack(vocal)).toMatchObject(
    streams ? { stream: {} } : { buffer: {} },
  )
  active.audio.handlePlay()
  if (streams) await vi.waitFor(() => expect(starts).toBeGreaterThan(0))
  return active
}

beforeEach(() => {
  judged = []
  starts = 0
})

afterEach(() => {
  active?.dispose()
  active = null
  vi.unstubAllGlobals()
})

describe('a singer on a phone with four cores', () => {
  it.each([60, 90, 120])(
    'is read thirty times a second on its %i Hz display',
    async (hz) => {
      const { runFrames } = await play({})

      runFrames(4 * hz, 1 / hz)

      expect(judged.length).toBeGreaterThanOrEqual(119)
      expect(judged.length).toBeLessThanOrEqual(121)
      const gaps = judged.slice(1).map((m, i) => m.time - judged[i].time)
      expect(Math.max(...gaps)).toBeLessThan(0.035)
    },
  )
})

describe('the song a singer is judged against', () => {
  it.each([
    ['as loud as it comes', {}, false],
    ['turned down', { volume: 0.1 }, false],
    ['turned off', { muted: true }, false],
    ['turned off, in a song that streams', { muted: true }, true],
  ])('is there with the guide %s', async (_, vocalTrack, streams) => {
    const { runFrames } = await play(vocalTrack, { streams })

    runFrames(60, 1 / 60)

    const settled = judged.slice(6)
    expect(settled.length).toBeGreaterThan(20)
    for (const { ref } of settled) {
      expect(Math.abs(1200 * Math.log2(ref / ARTIST_HZ))).toBeLessThan(10)
    }
  })

  it('is what one hears, for the pitch on the screen with the microphone off', async () => {
    const heard = await play({}, { micOn: false })
    heard.runFrames(60, 1 / 60)
    expect(heard.audio.currentPitch()?.frequency).toBeCloseTo(ARTIST_HZ, 0)
    heard.dispose()

    const muted = await play({ muted: true }, { micOn: false })
    muted.runFrames(60, 1 / 60)
    expect(muted.audio.currentPitch()).toBeNull()
  })
})
