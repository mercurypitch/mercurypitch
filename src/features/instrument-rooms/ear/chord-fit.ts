// ============================================================
// Chord fit: whether what sounds is the chord that was asked for
// ============================================================
//
// One pitch cannot answer for a chord: strummed perfectly, a third of the
// room's test chords had none of their notes named. But the room knows which
// notes it asked for, so it need not guess. What sounds is folded into the
// twelve notes of an octave, and so are the notes asked for with their
// overtones; how alike the two are is the fit, 0 to 1.
//
// Rendered with two guitars and a piano, off by up to 12 cents and with some
// noise, 200 ms after the strum: at FITS 97 of 100 right chords pass, none a
// semitone or a tone away, and 4 of 100 with two or more other notes. A chord
// one note away (A for A minor) passes four times in ten.

/** From this on it is the chord. */
export const FITS = 0.72

/** The semitones looked at: below D2 a phone hears next to nothing. */
const LOW = 38
const HIGH = 100
const OVERTONES = 8
/** Each overtone this much softer than the one below it. */
const FALL = 0.75

/** The strength of the twelve notes, C first, in a spectrum in decibels. */
export function octaveOf(
  spectrum: Float32Array,
  sampleRate: number,
): Float64Array {
  const octave = new Float64Array(12)
  const hertzPerBin = sampleRate / 2 / spectrum.length
  for (let midi = LOW; midi <= HIGH; midi += 1) {
    const from = (440 * 2 ** ((midi - 69.5) / 12)) / hertzPerBin
    const to = (440 * 2 ** ((midi - 68.5) / 12)) / hertzPerBin
    let loudest = Number.NEGATIVE_INFINITY
    // At least one bin, where a semitone is narrower than that.
    for (let bin = Math.ceil(from); bin <= Math.max(from + 1, to); bin += 1)
      loudest = Math.max(loudest, spectrum[bin] ?? Number.NEGATIVE_INFINITY)
    octave[midi % 12]! += 10 ** (loudest / 20)
  }
  return octave
}

/** The same twelve, as these notes would sound. */
export function octaveFor(notes: readonly number[]): Float64Array {
  const semitones = new Map<number, number>()
  for (const midi of notes)
    for (let overtone = 1; overtone <= OVERTONES; overtone += 1) {
      const at = Math.round(midi + 12 * Math.log2(overtone))
      if (at < LOW || at > HIGH) continue
      const strength = FALL ** (overtone - 1)
      semitones.set(at, Math.max(semitones.get(at) ?? 0, strength))
    }
  const octave = new Float64Array(12)
  for (const [midi, strength] of semitones) octave[midi % 12]! += strength
  return octave
}

/** How alike two octaves are, whatever their loudness: 0 to 1. */
export function fitOf(heard: Float64Array, asked: Float64Array): number {
  let [both, one, other] = [0, 0, 0]
  for (let index = 0; index < 12; index += 1) {
    both += heard[index]! * asked[index]!
    one += heard[index]! ** 2
    other += asked[index]! ** 2
  }
  return one === 0 || other === 0 ? 0 : both / Math.sqrt(one * other)
}
