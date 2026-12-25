// ============================================================
// A streamed stem holds seconds, not the song
// ============================================================
//
// The bug this exists for is not audible, it is fatal: two decoded stems were
// 180 MB and iOS killed the tab. So the assertion that matters most here is
// the boring one — that the voice stops pulling from the decoder once it is a
// couple of windows ahead, and only resumes when a window has finished
// playing. A voice that drained its source would be `decodeAudioData` with
// extra steps.
//
// The rest is what makes it sound like one continuous stem: windows placed on
// the shared clock end to end, a seek landing on the sample asked for rather
// than on the packet containing it, and a hole in the timeline becoming a
// scheduling offset instead of a splice.

import { describe, expect, it, vi } from 'vitest'
import { PRESS_LEAD_SECS } from '@/lib/audio-press-lead'
import { PlayedGain } from '@/tests/helpers/played-gain'
import type { StemStreamChunk } from './streaming-stem-voice'
import { createStreamingStemVoice, PICK_UP_LEAD_SECONDS, SEAM_SECONDS, STREAM_REOPEN_ATTEMPTS, WINDOW_FADE_IN_SECONDS, } from './streaming-stem-voice'

const RATE = 48_000

interface FakeGain {
  connect: ReturnType<typeof vi.fn>
  disconnect: ReturnType<typeof vi.fn>
  gain: PlayedGain
}

interface StartedSource {
  when: number
  offset: number | undefined
  duration: number | undefined
  frames: number
  buffer: AudioBuffer | null
  /** What the window plays into: the envelope, or a fade on its way there. */
  into: unknown
  end: () => void
  stopped: number[]
}

function fakeAudioBuffer(
  seconds: number,
  channels = 1,
  sampleRate = RATE,
  fill = 0,
): AudioBuffer {
  const length = Math.round(seconds * sampleRate)
  const data = Array.from({ length: channels }, () =>
    new Float32Array(length).fill(fill),
  )
  return {
    duration: seconds,
    length,
    numberOfChannels: channels,
    sampleRate,
    getChannelData: (channel: number) => data[channel],
  } as unknown as AudioBuffer
}

/** The samples a source plays: Firefox takes them over as it gets the buffer. */
function acquired(buffer: AudioBuffer): AudioBuffer {
  const data = Array.from({ length: buffer.numberOfChannels }, (_, channel) =>
    buffer.getChannelData(channel).slice(),
  )
  return { ...buffer, getChannelData: (channel: number) => data[channel] }
}

function fakeContext() {
  const started: StartedSource[] = []
  const gains: FakeGain[] = []
  const context = {
    currentTime: 0,
    sampleRate: RATE,
    createGain: (): FakeGain => {
      const gain: FakeGain = {
        connect: vi.fn(),
        disconnect: vi.fn(),
        gain: new PlayedGain(() => context.currentTime),
      }
      vi.spyOn(gain.gain, 'setValueAtTime')
      vi.spyOn(gain.gain, 'linearRampToValueAtTime')
      gains.push(gain)
      return gain
    },
    createBuffer: (channels: number, frames: number, sampleRate: number) => {
      const data = Array.from(
        { length: channels },
        () => new Float32Array(frames),
      )
      return {
        numberOfChannels: channels,
        length: frames,
        sampleRate,
        duration: frames / sampleRate,
        getChannelData: (c: number) => data[c],
        copyToChannel: (src: Float32Array, c: number, offset = 0) => {
          data[c].set(src, offset)
        },
      } as unknown as AudioBuffer
    },
    createBufferSource: () => {
      let buffer: AudioBuffer | null = null
      const source = {
        get buffer(): AudioBuffer | null {
          return buffer
        },
        set buffer(given: AudioBuffer | null) {
          buffer = given && acquired(given)
        },
        playbackRate: { value: 1 },
        connect: vi.fn(),
        disconnect: vi.fn(),
        onended: null as null | (() => void),
        start: (when: number, offset?: number, duration?: number) => {
          started.push({
            when,
            offset,
            duration,
            frames: source.buffer?.length ?? 0,
            buffer: source.buffer,
            into: source.connect.mock.calls[0]?.[0],
            end: () => source.onended?.(),
            stopped: record,
          })
        },
        stop: (at?: number) => {
          record.push(at ?? -1)
        },
      }
      const record: number[] = []
      return source
    },
  }
  return {
    context: context as unknown as BaseAudioContext,
    started,
    gains,
    /** The clock moving on, as the audio thread moves it. */
    setTime: (seconds: number) => {
      context.currentTime = seconds
    },
  }
}

