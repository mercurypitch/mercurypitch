// ============================================================
// Voice Mirror — "Sing the Universe" target melodies (spec v2).
//
// Short melodies sonified from real astronomical data, scored by
// the same octave-folded match engine as Task C. Each melody is
// stored as semitone offsets from a root; the root is chosen at
// runtime so the melody sits inside the singer's detected range.
// Pure data + math: no DOM, no audio. A melody's words are messages
// (cosmic-melodies.messages.ts), read where they are drawn.
// ============================================================

import { COSMIC } from './cosmic-melodies.messages'

export interface CosmicNote {
  /** Semitone offset from the melody root. */
  offset: number
  /** Relative duration (1 = one beat). */
  beats: number
}

export interface CosmicMelody {
  id: string
  readonly name: string
  /** One-line "what you are singing". */
  readonly blurb: string
  /** Where the data comes from. */
  readonly source: string
  /** Pins the root to a pitch class 0–11 (e.g. 10 = A#/B♭) when the note
   *  itself is the point, as with the Perseus B♭. */
  rootPitchClass?: number
  notes: CosmicNote[]
}

/** A melody of the list, its words read from the messages under its id. */
function melody(
  id: 'orion' | 'pulsar-clock' | 'perseus',
  data: Pick<CosmicMelody, 'notes' | 'rootPitchClass'>,
): CosmicMelody {
  return {
    ...data,
    id,
    get name() {
      return COSMIC.melody(id)
    },
    get blurb() {
      return COSMIC.blurb(id)
    },
    get source() {
      return COSMIC.source(id)
    },
  }
}

export const COSMIC_MELODIES: CosmicMelody[] = [
  melody('orion', {
    // Declination (degrees): Mintaka −0.30, Alnilam −1.20, Alnitak −1.94,
    // Bellatrix +6.35, Betelgeuse +7.41 → rounded to semitone offsets.
    notes: [
      { offset: 0, beats: 1 }, // Mintaka
      { offset: -1, beats: 1 }, // Alnilam
      { offset: -2, beats: 1 }, // Alnitak
      { offset: 6, beats: 1 }, // Bellatrix
      { offset: 7, beats: 2 }, // Betelgeuse
    ],
  }),
  melody('pulsar-clock', {
    // Spin frequency (Hz), octave-folded to one register, nearest semitone,
    // written relative to the Crab pulsar:
    //   Crab 29.6 Hz → A# · Vela 11.19 Hz → F (−5) · PSR B1919+21
    //   0.748 Hz → G (−3) · PSR B1937+21 641.9 Hz → E (−6) ·
    //   Geminga 4.22 Hz → C# (−9).
    notes: [
      { offset: 0, beats: 1 }, // Crab
      { offset: -5, beats: 1 }, // Vela
      { offset: -3, beats: 1 }, // PSR B1919+21 (the first pulsar found)
      { offset: -6, beats: 1 }, // PSR B1937+21 (millisecond pulsar)
      { offset: -9, beats: 2 }, // Geminga
    ],
  }),
  melody('perseus', {
    rootPitchClass: 10, // it has to be a B♭
    notes: [{ offset: 0, beats: 4 }],
  }),
]

/**
 * Choose concrete MIDI notes for a melody inside the singer's range: the
 * root centers the melody on the range center (snapped to rootPitchClass
 * when pinned), and any note that still falls outside is octave-folded in,
 * then clamped for ranges narrower than an octave. Match scoring is
 * octave-folded anyway (§4.2) — this fitting is about playing reference
 * tones the singer can comfortably imitate.
 */
export function fitMelodyToRange(
  melody: CosmicMelody,
  lowMidi: number,
  highMidi: number,
): number[] {
  // Reference tones need at least an octave of room: folding into a
  // sub-octave window cannot reach every pitch class (the Perseus B♭ pin),
  // and clamping would collapse distinct melody notes onto one pitch.
  // Scoring is octave-folded anyway (§4.2), so a tone slightly outside a
  // very narrow detected range is still fair — and singable.
  let lo = lowMidi
  let hi = highMidi
  if (hi - lo < 12) {
    lo = Math.round(lo - (12 - (hi - lo)) / 2)
    hi = lo + 12
  }

  const center = (lo + hi) / 2
  const meanOffset =
    melody.notes.reduce((sum, n) => sum + n.offset, 0) / melody.notes.length
  let root = Math.round(center - meanOffset)

  if (melody.rootPitchClass !== undefined) {
    const currentClass = ((root % 12) + 12) % 12
    const up = (melody.rootPitchClass - currentClass + 12) % 12
    root += up <= 6 ? up : up - 12
  }

  // Octave-fold into the (≥ one octave) window: terminates inside it and
  // preserves each note's pitch class.
  return melody.notes.map((note) => {
    let midi = root + note.offset
    while (midi > hi) midi -= 12
    while (midi < lo) midi += 12
    return midi
  })
}
