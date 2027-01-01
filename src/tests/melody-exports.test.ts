// ============================================================
// Compose's exports hold the whole melody: every note of the WAV and the MIDI file where it was written
// ============================================================
//
// The WAV renderer wrote each note's loudness curve at the start of the file
// and started its oscillators where the note belongs: by then the curve had
// run out, so only a note on the first beat was heard. The MIDI writer left
// out two bytes a strict reader needs: the one saying the tempo is a meta
// event, and the delta time before End of Track.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RenderClock } from '@/features/studio/midi/render/render-clock.fixture'
import type { InstrumentType } from '@/lib/audio-engine'
import { AudioEngine } from '@/lib/audio-engine'
import { clearPluckCache } from '@/lib/guitar/guitar-synth'
import { exportMelodyToMIDI, readMidiTempoBpm } from '@/lib/piano-roll'
import type { PlaybackParam } from '@/lib/studio/playback/playback.test-fixtures'
import { FakeNode } from '@/lib/studio-fx/fake-audio-graph.test-fixtures'
import type { MelodyItem } from '@/types'
import { readStudioMidiFile } from './utils/studio-midi-file.fixture'

/** One beat is half a second. */
const BPM = 120
const BEAT = 60 / BPM

function note(
  id: number,
  midi: number,
  startBeat: number,
  more: Partial<MelodyItem> = {},
): MelodyItem {
  return {
    id,
    note: { name: 'C', octave: 4, midi, freq: 440 * 2 ** ((midi - 69) / 12) },
    startBeat,
    duration: 1,
    ...more,
  }
}

/** jsdom's Blob has no arrayBuffer(). */
function bytesOf(blob: Blob): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as ArrayBuffer)
    reader.onerror = () => reject(reader.error ?? new Error('unreadable'))
    reader.readAsArrayBuffer(blob)
  })
}

/** The offline clock, with the drive stage an electric guitar runs through, and a render that hands back `sound`. */
class ExportClock extends RenderClock {
  static made: ExportClock[] = []
  static sound: number[] = []

  constructor(channels: number, length: number, sampleRate: number) {
    super({ numberOfChannels: channels, length, sampleRate })
    ExportClock.made.push(this)
  }

  createWaveShaper(): FakeNode {
    return new FakeNode('waveshaper')
  }

  override async startRendering() {
    const output = await super.startRendering()
    output.getChannelData(0).fill(0)
    output.getChannelData(0).set(ExportClock.sound)
    return output
  }

  /** When each loudness curve begins: the first thing written to a gain that glides. */
  get curveStarts(): number[] {
    return this.gains
      .map((each) => each.gain as PlaybackParam)
      .filter((gain) => gain.events.some((event) => event.kind === 'target'))
      .map((gain) => gain.events[0].time)
      .sort((a, b) => a - b)
  }

  /** When each source starts, each time once. */
  get strikes(): number[] {
    const at = this.sources.map((source) => source.startedAt ?? Number.NaN)
    return [...new Set(at)].sort((a, b) => a - b)
  }
}

const INSTRUMENTS: InstrumentType[] = [
  'sine',
  'piano',
  'organ',
  'strings',
  'synth',
  'guitar-acoustic',
  'guitar-electric',
  'bass',
]