/** A stem that yields fixed-length chunks, counting what was asked of it. */
function chunkedStem(options: {
  chunkSeconds: number
  totalSeconds: number
  channels?: number
}) {
  const state = { pulled: 0 }
  const open = async function* (
    fromSeconds: number,
  ): AsyncGenerator<StemStreamChunk> {
    for (
      let t = fromSeconds;
      t < options.totalSeconds - 1e-9;
      t += options.chunkSeconds
    ) {
      state.pulled++
      yield {
        buffer: fakeAudioBuffer(
          Math.min(options.chunkSeconds, options.totalSeconds - t),
          options.channels ?? 1,
        ),
        timestamp: t,
      }
    }
  }
  return { open, state }
}

/**
 * Lets the pump's awaits run without pretending to know how many there are.
 * A macrotask drains every pending microtask, and the pump is a chain of
 * them — one per chunk, and a long song is a lot of chunks.
 */
async function settle(): Promise<void> {
  for (let i = 0; i < 5; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0))
  }
}

describe('what a streamed voice holds', () => {
  it('stops pulling once the lookahead is full, and resumes on a window end', async () => {
    const { context, started } = fakeContext()
    const stem = chunkedStem({ chunkSeconds: 0.5, totalSeconds: 60 })

    createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open: stem.open,
      atContextTime: 10,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 1,
      lookaheadWindows: 2,
    })
    await settle()

    // Two windows scheduled, four half-second chunks pulled — and then it
    // stops, sixty seconds of song still untouched. This is the whole point.
    expect(started).toHaveLength(2)
    expect(stem.state.pulled).toBe(4)

    started[0].end()
    await settle()

    expect(started).toHaveLength(3)
    expect(stem.state.pulled).toBe(6)
  })

  it('never lets the decoder run away, however long the song', async () => {
    const { context, started } = fakeContext()
    const stem = chunkedStem({ chunkSeconds: 0.25, totalSeconds: 600 })

    createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open: stem.open,
      atContextTime: 0,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 2,
      lookaheadWindows: 2,
    })
    await settle()

    // Ten minutes of stereo at 48 kHz would be 220 MB decoded whole.
    const heldSeconds = stem.state.pulled * 0.25
    expect(heldSeconds).toBeLessThanOrEqual(4)
    expect(started).toHaveLength(2)
  })
})

describe('the sound it has ready', () => {
  it('counts what is scheduled past the clock, held while the clock stands still', async () => {
    const { context, setTime } = fakeContext()
    const stem = chunkedStem({ chunkSeconds: 0.5, totalSeconds: 60 })
    const voice = createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open: stem.open,
      atContextTime: 10,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 1,
      lookaheadWindows: 2,
    })
    expect(voice.queuedSeconds()).toBe(0)
    setTime(10)
    await settle()

    // Two windows waiting on a clock that has not moved: the stream did its
    // part, so a stall with sound queued is the clock's.
    expect(voice.queuedSeconds()).toBeCloseTo(2 - SEAM_SECONDS, 6)
    setTime(11.5)
    expect(voice.queuedSeconds()).toBeCloseTo(0.5 - SEAM_SECONDS, 6)
    // Past the last window, with none ended to make room: run dry.
    setTime(13)
    expect(voice.queuedSeconds()).toBe(0)
  })

  it('has nothing ready once stopped', async () => {
    const { context } = fakeContext()
    const stem = chunkedStem({ chunkSeconds: 0.5, totalSeconds: 60 })
    const voice = createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open: stem.open,
      atContextTime: 0,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 1,
      lookaheadWindows: 2,
    })
    await settle()
    expect(voice.queuedSeconds()).toBeGreaterThan(0)

    voice.stop(0)

    expect(voice.queuedSeconds()).toBe(0)
  })
})

