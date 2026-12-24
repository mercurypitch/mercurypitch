// ============================================================
// Voice glide: held recordings of one voice, sung along a contour (pure)
// ============================================================
//
// A sampler starts a recording for each note, so a slide sung with one is a
// run of small notes, each with its own start: heard as staccato, whatever
// the crossfade. And a recording played faster or slower to bend it takes
// its vowel along: an "ooh" slid down that way turns into a slowed tape.
//
// Here the slide is one sound, drawn before it plays. A held note is a run
// of periods, each a puff of the voice with its vowel in it. This takes them
// one at a time from the recordings and lays them out again as far apart as
// the contour says (pitch-synchronous overlap-add, PSOLA): the pitch is the
// contour's at every moment, and the vowel stays the recording's own. Where
// the contour passes from one recording's part of the range into the next
// one's, the two are mixed, and since both are cut at the same moment of
// their fundamental, they add rather than cancel.
//
// Nothing here plays anything: src/features/echo/merc-glide.ts gives it
// Merc's recordings, and plays what it returns.

/** One held note of the voice. */
export interface HeldVoice {
  /** Mono samples, at the rate the glide is drawn at. */
  readonly data: Float32Array
  readonly rate: number
  /** The note it holds. */
  readonly midi: number
  /** Its gain, linear. */
  readonly level: number
  /** The held part, s: past its attack, before its own release. */
  readonly from: number
  readonly to: number
}

/** A recording cut into periods: ready to be laid out on any contour. */
export interface CutVoice extends HeldVoice {
  /** Where each period's fundamental peaks, samples (fractional). */
  readonly marks: Float64Array
}

/**
 * Two recordings are mixed this far either side of the middle between them,
 * as a part of the way from one to the other. The rest of the way is one
 * recording alone.
 */
const MIX_HALF = 0.25
/** The fundamental is read over this many periods either side of a mark. */
const READ_PERIODS = 2

const TAU = 2 * Math.PI

const hzOf = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)

/**
 * The fundamental's phase at `at` (samples), -PI..PI: 0 where it peaks. Read
 * through a Hann window READ_PERIODS either side, at the note's own pitch:
 * near enough for a held note with vibrato.
 *
 * The tone and the window each turn by one angle a sample, so both are
 * stepped on by a rotation. Asking for a cosine every sample was most of what
 * a slide cost to draw, and it is drawn on a phone with the singer waiting.
 */
function phaseAt(data: Float32Array, at: number, period: number): number {
  const half = READ_PERIODS * period
  const first = Math.max(0, Math.ceil(at - half))
  const last = Math.min(data.length - 1, Math.floor(at + half))
  const turn = TAU / period
  const turnCos = Math.cos(turn)
  const turnSin = Math.sin(turn)
  const open = Math.PI / half
  const openCos = Math.cos(open)
  const openSin = Math.sin(open)
  let toneCos = Math.cos(turn * (first - at))
  let toneSin = Math.sin(turn * (first - at))
  let winCos = Math.cos(open * (first - at))
  let winSin = Math.sin(open * (first - at))
  let cos = 0
  let sin = 0
  for (let n = first; n <= last; n++) {
    const heard = data[n] * (0.5 + 0.5 * winCos)
    cos += heard * toneCos
    sin += heard * toneSin
    const tone = toneCos * turnCos - toneSin * turnSin
    toneSin = toneSin * turnCos + toneCos * turnSin
    toneCos = tone
    const win = winCos * openCos - winSin * openSin
    winSin = winSin * openCos + winCos * openSin
    winCos = win
  }
  return Math.atan2(-sin, cos)
}

/**
 * Cuts a recording into periods: from one peak of its fundamental, a period
 * on, and back to the peak nearest there, to the end of the held part. So
 * the marks follow the recording's own vibrato.
 */
export function cutVoice(voice: HeldVoice): CutVoice {
  const { data, rate } = voice
  const period = rate / hzOf(voice.midi)
  const end = Math.min(voice.to * rate, data.length - 1 - 2 * period)
  const marks: number[] = []
  let at = voice.from * rate + period
  while (at < end) {
    at -= (phaseAt(data, at, period) / TAU) * period
    marks.push(at)
    at += period
  }
  return { ...voice, marks: Float64Array.from(marks) }
}

