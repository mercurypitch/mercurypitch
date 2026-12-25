// ============================================================
// Stem gains: no press on a playing song makes one jump
// ============================================================
//
// A gain that jumps cuts into the waveform, and the cut is a pop. jsdom plays
// nothing, so the stems get gains that keep their schedule as a browser does
// and say what they play at any moment, and each press is read off them.
//
// What a press asks for is heard at once, or a buffer later, or in Firefox when
// the press's work is done, and what was due before that comes as one jump
// (audio-press-lead.ts). So each press is played at all three.

import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PRESS_LEAD_SECS } from '@/lib/audio-press-lead'
import { PlayedGain } from '@/tests/helpers/played-gain'
import type { AudioHarness } from '@/tests/helpers/stem-mixer-audio-harness'
import { createAudioHarness, stemTrack, } from '@/tests/helpers/stem-mixer-audio-harness'
import { closeStemGains, moveGain, openStemGain } from './stem-gain'

// The silent <audio> that unlocks playback on iOS is a browser concern, and
// jsdom cannot play it.
vi.mock('@/lib/audio-unlock', () => ({
  installAudioUnlock: () => () => undefined,
  unlockAudio: () => undefined,
  unlockForPlayback: (ensure: () => AudioContext | null) => ensure(),
}))

let active: AudioHarness | null = null