describe('where the windows land on the clock', () => {
  it('has each take over from the last, from the start time it was given', async () => {
    const { context, started } = fakeContext()
    const stem = chunkedStem({ chunkSeconds: 1, totalSeconds: 30 })

    createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open: stem.open,
      atContextTime: 10,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 2,
      lookaheadWindows: 3,
    })
    await settle()

    const [first, second, third] = started
    expect(started).toHaveLength(3)
    expect(first.when).toBe(10)
    expect(second.when).toBeCloseTo(12 - SEAM_SECONDS, 9)
    expect(third.when).toBeCloseTo(14 - SEAM_SECONDS, 9)
    expect(started[0].frames).toBe(2 * RATE)
  })

  it('accounts for playback speed, so a half-speed stem still meets itself', async () => {
    const { context, started } = fakeContext()
    const stem = chunkedStem({ chunkSeconds: 1, totalSeconds: 30 })

    createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open: stem.open,
      atContextTime: 10,
      sourceOffsetSeconds: 0,
      playbackRate: 0.5,
      windowSeconds: 2,
      lookaheadWindows: 2,
    })
    await settle()

    // Two seconds of audio at half speed occupies four seconds of clock.
    expect(started).toHaveLength(2)
    expect(started[0].when).toBe(10)
    expect(started[1].when).toBeCloseTo(14 - SEAM_SECONDS / 0.5, 9)
  })

  it('starts a late window now, part way in, rather than behind the beat', async () => {
    const { context, started, setTime } = fakeContext()
    setTime(5)
    const stem = chunkedStem({ chunkSeconds: 1, totalSeconds: 30 })

    createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open: stem.open,
      // Already three seconds in the past when the first window is ready.
      atContextTime: 2,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 2,
      lookaheadWindows: 1,
    })
    await settle()

    // The first window (0 to 2 s, due at 2 to 4) is all behind the clock and
    // is not played at all: no single frame of it, which a stream catching
    // up used to fire in a buzzing run. The second (due at 4 to 6) starts
    // now, a second in.
    expect(started).toHaveLength(1)
    expect(started[0].when).toBe(5 + PRESS_LEAD_SECS)
    expect(started[0].offset).toBeCloseTo(1 + PRESS_LEAD_SECS + SEAM_SECONDS, 9)
    expect(started[0].duration).toBeUndefined()
  })
})

// The clocks of a song and of an output rarely share a grid: a 44.1 kHz stem on
// a 48 kHz output has every window but the first start between two frames.
// Chromium and WebKit round a part-way start to a whole sample of the file, so
// a late first window ended up to a sample early, and one frame of silence
// before the next was a click in the middle of a song (measured 25 Dec 2026).
describe('one window handing over to the next', () => {
  const TONE_HZ = 110

  /** A steady tone, a packet at a time as the decoder hands it over. */
  const toneStem = (sampleRate: number) =>
    async function* (fromSeconds: number): AsyncGenerator<StemStreamChunk> {
      const packet = 1024
      const first = Math.floor((fromSeconds * sampleRate) / packet)
      for (let k = first; k * packet < 8 * sampleRate; k++) {
        const buffer = fakeAudioBuffer(packet / sampleRate, 1, sampleRate)
        const data = buffer.getChannelData(0)
        for (let i = 0; i < packet; i++) {
          const t = (k * packet + i) / sampleRate
          data[i] = Math.cos(2 * Math.PI * TONE_HZ * t)
        }
        yield { buffer, timestamp: (k * packet) / sampleRate }
      }
    }

  /** What the output plays, by Chromium's and WebKit's reading of a source. */
  const played = (
    started: readonly StartedSource[],
    outputRate: number,
    speed: number,
    from: number,
    until: number,
  ): Float64Array => {
    const first = Math.ceil(from * outputRate)
    const out = new Float64Array(Math.floor(until * outputRate) - first)
    for (const { when, offset, buffer } of started) {
      if (buffer === null) continue
      const data = buffer.getChannelData(0)
      const step = (buffer.sampleRate / outputRate) * speed
      // On the first frame at or after its time, to a 1024th of a frame, and
      // that much further into the file.
      const at = when * outputRate
      const start = Math.ceil(Math.round(at * 1024) / 1024)
      let read =
        Math.round((offset ?? 0) * buffer.sampleRate) +
        Math.max(0, start - at) * step
      for (let frame = start; read < data.length; frame++, read += step) {
        const i = Math.floor(read)
        const next = data[Math.min(i + 1, data.length - 1)]
        if (frame >= first && frame - first < out.length)
          out[frame - first] += data[i] + (next - data[i]) * (read - i)
      }
    }
    return out
  }

  it.each([
    [44_100, 48_000, 1],
    [48_000, 44_100, 1],
    [48_000, 48_000, 1],
    [44_100, 48_000, 0.75],
    [48_000, 44_100, 1.1],
  ])(
    'leaves no gap and no step: %i Hz on %i Hz at speed %f',
    async (sampleRate, outputRate, speed) => {
      // The steepest the tone itself gets from one frame to the next.
      const slope = (2 * Math.PI * TONE_HZ * speed) / outputRate
      for (let blocks = 1; blocks <= 12; blocks++) {
        const { context, started, setTime } = fakeContext()
        const at = 10
        const now = at + (blocks * 128) / outputRate
        setTime(now)
        createStreamingStemVoice({
          context,
          destination: context.createGain(),
          open: toneStem(sampleRate),
          atContextTime: at,
          sourceOffsetSeconds: 0,
          playbackRate: speed,
          windowSeconds: 0.4,
          lookaheadWindows: 4,
        })
        await settle()
        expect(started).toHaveLength(4)

        // From past the first window's own fade in to the last one's start.
        const out = played(
          started,
          outputRate,
          speed,
          now + 0.05,
          started[3].when + 0.05,
        )
        let steepest = 0
        for (let i = 1; i < out.length; i++)
          steepest = Math.max(steepest, Math.abs(out[i] - out[i - 1]))
        expect(steepest, `${blocks} blocks late`).toBeLessThan(slope * 1.5)
      }
    },
  )
})

