// ============================================================
// Sing It in Time, the messages
// ============================================================
//
// TRANSLATOR NOTE. Sing It in Time is a drill of the website's Exercises page.
// A tune of two bars stands on a staff, the five lines music is written on.
// Merc, the website's mascot, sings the note do, a click counts one bar of four
// beats, and then the singer reads the tune and sings it while the beat goes
// on. Three tunes are a run. Its name comes from
// src/stores/exercise-titles.messages.ts.
//
//   do, re, mi, fa, so, la, ti   the seven notes of a key, from its home note
//            up. They are the same in every language, here and under the notes.
//            {note} is one of them, in small letters. Where it begins a line
//            the program writes it with a capital: "Mi, on 3."
//   {key}    a key by its letter, "C" or "B♭", the same in every language
//   {beat}   one of the four beats of a bar, 1 to 4, as a musician counts them
//   in tune  on the note, neither too high (sharp) nor too low (flat). But "in
//            tune 2" is the second tune of a run
//   early, late   before its beat and after it
//   BPM      beats in a minute
//
// Merc speaks to the singer as a friend, and "I" is him. His lines are read
// while one sings, so keep them as short as they are.
//
// The help behind the drill's "?" (`singInTime3` in drill-help.messages.ts)
// names the switch "Click while I sing": use the same words there and here.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  // What Merc says first. His do is a sound he sings.
  brief:
    "I give you do, then the click counts one bar. Keep reading: the beat won't wait.",
  // Under it, small, what a run is made of. {notes} says which notes its tunes
  // have and how far they go from one to the next: one of the seven after it,
  // from the easiest level to the hardest. A quarter is a note of one beat, a
  // half one of two, and an eighth half a beat. A step goes to the very next
  // note of the scale, and a leap further: a third, a fourth and so on are the
  // names of how far.
  facts: '3 tunes · {bpm} BPM · {notes}',
  notes: select({
    steps: 'quarters, steps',
    halves: 'quarters and halves, steps',
    thirds: 'quarters and halves, steps and thirds',
    fourth: 'quarters, halves and eighths, leaps up to a fourth',
    fifth: 'quarters, halves and eighths, leaps up to a fifth',
    sixth: 'quarters, halves and eighths, leaps up to a sixth',
    octave: 'quarters, halves and eighths, leaps up to an octave',
  }),
  // Merc's line while he plays the whole example.
  example:
    'Listen: do, the count-in, then the tune on the beat, in {key} major.',
  // Two small texts over the staff, one at each end: which tune it is and its
  // key, and how fast it goes. After a run the staff has the first tune of the
  // next one.
  tune: 'Tune {n} of {total} · in {key}',
  nextTune: 'Next tune · in {key}',
  tempo: '{bpm} BPM',
  // Two buttons under it: one plays the note do, and the other shows or hides
  // do, re, mi under the notes and says which of the two it is.
  hearDo: 'Hear do',
  names: select({ on: 'Names on', off: 'Names off' }),
  // A switch, with a line under it for each way it can stand.
  click: 'Click while I sing',
  clickNote: select({
    on: 'The click goes on under your singing.',
    off: 'Off: the click counts you in, then the beat is shown.',
  }),

  // ── A run: what Merc says ──
  // While he sings his do.
  thisIsDo: 'This is do. The tune is in {key} major.',
  // The four beats before the tune, as a teacher counts a class in. Each
  // replaces the one before it.
  count: select({
    '1': 'One.',
    '2': 'One, two.',
    '3': 'One, two, ready.',
    '4': 'One, two, ready, sing!',
  }),
  // A line for each note as its beat comes. A note of two beats is held over
  // the next one, {next}. "The and of 2" is the middle between 2 and 3: one
  // counts "one and two and".
  note: select({
    on: '{note}, on {beat}.',
    hold: '{note}, on {beat}, hold {next}.',
    and: '{note}, on the and of {beat}.',
  }),
  // The same where the names are hidden.
  noteHidden: select({
    on: 'On {beat}.',
    hold: 'On {beat}, hold {next}.',
    and: 'On the and of {beat}.',
  }),

  // ── A run: over and under the staff ──
  // At the right end over it, in place of the tempo: where the tune is, or
  // that it is being counted in, or that Merc has heard it to its end.
  place: 'Bar {bar} · beat {beat}',
  countIn: 'Count-in',
  tuneHeard: 'Tune {n} heard',
  // Under it, in capitals beside four dots that light up one after another:
  // the click that counts in, the click under the singing, or the beat alone.
  pulse: select({ count: 'COUNT', click: 'CLICK', beat: 'BEAT' }),

  // ── After each tune ──
  // What Merc says of it, at most two sentences. The first counts its notes:
  // {n} is how many there are, from 5 to 10.
  noVoice: "I didn't hear you that time. Sing out on the next one.",
  allOnBeat: plural({ other: 'All {n} in tune, on the beat.' }),
  allInTune: plural({ other: 'All {n} in tune.' }),
  someInTune: plural({ other: '{inTune} of {n} in tune.' }),
  // The second is about one note: it was not heard, or came in early or late,
  // or sat under its place (flat) or over it (sharp), or both. A touch is a
  // little.
  notHeard: "We didn't hear a steady note on {note}.",
  slip: select({
    early: '{note} came in early.',
    late: '{note} came in late.',
    earlyFlat: '{note} came in early and a touch flat.',
    earlySharp: '{note} came in early and a touch sharp.',
    lateFlat: '{note} came in late and a touch flat.',
    lateSharp: '{note} came in late and a touch sharp.',
    touchFlat: '{note} sat a touch flat.',
    touchSharp: '{note} sat a touch sharp.',
    flat: '{note} sat flat.',
    sharp: '{note} sat sharp.',
  }),

  // ── After a run: what Merc says ──
  // The same of the one note of the run that is most worth singing again, so
  // with the tune it is in: 1, 2 or 3.
  slipInTune: select({
    early: '{note} in tune {tune} came in early.',
    late: '{note} in tune {tune} came in late.',
    earlyFlat: '{note} in tune {tune} came in early and a touch flat.',
    earlySharp: '{note} in tune {tune} came in early and a touch sharp.',
    lateFlat: '{note} in tune {tune} came in late and a touch flat.',
    lateSharp: '{note} in tune {tune} came in late and a touch sharp.',
    touchFlat: '{note} in tune {tune} sat a touch flat.',
    touchSharp: '{note} in tune {tune} sat a touch sharp.',
    flat: '{note} in tune {tune} sat flat.',
    sharp: '{note} in tune {tune} sat sharp.',
  }),
  // What to do about it, behind that: for one that sat flat or sharp, and for
  // one that came in early or late. {before} and {beat} are two beats in a
  // row, "3, 4".
  findIt: 'Hear do in your head, find {note} from it, then sing it again.',
  countIt: 'Count {before}, {beat} out loud once, then sing it again.',
  notHeardInTune:
    "We didn't hear a steady note on {note} in tune {tune}. Keep the beat going, and come in on the next note.",
  // One of these where no note is worth it, where nothing was heard at all,
  // and where the singer stopped the run.
  allGood: 'Every note in tune and on the beat. Ready for the next level.',
  // The same at the last level, which has no next one: the first sentence.
  allGoodLast: 'Every note in tune and on the beat.',
  allButLate:
    'Every note in tune. You came in after the beat, so I counted from your first note: try coming in on 1.',
  nothingHeard:
    "I didn't hear a note. Check the microphone, then sing along on the next run.",
  stopped:
    'Stopped before the end, so that one was practice. The notes you sang are below.',

  // ── After a run: the card ──
  // {inTune} is in bold. Under it, where the run was good enough for it.
  result: plural({
    other: '{inTune} of {n} notes in tune · {onTime} on the beat',
  }),
  levelUp: 'Level {level} is open: {bpm} BPM',
  // The head of a small table, left and right: every note of the run, each
  // with a mark that stands left for early and right for late.
  noteByNote: 'Note by note',
  earlyLate: 'Early · late',
  // A screen reader's name for the button beside each tune, which plays it
  // once more as it should go, and Merc's line while it does.
  hearTune: 'Hear tune {n} as it goes',
  again: 'Listen: tune {n} on the beat, as it goes.',
  // Under the table.
  counted: "Counted from your first note, so a late start isn't a wrong note.",

  // ── The staff, for a screen reader ──
  // It hears the clef, the sign that says which notes the lines are, then the
  // key, its signature and the tune. {signature} is one of the seven after it,
  // and {first} and {second} are the notes of the two bars, with ", " between
  // them.
  staff: select({
    treble:
      'Treble staff in {key} major, {signature}, four four time. Bar 1: {first}. Bar 2: {second}.',
    bass: 'Bass staff in {key} major, {signature}, four four time. Bar 1: {first}. Bar 2: {second}.',
  }),
  // The signs at the start of the staff, which count for the whole tune.
  signature: select({
    none: 'no key signature',
    sharp1: 'key signature: one sharp, f sharp',
    sharp2: 'key signature: two sharps, f sharp and c sharp',
    sharp3: 'key signature: three sharps, f sharp, c sharp and g sharp',
    flat1: 'key signature: one flat, b flat',
    flat2: 'key signature: two flats, b flat and e flat',
    flat3: 'key signature: three flats, b flat, e flat and a flat',
  }),
  // A note among them: "mi", or by its letter where the names are hidden, "F
  // sharp". One of two beats is held, and one of half a beat is short.
  sharp: '{letter} sharp',
  flat: '{letter} flat',
  held: '{note} held',
  short: '{note} short',
} as const

