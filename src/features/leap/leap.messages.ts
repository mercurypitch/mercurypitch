// ============================================================
// Leap, the messages: the room, the leap's names, its lamp and its result
// ============================================================
//
// TRANSLATOR NOTE. Leap is a room where Merc sings a note and names a
// leap, and the singer sings his note, then leaps to the target: a note
// that far above or below it. Merc stands on a ledge at his note's height;
// the target is a far ledge with a lantern, lit when the voice lands on
// it. "Leap" is the room's name: keep it as the app names its rooms.
//
//   a leap      the jump from one note to the next, named by its size
//               and its way ("Up a fifth", "Down an octave")
//   a size      the interval between the two notes, as a musician names
//               it: minor third, major third, fourth, fifth, minor
//               sixth, sixth (major sixth at the level that also asks
//               for the minor one), octave
//   landed      the voice held on the target long enough
//
// A leap's name has two forms: `leap` stands alone, on its lamp, on the
// result's rows and at the start of a sentence ("Up a fifth"); `leapInLine`
// sits inside a sentence, where `{leap}` is ("then leap up a fifth"). Each
// is a `select` by the leap's way and the English article its size takes:
// `up-a`, `up-an`, `down-a`, `down-an` ("an" for the octave only). Write
// each case as your language says it with any size.
//
// `{size}` is a size's name, from `size`. `{note}` is always a note's name
// ("D4", "C#4"), never translated. `{level}` is the level's name as the
// level control shows it: Learning, Singer or Professional. `{song}` is a
// song's title in full, from `songTitle`.
//
// Three songs open on a leap, each a melody the room was built from: name
// each as your country knows that melody, or leave it in English where it
// has no name of its own there. A song cannot be swapped for another.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The mic, by its name to a screen reader ──
  // At rest: what a tap starts.
  start: "Start: hear Merc's note, then leap",
  // While Merc sings his note (and at Learning, the target too).
  listen: 'Listen to Merc. Tap to stop',
  // After a leap, before the next.
  nextLeap: 'The next leap is coming. Tap to stop',

  // ── The chip over the stage ──
  // Which leap of the run: `{index}` of `{n}`, the run's leaps.
  leapOf: plural({ other: 'Leap {index} of {n}' }),
  // A leap that landed, on the target.
  landedOn: 'Landed: {note}',
  // A leap missed: the target it was.
  itWas: 'It was {note}',

  // ── A leap's name ──
  size: select({
    'minor-third': 'minor third',
    'major-third': 'major third',
    fourth: 'fourth',
    fifth: 'fifth',
    'minor-sixth': 'minor sixth',
    sixth: 'sixth',
    'major-sixth': 'major sixth',
    octave: 'octave',
  }),
  leap: select({
    'up-a': 'Up a {size}',
    'up-an': 'Up an {size}',
    'down-a': 'Down a {size}',
    'down-an': 'Down an {size}',
  }),
  leapInLine: select({
    'up-a': 'up a {size}',
    'up-an': 'up an {size}',
    'down-a': 'down a {size}',
    'down-an': 'down an {size}',
  }),

  // ── The songs that open on a leap, by its size ──
  // In full, on the result's rows: Wagner's Bridal Chorus on a fourth, the
  // nursery tune on a fifth and the Scottish song on a sixth.
  songTitle: select({
    fourth: 'Here Comes the Bride',
    fifth: 'Twinkle, Twinkle, Little Star',
    sixth: 'My Bonnie Lies over the Ocean',
  }),
  // The same, as Merc says it inside a line (merc-lines.messages.ts).
  songShort: select({
    fourth: 'Here Comes the Bride',
    fifth: 'Twinkle, Twinkle',
    sixth: 'My Bonnie',
  }),

  // ── The leap's lamp, under the chip ──
  // To a screen reader: `{leap}` in line, then how it stands.
  lampSaid: 'The leap: {leap}, {state}',
  lampState: select({ toCome: 'to sing', landed: 'landed', missed: 'missed' }),

  // ── What a screen reader hears, from the room's one live region ──
  // The singer's turn: `{leap}` in line.
  singSaid: "Your turn. Sing Merc's note, then leap {leap}.",
  // At the result: leaps landed, of the run's `{n}`.
  landedLine: plural({ other: '{landed} of {n} landed' }),

  // Over the mic, in the singer's turn: his note again.
  hearAgain: 'Hear Merc again',

  // ── The result ──
  // Leaps landed, of the run's `{n}`: the result's count.
  landedOf: plural({ other: '{landed} of {n}' }),
  // Under it: the landed leaps' time from Merc's note to the target, on
  // average, in seconds: `{seconds}` is the time as the app writes it,
  // "0.6", and stays as given.
  detail: 'Landed in {seconds} s on average',
  landedAt: 'Leaps landed at {level}',
  // The list of the run's leaps, and what a tap on one does.
  byLeap: 'By leap',
  tapToHear: 'Tap one to hear it',
  // A leap's row: its tries landed, of its `{n}`.
  rowCount: plural({ other: '{landed} of {n}' }),
  // The row to a screen reader: the leap, then its tries landed, of its
  // `{n}`, then what a tap does. With a song that opens on the leap, its
  // title after the leap.
  rowSaid: plural({ other: '{leap}, {landed} of {n} landed. Hear it again' }),
  rowSaidSong: plural({
    other: '{leap}, {song}, {landed} of {n} landed. Hear it again',
  }),

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Fourths and fifths up. Merc sings both notes and names the song, then you match him.',
  levelSinger:
    'Fourths, fifths and sixths up. Merc sings his note and names the song; you find the leap.',
  levelProfessional:
    'Thirds to the octave, up and down, named by the interval alone, and less room around the note.',
} as const