describe('going out', () => {
  it.each([
    ['a stream that runs dry', 60],
    ['the end of the stem', 2],
  ])('%s stops at zero, not in the middle of the sound', async (_n, total) => {
    const { context, started } = fakeContext()
    const open = async function* (): AsyncGenerator<StemStreamChunk> {
      for (let t = 0; t < total; t++)
        yield { buffer: fakeAudioBuffer(1, 2, RATE, 0.5), timestamp: t }
    }

    createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open,
      atContextTime: 0,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 2,
      lookaheadWindows: 1,
    })
    await settle()

    expect(started).toHaveLength(1)
    for (const channel of [0, 1]) {
      const samples = started[0].buffer?.getChannelData(channel)
      const out = Math.round(SEAM_SECONDS * RATE)
      expect(samples?.at(-out - 1)).toBe(0.5)
      expect(samples?.at(-1)).toBeLessThan(0.5 / out)
    }
  })
})

describe('fading in', () => {
  it('fades in only a window that does not carry on from the last', async () => {
    const { context, started, gains } = fakeContext()
    const envelope = { connect: vi.fn() }
    const stem = chunkedStem({ chunkSeconds: 1, totalSeconds: 30 })

    const voice = createStreamingStemVoice({
      context,
      destination: envelope as unknown as AudioNode,
      open: stem.open,
      atContextTime: 10,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 2,
      lookaheadWindows: 3,
    })
    await settle()

    // The first window starts from silence; the next two are seamless.
    const envelopeNode: unknown = voice.envelope
    const fade = gains.find((gain) => gain !== envelopeNode)
    expect(started[0].into).toBe(fade)
    expect(fade?.gain.setValueAtTime).toHaveBeenCalledWith(0, 10)
    expect(fade?.gain.linearRampToValueAtTime).toHaveBeenCalledWith(
      1,
      10 + WINDOW_FADE_IN_SECONDS,
    )
    expect(started[1].into).toBe(voice.envelope)
    expect(started[2].into).toBe(voice.envelope)
  })

  it('fades in a late window, which starts mid-sound', async () => {
    const { context, started, setTime } = fakeContext()
    setTime(3)
    const stem = chunkedStem({ chunkSeconds: 1, totalSeconds: 30 })

    const voice = createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open: stem.open,
      atContextTime: 2,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 2,
      lookaheadWindows: 2,
    })
    await settle()

    expect(started[0].when).toBe(3 + PRESS_LEAD_SECS)
    expect(started[0].into).not.toBe(voice.envelope)
    // The one after it is on time and carries straight on.
    expect(started[1].when).toBeCloseTo(4 - SEAM_SECONDS, 9)
    expect(started[1].into).toBe(voice.envelope)
  })

  // Chromium put the start of such a window on one frame and the first level
  // of its fade on the next: a single sample at full level (25 Dec 2026).
  it('keeps a late window shut until its fade begins', async () => {
    const { context, started, setTime } = fakeContext()
    setTime(3)
    createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open: chunkedStem({ chunkSeconds: 1, totalSeconds: 30 }).open,
      atContextTime: 2,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 2,
      lookaheadWindows: 1,
    })
    await settle()

    const [{ when, into }] = started
    const { gain } = into as FakeGain
    expect(gain.heard(when - 1 / RATE)).toBe(0)
    expect(gain.heard(when + 1 / RATE)).toBeLessThan(0.01)
    expect(gain.heard(when + WINDOW_FADE_IN_SECONDS)).toBe(1)
  })
})

