// ============================================================
// Merc's glide: one "ooo" through every note, behind the CallVoice seam
// ============================================================
//
// The sampled call (merc-sampler.ts) starts one of his recordings on each
// note. That is right for a tune and wrong for a slide: the range's demo,
// semitones a tenth of a second apart, stood still about half the time and
// jumped the rest, its loudness swinging 5 to 8 dB on the way, and the owner
// heard Merc singing staccato (December 2026).
//
// This takes the same notes and sings one line through them. The line is
// drawn before it plays, from the same recordings (src/lib/voice-glide.ts),
// as the set itself was made: his ElevenLabs takes on an exact contour
// (merc-voice-set.ts). It is not text-to-speech singing, which failed the
// pitch check (docs/plans/find-your-pitch/MERC-BIBLE.md).
//
// While his voice loads, or if it cannot, or for a line it does not reach,
// the synth "ooh" slides the same line: a demo is never silent, and never
// steps. A slide has no rests: a gap between two notes is sung through.

import { roomOutput } from '@/components/room-kit/room-output'
import type { AudioReport } from '@/lib/audio-diagnostics'
import { audioReporter } from '@/lib/audio-diagnostics'
import type { VoicePoint } from '@/lib/demo-voice'
import { playVoiceContour } from '@/lib/demo-voice'
import { midiToFrequency } from '@/lib/frequency-to-note'
import type { PhraseNote } from '@/lib/sequence/sequence-engine'
import type { CutVoice } from '@/lib/voice-glide'
import { cutVoice, singContour } from '@/lib/voice-glide'
import type { CallVoice } from './merc-call'
import { callTimes } from './merc-call'
import type { LoadedVoice } from './merc-sampler'
import { FLOOR, loadedMercVoice, RELEASE, SAMPLED_GAIN, STOP_SLACK, } from './merc-sampler'
import { MERC_SAMPLES, SAMPLE_SUSTAIN_END } from './merc-voice-set'

/**
 * He moves into a note over this long before it, and arrives on it. Twice a
 * slide's step (merc-demos.ts), which is what makes even steps one straight
 * slide: each move is half done as the next one begins.
 */
export const MOVE_SEC = 0.22

/**
 * The recordings a slide is drawn from: all but the A4, whose second
 * harmonic is louder than its first, where its neighbours' is 25 dB under.
 * A slide through it went from "ooh" to "oh" and back.
 */
const GLIDE_SAMPLES = MERC_SAMPLES.filter((sample) => sample.midi !== 69)

/** The most a recording is moved past either end of the set, semitones. */
const GLIDE_REACH = 5
/** The lowest and highest notes a slide of his goes to: C2 and A♯5. */
export const GLIDE_LOWEST = GLIDE_SAMPLES[0].midi - GLIDE_REACH
export const GLIDE_HIGHEST =
  GLIDE_SAMPLES[GLIDE_SAMPLES.length - 1].midi + GLIDE_REACH

/** The held part of a recording: its vibrato's onset past, s. */
const HELD_FROM = 0.1
const HELD_TO = SAMPLE_SUSTAIN_END - 0.02

/** The slide opens over this long: an "ooo" has no edge to it, s. */
const OPEN = 0.06

/** The set's own vibrato (merc-voice-set.ts), on a note he stays on. */
const VIBRATO_HZ = 5.5
const VIBRATO_CENTS = 14
const VIBRATO_RAMP = 0.35

/** A slide drawn too late for its start begins this long from then, s. */
const READY = 0.02

/** The synth follows the line in points this far apart, s. */
const POINT_SEC = 0.02

/** How far into a move, 0 to 1, the voice has got: eased at both ends. */
function moved(x: number): number {
  if (x <= 0) return 0
  if (x >= 1) return 1
  return x - Math.sin(2 * Math.PI * x) / (2 * Math.PI)
}

/** The notes as one line: the pitch, MIDI, `t` seconds after they start. */
export function glideLine(notes: readonly PhraseNote[]): (t: number) => number {
  const last = notes[notes.length - 1]
  return (t) => {
    let midi = notes[0].midi
    for (let i = 1; i < notes.length; i++) {
      const step = notes[i].midi - notes[i - 1].midi
      midi += step * moved((t - (notes[i].at - MOVE_SEC)) / MOVE_SEC)
    }
    // He settles on the last note, and only there.
    const held = t - last.at
    if (held <= 0) return midi
    const depth = (VIBRATO_CENTS / 100) * Math.min(1, held / VIBRATO_RAMP)
    return midi + depth * Math.sin(2 * Math.PI * VIBRATO_HZ * held)
  }
}

/** The recordings already cut, for as long as the set they came from. */
const cuts = new WeakMap<LoadedVoice, Map<number, CutVoice>>()