export type LeapMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   leapOf, landedOn, itWas
 *                 the chip over the stage: 224.5 px of Inter 600 at 14 px
 *                 (7.03 px a character), 31 drawn, as the kit's stopOf
 *   leap, size    a leap's name: on the lamp under the chip, 210.3 px of
 *                 Inter 700 at 13 px (6.58), 31 drawn, and on a result's
 *                 row, in Inter 600 at 15 px (7.53) beside its tries' marks
 *                 and the count. Learning and Singer ask for a fourth, a
 *                 fifth or a sixth up to three times: 176 px, 23 drawn.
 *                 Professional asks for each leap once, a third, a sixth
 *                 with its kind and an octave among them: 216 px, 28
 *                 drawn. On a phone 360 px wide both have 14 px less. A
 *                 size takes 13 ("minor sixth" is 11), and a leap 27 with
 *                 it, `{size}` counting 6 as written: 20. French's "tierce
 *                 mineure" is 14: "Une tierce mineure plus haut" is 181.7 px
 *                 on the lamp and 207.7 of the row's 216, and takes a second
 *                 line on a phone 360 px wide
 *   hearAgain     over the mic: 292.3 px of Inter 600 at 15 px (7.53)
 *   landedOf      the result's count: 261.3 px of Inter 700 at 56 px with
 *                 -1.12 px between letters (27.57), 9 drawn
 *   detail        the line under it: 260.4 px of Inter 600 at 18 px
 *                 (9.04), 28 drawn. German's 30 are 249.5 px
 *   landedAt      the level's note under that: 256.7 px of Inter 600 at
 *                 14 px (7.03), 36 drawn. German's longest level is
 *                 "Einstieg": with it the line is 246.2 px
 *   byLeap, tapToHear
 *                 the card's heading and its hint share a row of 294.9 px:
 *                 10 of Inter 600 at 13 px in capitals with 1.04 px between
 *                 letters (8.99), and 31 of Inter 500 at 13 px (6.48)
 *   rowCount      a row's count, 6 drawn (Inter 600 at 13 px, 6.53): more
 *                 takes the row's name's room. German's "4 von 4" is
 *                 47.1 px, 10.3 more than the English, and its longest
 *                 leaps leave the row 31.7 px or more
 *
 * A run has six leaps, so `{index}`, `{landed}` and `{n}` are 1 character
 * as drawn; `{note}` is 3 ("C#4"), `{seconds}` 4 ("10.0") and `{level}` 12
 * ("Professional"). Each budget gets back what its placeholders count over
 * that as written, or gives up what they draw over it: leapOf 39,
 * landedOn and itWas 34, landedOf 18, detail 33, landedAt 31, rowCount 15;
 * and for German detail 35, landedAt 35 and rowCount 16.
 */
const BUDGETS = {
  leapOf: 39,
  landedOn: 34,
  itWas: 34,
  size: 14,
  leap: 20,
  hearAgain: 38,
  landedOf: 18,
  detail: 35,
  landedAt: 35,
  byLeap: 10,
  tapToHear: 31,
  rowCount: 16,
} as const

export const LEAP = /* @__PURE__ */ defineCopy(
  'i18n:leap',
  EN,
  {
    es: () => import('./leap.messages.es'),
    de: () => import('./leap.messages.de'),
    fr: () => import('./leap.messages.fr'),
    it: () => import('./leap.messages.it'),
    hr: () => import('./leap.messages.hr'),
  },
  { budgets: BUDGETS },
)
