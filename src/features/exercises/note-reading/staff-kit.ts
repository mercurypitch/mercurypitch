// ============================================================
// The drills' one door to the lessons' staff
// ============================================================
//
// Read the Note, Sing It in Time and Sight-Singing read the staff as Lesson
// 15 teaches it, so they borrow the lessons' own arithmetic and outlines rather than
// keeping a second copy: where a note sits, and the syllable a note takes in
// its key (kit/staff-places.ts), how a note is spelled (kit/notes.ts), where
// a key signature's signs sit (kit/staff-key.ts), and the clefs, the
// notehead and the sharp and flat (kit/glyphs.ts, kit/staff-glyphs.ts).
// Every one of those is pure: no page, no sound.
//
// What the lessons call a place, a note and a signature (`placeWords`,
// `wordName`, `keyWords`) is English, as the lessons are. The drills say it
// in the page's language (staff-words.ts), and a test holds the two to one
// English. Sing It in Time says its key signatures in messages of its own.
//
// They come through this one file so that the drills' debt to another
// feature is written in one place, and moving the kit's staff below the
// features one day is a change to this file alone.

export { G_CLEF_PATH } from '@/features/lessons/kit/glyphs'
export type { Letter, Spelled } from '@/features/lessons/kit/notes'
export {
  flatOf,
  sharpOf,
  signName,
  spellOn,
  spellScale,
  wordName,
} from '@/features/lessons/kit/notes'
export {
  F_CLEF_PATH,
  FLAT_PATH,
  NOTEHEAD_PATH,
  NOTO_GLYPHS,
  SHARP_PATH,
} from '@/features/lessons/kit/staff-glyphs'
export type { KeySig } from '@/features/lessons/kit/staff-key'
export {
  keyAlter,
  keyLetters,
  keyOfScale,
  keyPlaces,
  keyWords,
} from '@/features/lessons/kit/staff-key'
export type { Clef } from '@/features/lessons/kit/staff-places'
export {
  diatonicOf,
  isLine,
  ledgersOf,
  midiOf,
  noteAt,
  placeOf,
  placeWords,
  SOLFA,
  spelledAt,
  syllableOf,
} from '@/features/lessons/kit/staff-places'