/** Which recordings sing `midi`, and how much of each: one, or two mixed. */
function mixAt(
  voices: readonly CutVoice[],
  midi: number,
): { readonly voice: CutVoice; readonly share: number }[] {
  const above = voices.findIndex((voice) => voice.midi > midi)
  if (above === 0) return [{ voice: voices[0], share: 1 }]
  if (above === -1) return [{ voice: voices[voices.length - 1], share: 1 }]
  const low = voices[above - 1]
  const high = voices[above]
  const way = (midi - low.midi) / (high.midi - low.midi)
  const into = Math.min(
    1,
    Math.max(0, (way - (0.5 - MIX_HALF)) / (2 * MIX_HALF)),
  )
  // Eased, so neither comes in or goes out on a corner.
  const share = into * into * (3 - 2 * into)
  if (share === 0) return [{ voice: low, share: 1 }]
  if (share === 1) return [{ voice: high, share: 1 }]
  return [
    { voice: low, share: 1 - share },
    { voice: high, share },
  ]
}

/**
 * The mark a voice has read to, `t` seconds in: forward through its held
 * part at its own speed, and back from the end of it, so a glide longer
 * than the recording has no seam.
 */
function markAt(voice: CutVoice, t: number): number {
  // The outer two are only there to be reached into.
  const last = voice.marks.length - 2
  const span = last - 1
  if (span < 1) return Math.max(0, Math.min(1, last))
  const along = (t * hzOf(voice.midi)) % (2 * span)
  return 1 + Math.round(along <= span ? along : 2 * span - along)
}

/**
 * Lays `data` over `out` from `first` to `last`, its sample `centre` on `at`,
 * under the half of a Hann window that closes `reach` samples from there.
 */
function layHalf(
  out: Float32Array,
  first: number,
  last: number,
  at: number,
  reach: number,
  data: Float32Array,
  centre: number,
  gain: number,
): void {
  // Whole samples between the two never change their distance: one offset,
  // and the same way between two samples of the recording all along.
  const offset = Math.floor(centre - at)
  const between = centre - at - offset
  const from = Math.max(first, -offset)
  const to = Math.min(last, data.length - 2 - offset)
  // The window, stepped on as in phaseAt.
  const turn = Math.PI / reach
  const turnCos = Math.cos(turn)
  const turnSin = Math.sin(turn)
  let winCos = Math.cos(turn * (from - at))
  let winSin = Math.sin(turn * (from - at))
  for (let n = from; n <= to; n++) {
    const here = data[n + offset]
    out[n] +=
      gain *
      (0.5 + 0.5 * winCos) *
      (here + (data[n + offset + 1] - here) * between)
    const win = winCos * turnCos - winSin * turnSin
    winSin = winSin * turnCos + winCos * turnSin
    winCos = win
  }
}

/** Lays one period of `voice`, a period either side of its mark, at `at`. */
function layPeriod(
  out: Float32Array,
  at: number,
  voice: CutVoice,
  mark: number,
  gain: number,
): void {
  const { data, marks } = voice
  const centre = marks[mark]
  const before = mark > 0 ? centre - marks[mark - 1] : marks[1] - centre
  const after =
    mark < marks.length - 1
      ? marks[mark + 1] - centre
      : centre - marks[mark - 1]
  const middle = Math.ceil(at)
  const first = Math.max(0, Math.ceil(at - before))
  const last = Math.min(out.length - 1, Math.floor(at + after))
  layHalf(out, first, middle - 1, at, before, data, centre, gain)
  layHalf(out, middle, last, at, after, data, centre, gain)
}

/**
 * `voices` (low to high, one rate) singing `midiAt(t)` for `seconds`. The
 * pitch is the contour's, the vowel the recordings' own, at their level.
 */
export function singContour(
  voices: readonly CutVoice[],
  midiAt: (t: number) => number,
  seconds: number,
): Float32Array {
  const rate = voices[0]?.rate ?? 48_000
  const out = new Float32Array(Math.ceil(seconds * rate))
  if (voices.length === 0) return out
  let at = 0
  while (at < out.length) {
    const t = at / rate
    const midi = midiAt(t)
    const period = rate / hzOf(midi)
    for (const { voice, share } of mixAt(voices, midi)) {
      if (voice.marks.length < 3) continue
      // Closer together, the periods overlap more and add up to more: down
      // by as much, so the level holds.
      const packed = period / (rate / hzOf(voice.midi))
      layPeriod(out, at, voice, markAt(voice, t), share * voice.level * packed)
    }
    at += period
  }
  return out
}