describe('a stream that stalls', () => {
  it('picks up at the clock instead of decoding the seconds it missed', async () => {
    const { context, started, setTime } = fakeContext()
    const opened: number[] = []
    const stem = chunkedStem({ chunkSeconds: 0.5, totalSeconds: 600 })
    const onSkip = vi.fn()

    createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open: (from) => {
        opened.push(from)
        return stem.open(from)
      },
      atContextTime: 0,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 1,
      lookaheadWindows: 1,
      onSkip,
    })
    await settle()
    expect(started).toHaveLength(1)
    const pulledBeforeStall = stem.state.pulled

    // The page was not run for twenty seconds; the first window's end is
    // delivered only now.
    setTime(20)
    started[0].end()
    await settle()

    expect(onSkip).toHaveBeenCalledOnce()
    expect(opened).toEqual([0, 20 + PICK_UP_LEAD_SECONDS])
    expect(started[1].when).toBeCloseTo(20 + PICK_UP_LEAD_SECONDS, 9)
    // A chunk to notice, then one window from the clock: not the forty
    // half-second chunks between, each played as a click.
    expect(stem.state.pulled - pulledBeforeStall).toBe(3)
  })

  it('never skips a stream that has not played yet, however slow', async () => {
    const { context, started, setTime } = fakeContext()
    setTime(30)
    const onSkip = vi.fn()
    const stem = chunkedStem({ chunkSeconds: 1, totalSeconds: 60 })

    createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open: stem.open,
      atContextTime: 0,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 2,
      lookaheadWindows: 2,
      onSkip,
    })
    await settle()

    expect(onSkip).not.toHaveBeenCalled()
    expect(started[0].when).toBe(30 + PRESS_LEAD_SECS)
  })
})

describe('a decoder that fails', () => {
  it('reopens where the sound runs out, and carries on seamlessly', async () => {
    const { context, started } = fakeContext()
    const opened: number[] = []
    const onRetry = vi.fn()
    const onError = vi.fn()
    const stem = chunkedStem({ chunkSeconds: 1, totalSeconds: 6 })
    let failed = false
    const open = async function* (
      from: number,
    ): AsyncGenerator<StemStreamChunk> {
      opened.push(from)
      for await (const chunk of stem.open(from)) {
        if (!failed && chunk.timestamp >= 2) {
          failed = true
          throw new Error('codec reclaimed')
        }
        yield chunk
      }
    }

    const voice = createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open,
      atContextTime: 0,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 1,
      lookaheadWindows: 10,
      onRetry,
      onError,
    })
    await settle()

    expect(onRetry).toHaveBeenCalledOnce()
    expect(onError).not.toHaveBeenCalled()
    // At the seam, where the last window it had begins to go out.
    expect(opened).toHaveLength(2)
    expect(opened[1]).toBeCloseTo(2 - SEAM_SECONDS, 9)
    expect(started[2].when).toBeCloseTo(2 - SEAM_SECONDS, 9)
    expect(started[2].into).toBe(voice.envelope)
  })

  it('reports it once reopening has not helped', async () => {
    const { context } = fakeContext()
    const onRetry = vi.fn()
    const onError = vi.fn()
    const open = async function* (): AsyncGenerator<StemStreamChunk> {
      yield { buffer: fakeAudioBuffer(1), timestamp: 0 }
      throw new Error('decoder gave up')
    }

    createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open,
      atContextTime: 0,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 10,
      lookaheadWindows: 2,
      onRetry,
      onError,
    })
    await settle()

    expect(onRetry).toHaveBeenCalledTimes(STREAM_REOPEN_ATTEMPTS)
    expect(onError).toHaveBeenCalledOnce()
  })
})