afterEach(() => {
  active?.dispose()
  active = null
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

/** A song playing with its vocal at 0.8 and its instrumental off. */
async function playingSong(lateBy = 0) {
  const [vocal, setVocal] = createSignal({
    ...stemTrack('Vocal', '/v.m4a'),
    volume: 0.8,
  })
  const [instrumental, setInstrumental] = createSignal({
    ...stemTrack('Instrumental', '/i.m4a'),
    muted: true,
  })
  const drawn = vi.fn()
  const canvas = {
    syncCanvasSizes: drawn,
    drawWaveformOverview: drawn,
    drawLiveWaveform: drawn,
    drawPitchCanvas: drawn,
    drawMidiCanvas: drawn,
  }
  const harness = createAudioHarness({
    deps: {
      vocal,
      setVocal,
      instrumental,
      setInstrumental,
      tracks: () => [vocal(), instrumental()],
      canvas,
    } as never,
  })
  active = harness
  const { context } = harness
  const gains: PlayedGain[] = []
  const letGo: ReturnType<typeof vi.fn>[] = []
  const graph = context as unknown as { createGain: () => unknown }
  graph.createGain = () => {
    const gain = new PlayedGain(() => context.currentTime, lateBy)
    const disconnect = vi.fn()
    gains.push(gain)
    letGo.push(disconnect)
    return { gain, connect: vi.fn(), disconnect, context }
  }
  await harness.load()
  /** The largest step a press makes in any gain, the new ones' from silence. */
  const largestStep = (press: () => void): number => {
    const at = context.currentTime
    const before = gains.map((gain) => gain.heard(at))
    press()
    return Math.max(
      ...gains.map((gain, i) => gain.largestStep(at, before[i] ?? 0)),
    )
  }
  harness.runFrames(2)
  const firstPlay = largestStep(() => harness.audio.handlePlay())
  harness.runFrames(10)
  expect(harness.audio.playing()).toBe(true)
  drawn.mockClear()
  return { ...harness, vocal, gains, largestStep, firstPlay, letGo, drawn }
}

// 30 ms of the longest fade there is moves a gain by 0.0007 a sample, and the
// release by 0.0021. A step of a hundredth of full scale is a tick.
const STEP = 0.003

describe.each([
  ['at once', 0],
  ['a buffer of 512 frames later', 512 / 48_000],
  ['after 35 ms of work', 0.035],
])('heard %s', (_when, lateBy) => {
  it('a song comes in without a step', async () => {
    const { firstPlay } = await playingSong(lateBy)

    expect(firstPlay).toBeLessThan(STEP)
  })

  it('a stem starts as its gain opens, so none of the song is lost', async () => {
    const { audio, context, gains } = await playingSong(lateBy)
    audio.seekTo(12)

    const source = context.createBufferSource.mock.results.at(-2)?.value
    const [startAt, offset] = source.start.mock.calls[0] as [number, number]
    const vocal = gains.at(-2)!

    expect(offset).toBe(12)
    expect(vocal.level(startAt)).toBe(0)
    expect(vocal.level(startAt + 0.015) / vocal.level(startAt + 0.03)).toBe(0.5)
  })

  it.each<[string, (audio: AudioHarness['audio']) => void]>([
    ['pause', (audio) => audio.handlePause()],
    ['stop', (audio) => audio.handleStop()],
    ['seek', (audio) => audio.seekTo(12)],
    ['play from the start', (audio) => audio.handleRestart()],
    ['speed', (audio) => audio.setSpeed(0.75)],
    ['music level', (audio) => void audio.setMusicLevel(0.3)],
  ])('%s moves every gain without a step', async (_name, press) => {
    const { audio, largestStep, runFrames } = await playingSong(lateBy)
    // The level the song plays at is no longer the one it was built with.
    audio.setMusicLevel(1.4)
    runFrames(10)

    expect(largestStep(() => press(audio))).toBeLessThan(STEP)
  })

  it('a pause on a stem still coming in has no step either', async () => {
    const { audio, largestStep, runFrames } = await playingSong(lateBy)
    audio.seekTo(12)
    runFrames(1, 0.012)

    expect(largestStep(() => audio.handlePause())).toBeLessThan(STEP)
  })

  it.each([
    ['off', 0.64, 0],
    ['on', 0, 0.64],
    ['down a little', 0.64, 0.5],
  ])('a stem turned %s goes there without a step', async (_name, from, to) => {
    const { audio, context, vocal, largestStep, runFrames } =
      await playingSong(lateBy)
    const stem = vocal().gainNode as unknown as GainNode
    const gain = stem.gain as unknown as PlayedGain
    audio.moveStemLevel(stem, from)
    runFrames(10)
    expect(gain.heard(context.currentTime)).toBeCloseTo(from, 3)

    expect(largestStep(() => audio.moveStemLevel(stem, to))).toBeLessThan(STEP)
    expect(gain.level(context.currentTime + 0.15)).toBeCloseTo(to, 3)
  })

  it('a stem turned off while it is still coming in stays off', () => {
    let now = 1
    const gain = new PlayedGain(() => now, lateBy)
    openStemGain(gain as unknown as AudioParam, now + PRESS_LEAD_SECS, 0.64)
    now = 1.01

    moveGain(gain as unknown as AudioParam, now, 0)

    expect(gain.largestStep(1, 0)).toBeLessThan(STEP)
    expect(gain.level(now + 0.2)).toBeCloseTo(0, 3)
  })

  it('a stem closes at zero before its source stops', async () => {
    const { audio, context } = await playingSong(lateBy)
    const source = context.createBufferSource.mock.results[0].value
    const gain = new PlayedGain(() => context.currentTime, lateBy)
    openStemGain(gain as unknown as AudioParam, 0, 1)
    closeStemGains([gain as unknown as AudioParam], context.currentTime, 0.05)

    audio.handlePause()

    const [stop] = source.stop.mock.calls.at(-1) as [number]
    expect(gain.level(stop)).toBeLessThan(0.001)
  })
})

describe('the rest of a press', () => {
  it.each<[string, (audio: AudioHarness['audio']) => void]>([
    ['pause', (audio) => audio.handlePause()],
    ['stop', (audio) => audio.handleStop()],
    ['play from the start', (audio) => audio.handleRestart()],
  ])('%s draws on the next frame, not before', async (_name, press) => {
    const { audio, drawn, runFrames } = await playingSong()

    press(audio)

    expect(drawn).not.toHaveBeenCalled()
    runFrames(1)
    expect(drawn).toHaveBeenCalled()
  })

  it('the playhead waits for the sources it has started', async () => {
    const { audio, runFrames } = await playingSong()
    audio.handleStop()
    runFrames(10)

    // The first frame of a play is always drawn.
    audio.handlePlay()
    runFrames(1, 0.01)
    expect(audio.elapsed()).toBe(0)
    runFrames(4, 0.02)
    expect(audio.elapsed()).toBeCloseTo(0.05)
  })

  it.each<[string, number, (audio: AudioHarness['audio']) => unknown]>([
    ['slowed down', 1, (audio) => audio.setSpeed(0.75)],
    ['sped up', 1, (audio) => audio.setSpeed(1.5)],
    ['taken back from double speed', 2, (audio) => audio.setSpeed(1)],
    [
      'given another part',
      1,
      (audio) =>
        audio.addExtraStem({ label: 'Bass', color: '#fff', url: '/b.m4a' }),
    ],
  ])(
    'a song %s goes on from where it is heard',
    async (_name, speed, press) => {
      const { audio, context, runFrames } = await playingSong()
      const lastStart = () =>
        context.createBufferSource.mock.results.at(-1)?.value.start.mock
          .calls[0] as [number, number]
      audio.setSpeed(speed)
      runFrames(10)
      const [began, from] = lastStart()
      // A press lands between two frames.
      context.currentTime += 0.008

      await press(audio)

      // No step back to the last frame, nor to the moment of the press: the old
      // sources are heard until the new ones set off.
      const [when, place] = lastStart()
      expect(when).toBeGreaterThan(began)
      expect(place).toBeCloseTo(from + (when - began) * speed, 9)
    },
  )

  it.each([0.5, 1, 1.5])(
    'an A-B loop is as long as it was set, at speed %f',
    async (speed) => {
      const { audio, context, runFrames } = await playingSong()
      const lastStart = () =>
        context.createBufferSource.mock.results.at(-1)?.value.start.mock
          .calls[0][0] as number
      audio.setSpeed(speed)
      audio.placeLoopPoint('A', 2)
      audio.placeLoopPoint('B', 4)
      audio.seekTo(2)
      const began = lastStart()

      while (lastStart() === began && context.currentTime < 20)
        runFrames(1, 1 / 60)

      // To the frame it is noticed in, and never cut short.
      const late = lastStart() - began - 2 / speed
      expect(late).toBeGreaterThan(-1e-9)
      expect(late).toBeLessThan(1 / 60 + 1e-9)
    },
  )

  it('a stem is let go only once its source has stopped', async () => {
    const { audio, context, letGo } = await playingSong()
    const source = context.createBufferSource.mock.results[0].value
    vi.useFakeTimers()

    audio.handlePause()

    const [stop] = source.stop.mock.calls.at(-1) as [number]
    vi.advanceTimersByTime((stop - context.currentTime) * 1000 + 20)
    expect(letGo.some((disconnect) => disconnect.mock.calls.length > 0)).toBe(
      false,
    )
    vi.advanceTimersByTime(500)
    expect(letGo.some((disconnect) => disconnect.mock.calls.length > 0)).toBe(
      true,
    )
  })

  it('closes a gain whose context is already gone without throwing', () => {
    const gone = {
      setTargetAtTime: () => {
        throw new DOMException('closed')
      },
    } as unknown as AudioParam

    expect(closeStemGains([gone], 4, 0.05)).toBeCloseTo(4.05)
  })
})
