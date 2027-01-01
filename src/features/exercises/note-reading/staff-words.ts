// ============================================================
// A staff in words: where a note sits, its name, and the key signature
// ============================================================
//
// What a screen reader is given for a drill's staff, and what Merc says of a
// note after a miss. The lessons' kit says the same of its own staffs
// (kit/staff-places.ts, kit/staff-key.ts, kit/notes.ts) in English, as the
// lessons are. The drills follow the page's language, so they say it in
// messages of their own, and staff-words.test.ts holds the two to one
// English.

import { formatPlainList } from '@/lib/i18n/format'
import type { Clef, KeySig, Spelled } from './staff-kit'
import { isLine, keyLetters, ledgersOf } from './staff-kit'
import { STAFF_WORDS } from './staff-words.messages'

/** The places on the staff and the one past each end of it, from below. */
const PLACES = [
  'justBelow',
  'bottomLine',
  'bottomSpace',
  'secondLine',
  'secondSpace',
  'middleLine',
  'thirdSpace',
  'fourthLine',
  'topSpace',
  'topLine',
  'justAbove',
] as const

/** The counts of ledger lines that are said in words. */
const LEDGERS = ['1', '2', '3', '4', '5', '6'] as const

/** Where a note at `place` sits: "the second line", "one ledger line below". */
export function placeSaid(place: number, clef: Clef): string {
  const near = PLACES[place + 1]
  if (near !== undefined) return STAFF_WORDS.place(near)
  const n = ledgersOf(place, clef).length
  const count = LEDGERS[n - 1]
  const below = place < 0
  if (isLine(place)) {
    if (count === undefined) {
      return below
        ? STAFF_WORDS.linesBelowMany(n)
        : STAFF_WORDS.linesAboveMany(n)
    }
    return below ? STAFF_WORDS.linesBelow(count) : STAFF_WORDS.linesAbove(count)
  }
  if (count === undefined) {
    return below ? STAFF_WORDS.belowLinesMany(n) : STAFF_WORDS.aboveLinesMany(n)
  }
  return below ? STAFF_WORDS.belowLines(count) : STAFF_WORDS.aboveLines(count)
}

const SIGNS: Readonly<
  Record<number, 'sharp' | 'flat' | 'doubleSharp' | 'doubleFlat' | undefined>
> = { [-2]: 'doubleFlat', [-1]: 'flat', 1: 'sharp', 2: 'doubleSharp' }

/** A note by its letter and its sign, no octave: "C sharp", "G". */
export function noteSaid(note: Spelled): string {
  const sign = SIGNS[note.alter]
  return sign === undefined
    ? note.letter
    : STAFF_WORDS.signed(sign, { letter: note.letter })
}

/** The counts of sharps or flats a key signature may have. */
const COUNTS = ['1', '2', '3', '4', '5', '6', '7'] as const

/** "key signature: two sharps, F sharp and C sharp", or "no key signature". */
export function signatureSaid(key: KeySig): string {
  const count = COUNTS[key.count - 1]
  if (count === undefined) return STAFF_WORDS.noSignature
  const signs = formatPlainList(
    keyLetters(key).map((letter) => STAFF_WORDS.signed(key.sign, { letter })),
  )
  return key.sign === 'sharp'
    ? STAFF_WORDS.sharps(count, { signs })
    : STAFF_WORDS.flats(count, { signs })
}