describe('seeking into the middle of a stem', () => {
  it('drops the part of the opening packet before the seek', async () => {
    const { context, started } = fakeContext()
    // A decoder opens on the packet containing 5s, which began at 4.9s.
    const open = async function* (): AsyncGenerator<StemStreamChunk> {
      yield { buffer: fakeAudioBuffer(1), timestamp: 4.9 }
      yield { buffer: fakeAudioBuffer(1), timestamp: 5.9 }
    }

    createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open,
      atContextTime: 10,
      sourceOffsetSeconds: 5,
      playbackRate: 1,
      windowSeconds: 0.5,
      lookaheadWindows: 4,
    })
    await settle()

    // The stream handed over 4.9s–6.9s; only 5.0s–6.9s may be heard, so the
    // 0.9s of the opening packet that precedes the seek is dropped.
    expect(started[0].when).toBe(10)
    // Every window after the first plays the seam before it again.
    const total = started.reduce((sum, s) => sum + s.frames, 0)
    const seams = (started.length - 1) * Math.round(SEAM_SECONDS * RATE)
    expect(total - seams).toBe(Math.round(1.9 * RATE))
  })
})

describe('a hole in the timeline', () => {
  it('starts the next window at its own timestamp instead of splicing', async () => {
    const { context, started } = fakeContext()
    const open = async function* (): AsyncGenerator<StemStreamChunk> {
      yield { buffer: fakeAudioBuffer(1), timestamp: 0 }
      // Two seconds missing — a dropped packet, or skipped silence.
      yield { buffer: fakeAudioBuffer(1), timestamp: 3 }
    }

    createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open,
      atContextTime: 10,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 10,
      lookaheadWindows: 4,
    })
    await settle()

    // Not one two-second window: one at 0 and one at 3, so the second half
    // stays where it belongs rather than arriving two seconds early.
    expect(started.map((s) => s.when)).toEqual([10, 13])
  })
})

describe('ending and stopping', () => {
  it('reports ended only once the last window has played', async () => {
    const { context, started } = fakeContext()
    const onEnded = vi.fn()
    const stem = chunkedStem({ chunkSeconds: 1, totalSeconds: 3 })

    const voice = createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open: stem.open,
      atContextTime: 0,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 1,
      lookaheadWindows: 4,
      onEnded,
    })
    await settle()

    expect(started).toHaveLength(3)
    expect(voice.ended).toBe(false)

    started[0].end()
    started[1].end()
    await settle()
    expect(voice.ended).toBe(false)

    started[2].end()
    await settle()
    expect(voice.ended).toBe(true)
    expect(onEnded).toHaveBeenCalledTimes(1)
  })

  it('stops every scheduled window at the time it was given', async () => {
    const { context, started } = fakeContext()
    const stem = chunkedStem({ chunkSeconds: 1, totalSeconds: 30 })

    const voice = createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open: stem.open,
      atContextTime: 0,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 1,
      lookaheadWindows: 3,
    })
    await settle()

    voice.stop(2.5)
    expect(started.every((s) => s.stopped.includes(2.5))).toBe(true)
    expect(voice.ended).toBe(true)
  })

  it('releases the decoder when stopped mid-stream', async () => {
    const { context } = fakeContext()
    const stem = chunkedStem({ chunkSeconds: 1, totalSeconds: 600 })

    const voice = createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open: stem.open,
      atContextTime: 0,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 1,
      lookaheadWindows: 2,
    })
    await settle()

    const pulledWhenStopped = stem.state.pulled
    voice.stop(0)
    await settle()

    // A stop that left the pump waiting on a window that will never end would
    // hold the decoder — and its memory — for the life of the page.
    expect(stem.state.pulled).toBe(pulledWhenStopped)
  })

  it('surfaces a decode that fails mid-song rather than swallowing it', async () => {
    const { context } = fakeContext()
    const onError = vi.fn()
    const open = async function* (): AsyncGenerator<StemStreamChunk> {
      yield { buffer: fakeAudioBuffer(1), timestamp: 0 }
      throw new Error('decoder gave up')
    }

    const voice = createStreamingStemVoice({
      context,
      destination: context.createGain(),
      open,
      atContextTime: 0,
      sourceOffsetSeconds: 0,
      playbackRate: 1,
      windowSeconds: 10,
      lookaheadWindows: 2,
      onError,
    })
    await settle()

    expect(onError).toHaveBeenCalledOnce()
    expect(voice.ended).toBe(true)
  })
})