/** The recordings a line from `low` to `high` is drawn from, cut once. */
function cutFor(voice: LoadedVoice, low: number, high: number): CutVoice[] {
  let done = cuts.get(voice)
  if (done === undefined) {
    done = new Map()
    cuts.set(voice, done)
  }
  const ready = done
  // The neighbours on either side of it too: what is under it may be mixed
  // with what is over it.
  const under = GLIDE_SAMPLES.filter((sample) => sample.midi <= low).at(-1)
  const over = GLIDE_SAMPLES.find((sample) => sample.midi >= high)
  return GLIDE_SAMPLES.filter(
    (sample) =>
      sample.midi >= (under?.midi ?? 0) &&
      sample.midi <= (over?.midi ?? Number.POSITIVE_INFINITY),
  ).flatMap((sample) => {
    const made = ready.get(sample.midi)
    if (made !== undefined) return [made]
    const buffer = voice.buffers.get(sample.midi)
    if (buffer === undefined) return []
    const priming = voice.priming.get(sample.midi) ?? 0
    const cut = cutVoice({
      data: buffer.getChannelData(0),
      rate: buffer.sampleRate,
      midi: sample.midi,
      level: 10 ** (sample.levelDb / 20),
      from: HELD_FROM + priming,
      to: HELD_TO + priming,
    })
    ready.set(sample.midi, cut)
    return [cut]
  })
}

/** The synth "ooh" sliding the same line. */
function synthGlide(
  ctx: AudioContext,
  notes: readonly PhraseNote[],
  startAt: number,
  seconds: number,
): () => void {
  const line = glideLine(notes)
  const from = notes[0].midi
  const points: VoicePoint[] = []
  for (let i = 0; i * POINT_SEC < seconds; i++) {
    const t = i * POINT_SEC
    points.push({ t, cents: (line(t) - from) * 100, level: SAMPLED_GAIN })
  }
  const end = (line(seconds) - from) * 100
  points.push({ t: seconds, cents: end, level: SAMPLED_GAIN })
  points.push({ t: seconds, cents: end, level: 0 })
  const sound = playVoiceContour(ctx, points, {
    hz: midiToFrequency(from),
    startAt,
    destination: roomOutput(ctx),
    lowNoteOctave: true,
  })
  return () => {
    sound.stop()
  }
}

/** A CallVoice that slides through the notes it is given in one breath. */
export function glideCall(
  loaded: () => LoadedVoice | null,
  report: AudioReport = () => undefined,
): CallVoice {
  // Which voice slid last: reported when it changes, not per slide.
  let last = ''
  const said = (voice: string): void => {
    if (voice === last) return
    last = voice
    report('glide', { voice })
  }
  return {
    sing(ctx, notes, startAt) {
      const asked = callTimes(notes, startAt)
      if (notes.length === 0) return { ...asked, stop: () => undefined }
      const seconds = asked.endAt - startAt
      const midis = notes.map((note) => note.midi)
      const low = Math.min(...midis)
      const high = Math.max(...midis)
      const voice = loaded()
      const reached = low >= GLIDE_LOWEST && high <= GLIDE_HIGHEST
      const voices = voice === null || !reached ? [] : cutFor(voice, low, high)
      if (voices.length === 0) {
        said('synth')
        return { ...asked, stop: synthGlide(ctx, notes, startAt, seconds) }
      }
      said('sampler')

      // Drawn past its end, for the release to close over.
      const tail = RELEASE + STOP_SLACK
      const { rate } = voices[0]
      const drawn = singContour(voices, glideLine(notes), seconds + tail)
      const buffer = ctx.createBuffer(1, drawn.length, rate)
      buffer.getChannelData(0).set(drawn)
      // The clock ran on while it was drawn. Past its start, on a slow phone,
      // the slide would begin with its opening already over: a click.
      const from = Math.max(startAt, ctx.currentTime + READY)
      const times = callTimes(notes, from)
      const source = ctx.createBufferSource()
      source.buffer = buffer
      const envelope = ctx.createGain()
      envelope.gain.setValueAtTime(FLOOR, from)
      envelope.gain.exponentialRampToValueAtTime(SAMPLED_GAIN, from + OPEN)
      envelope.gain.setValueAtTime(SAMPLED_GAIN, times.endAt)
      envelope.gain.setTargetAtTime(0, times.endAt, RELEASE / 5)
      source.connect(envelope)
      envelope.connect(roomOutput(ctx))
      source.onended = () => {
        source.disconnect()
        envelope.disconnect()
      }
      const stopAt = times.endAt + tail
      source.start(from)
      source.stop(stopAt)

      let stopped = false
      return {
        ...times,
        stop: () => {
          if (stopped) return
          stopped = true
          const t = ctx.currentTime
          try {
            envelope.gain.cancelScheduledValues(t)
            envelope.gain.setValueAtTime(
              Math.max(FLOOR, envelope.gain.value),
              t,
            )
            envelope.gain.setTargetAtTime(0, t, RELEASE / 5)
            source.stop(Math.min(stopAt, t + tail))
          } catch {
            // Already ended, or the context closed mid-stop.
          }
        },
      }
    },
  }
}

/** Merc's slides in his own voice, the synth until it has loaded. */
export const MERC_GLIDE: CallVoice = glideCall(
  loadedMercVoice,
  audioReporter('echo-voice'),
)