export type SingInTimeMessages = typeof EN

/**
 * The longest text of each tight slot, measured in the web app at 390 px wide.
 * The small texts over the staff and the notes are JetBrains Mono at 10.56 px
 * in capitals, 7.4 px each, and two of them share a line:
 *
 *   before a run   318 px, for `tune` or `nextTune` with 24 letters as they
 *                  are drawn, and `tempo` with 17
 *   in a run       342 px, for `tune` with its 24, and `place`, `countIn` or
 *                  `tuneHeard` with 20
 *   the notes      272 px, for `noteByNote` and `earlyLate`
 *   the buttons    `hearDo` and `names`, 133 px inside each, of Inter 600 at
 *                  13.44 px (7.5 px a letter), the first beside a picture
 *
 * A placeholder counts as written. Each of these holds one digit, the tempo two
 * and a key a letter with its sign at most, so a limit gives the difference
 * back: 11 for `tune`, 9 for `place`. Nothing is cut: a longer pair takes a
 * second line, as one at its full length does on a phone of 360 px or less.
 */
const BUDGETS = {
  tune: 35,
  nextTune: 27,
  tempo: 20,
  place: 29,
  countIn: 20,
  tuneHeard: 22,
  hearDo: 14,
  names: 16,
  noteByNote: 17,
  earlyLate: 18,
} as const

export const SING_IN_TIME = /* @__PURE__ */ defineCopy(
  'i18n:sing-in-time',
  EN,
  {},
  { budgets: BUDGETS },
)