describe("a melody's WAV", () => {
  beforeEach(() => {
    ExportClock.made = []
    ExportClock.sound = []
    clearPluckCache()
    vi.stubGlobal('OfflineAudioContext', ExportClock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  /** The sixteen-bit samples of the file the engine writes. */
  async function exported(
    melody: MelodyItem[],
    instrument: InstrumentType = 'sine',
    engine = new AudioEngine(),
  ): Promise<{ clock: ExportClock; samples: Int16Array }> {
    const blob = await engine.renderMelodyToWAV(melody, BPM, instrument)
    expect(blob).not.toBeNull()
    return {
      clock: ExportClock.made.at(-1)!,
      samples: new Int16Array((await bytesOf(blob!)).slice(44)),
    }
  }

  it.each(INSTRUMENTS)(
    'sounds every note of the %s where it was written',
    async (instrument) => {
      const { clock } = await exported(
        [note(1, 60, 0), note(2, 64, 1), note(3, 67, 3)],
        instrument,
      )

      const written = [0, BEAT, 3 * BEAT]
      expect(clock.strikes).toEqual(written)
      expect(clock.curveStarts).toEqual(written)
    },
  )

  it('lets the last string ring out', async () => {
    const four = [0, 1, 2, 3].map((beat) => note(beat, 60, beat))
    const seconds = async (instrument: InstrumentType): Promise<number> =>
      (await exported(four, instrument)).samples.length / 44100

    expect(await seconds('sine')).toBeCloseTo(4 * BEAT + 0.5, 3)
    expect(await seconds('guitar-acoustic')).toBeCloseTo(4 * BEAT + 1.2, 3)
    expect(await seconds('bass')).toBeCloseTo(4 * BEAT + 1.2, 3)
  })

  it('bends a slide from its own start to its own end', async () => {
    const { clock } = await exported([
      note(1, 60, 0),
      note(2, 64, 2, { effectType: 'slide-up', slideInterval: 3 }),
    ])

    const bent = clock.sources
      .map((source) => source.frequency as PlaybackParam)
      .filter((frequency) => frequency.ramps.length > 0)
    expect(bent).toHaveLength(1)
    expect(bent[0].events[0].time).toBe(2 * BEAT)
    expect(bent[0].ramps[0].time).toBe(3 * BEAT)
  })

  it.each(['vibrato', 'trill', 'tremolo'] as const)(
    'moves a %s with its note, before any sound has played',
    async (effectType) => {
      // A fresh engine has no live context to borrow an oscillator from.
      const { clock } = await exported([
        note(1, 60, 0),
        note(2, 64, 2, { effectType }),
      ])

      const late = clock.sources.filter(
        (source) => source.startedAt === 2 * BEAT,
      )
      // The tone and the slow oscillator that moves it.
      expect(late).toHaveLength(2)
      expect(clock.strikes).toEqual([0, 2 * BEAT])
    },
  )

  it('cuts a staccato note short where it was written', async () => {
    const { clock } = await exported([
      note(1, 60, 0),
      note(2, 64, 2, { effectType: 'staccato' }),
    ])

    expect(clock.strikes).toEqual([0, 2 * BEAT])
    // The short curve takes the place of the ordinary one, which it cancels.
    const own = clock.gains
      .map((each) => (each.gain as PlaybackParam).events)
      .find((events) => events.some((event) => event.kind === 'cancel'))!
    const from = own.findIndex((event) => event.kind === 'cancel')
    const times = own.slice(from).map((event) => event.time)
    expect(Math.min(...times)).toBe(2 * BEAT)
    expect(times.at(-1)).toBeCloseTo(2.4 * BEAT, 6)
  })

  it('leaves a rest silent', async () => {
    const { clock } = await exported([
      note(1, 60, 0),
      note(2, 64, 1, { isRest: true }),
      note(3, 67, 2),
    ])

    expect(clock.strikes).toEqual([0, 2 * BEAT])
  })

  it('turns a chord louder than full scale down instead of cutting its peaks off', async () => {
    const chord = [note(1, 60, 0), note(2, 64, 0), note(3, 67, 0)]
    ExportClock.sound = [1.6, 0.8, -0.4]
    const loud = (await exported(chord)).samples
    expect([...loud.slice(0, 3)]).toEqual([32767, 16383, -8192])

    // A melody within full scale keeps its level.
    ExportClock.sound = [0.5, -0.5]
    const quiet = (await exported(chord)).samples
    expect([...quiet.slice(0, 2)]).toEqual([16383, -16384])
  })

  it('leaves the instrument the singer plays alone, also when nothing could be written', async () => {
    const engine = new AudioEngine()
    engine.setInstrument('organ')

    await exported([note(1, 60, 0)], 'piano', engine)
    expect(engine.getInstrument()).toBe('organ')

    const unplayable = note(1, 60, 0)
    unplayable.note = { ...unplayable.note, freq: Number.NaN }
    expect(await engine.renderMelodyToWAV([unplayable], BPM, 'piano')).toBe(
      null,
    )
    expect(engine.getInstrument()).toBe('organ')
  })
})

describe("a melody's MIDI file", () => {
  const read = (melody: MelodyItem[], channel?: number) =>
    readStudioMidiFile(exportMelodyToMIDI(melody, 90, channel)!)

  it('is read whole by a strict reader: tempo, meter and every note', () => {
    const file = read([note(1, 60, 0), note(2, 64, 1), note(3, 67, 3)])

    expect(file.tempos).toEqual([{ tick: 0, microsecondsPerQuarter: 666_667 }])
    expect(file.meters).toMatchObject([{ numerator: 4, denominator: 4 }])
    expect(
      file.tracks[0].notes.map((each) => [
        each.pitch,
        each.startTick,
        each.endTick,
      ]),
    ).toEqual([
      [60, 0, 480],
      [64, 480, 960],
      [67, 1440, 1920],
    ])
  })

  it('brings its tempo back into the app', () => {
    expect(readMidiTempoBpm(exportMelodyToMIDI([note(1, 60, 0)], 90)!)).toBe(90)
  })

  it('strikes a repeated note twice, whichever of the two was written first', () => {
    const file = read([note(1, 60, 1), note(2, 60, 0)], 9)

    expect(
      file.tracks[0].notes.map((each) => [each.startTick, each.endTick]),
    ).toEqual([
      [0, 480],
      [480, 960],
    ])
  })

  it('ends a note where the same pitch is struck again', () => {
    const file = read([
      note(1, 60, 0, { duration: 2 }),
      note(2, 60, 1),
      note(3, 64, 3),
      note(4, 64, 3, { duration: 2 }),
    ])

    expect(
      file.tracks[0].notes.map((each) => [
        each.pitch,
        each.startTick,
        each.endTick,
      ]),
    ).toEqual([
      [60, 0, 480],
      [60, 480, 960],
      [64, 1440, 2400],
    ])
  })

  it('ends a note too short for a tick of its own', () => {
    const file = read([note(1, 60, 0, { duration: 0.0001 }), note(2, 64, 1)])

    expect(file.tracks[0].notes).toHaveLength(2)
    expect(file.tracks[0].notes[0].endTick).toBe(1)
  })

  it('leaves a rest silent, and a melody of rests unwritten', () => {
    const rest = note(2, 64, 1, { isRest: true })

    expect(read([note(1, 60, 0), rest]).tracks[0].notes).toHaveLength(1)
    expect(exportMelodyToMIDI([rest], 90)).toBe(null)
  })
})
