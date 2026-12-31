// ============================================================
// Home's words, and what Gravity shares of them: a key is planted, one
// note sounds, and the singer names its degree
// ============================================================
//
// TRANSLATOR NOTE. Home and Gravity are two Ear Lab drills on one question:
// where does a note sit in its key? A cadence of four chords plants the key,
// then one note sounds, and the singer says which degree of the scale it is,
// on a pad, or by singing or playing it back into the microphone. Home asks
// over the seven notes of the scale and Gravity over all twelve; what only
// Gravity says is in gravity-drill.messages.ts. A wrong answer plays the
// note again and lets it fall to the tonic, the key's home note.
//
// `{degree}` and `{pick}` are degrees, written by code: `{degree}` what the
// note was, `{pick}` what the singer answered. In a verdict English says a
// degree by its syllable and its number, "Fa (4)" or "Te (♭7)". A language
// in which Do Re Mi are the names of the notes gets the number alone, "4" or
// "♭7": there a sentence must read right around a bare number. On the marks
// of the plate a degree is its number in every language.
//
// `{cents}` is how far a sung note was off, in hundredths of a semitone,
// before the sign ¢. `{ear}` and `{voice}` are two ratings, numbers near
// 1000.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Home, on its "?" sheet ──
  // What the drill trains: the faculty, by its own name (Function), and what
  // is asked about it.
  measures: '{faculty} · degree',
  // La and Sol are the sixth and the fifth degree here, not notes: a language
  // that calls the notes themselves Do, Re, Mi writes them as degrees.
  description:
    'A short cadence tells your ear where home is. Then one note sounds. Name its scale degree. This is the hearing that transfers to real music: not “a major sixth”, but “that note is La, and it wants to fall to Sol”.',

  // ── Before a run ──
  // What Home asks, said by Merc beside the pad that begins it.
  prompt: 'A cadence plants the key, then one note sounds. Name its degree.',
  // Under the pad, where the singer chose to answer by voice: how a sung
  // answer is read. "Mic mode" is answering into the microphone.
  singNote:
    'Mic mode answers by ear alone (no buttons to luck into) and reads your intonation on every note. Octave does not matter; sing or play the degree anywhere comfortable.',
  // While the phone asks for the microphone.
  micWaiting: 'Waiting for the microphone…',

  // ── The answer is due, said over the stage ──
  // On the pads; also the pads' name to a screen reader.
  question: 'Which degree was that?',
  // By voice; and once more, when the microphone heard no clear note.
  sing: 'Sing or play the degree you heard…',
  unclear: 'Did not catch that. Once more, louder and steadier.',
  // Pinned at the foot of the stage while a sung answer is due.
  listening: 'Listening for your note',
  // The big microphone's name to a screen reader, by where the question is:
  // the cadence plays, the note sounds, the answer is due, the verdict holds
  // before the next question.
  mic: select({
    key: 'The key',
    note: 'The note',
    answer: 'Listening',
    verdict: 'Next',
  }),

  // ── The verdict ──
  // Right, and sung in tune; right, and sung off it. A right answer on the
  // pads is "Yes. Fa (4).", from identification-drill.messages.ts.
  rightInTune: 'Yes. {degree}, dead in tune.',
  rightOff: select({
    sharp: 'Yes. {degree}, {cents}¢ sharp.',
    flat: 'Yes. {degree}, {cents}¢ flat.',
  }),
  // Wrong: the note plays again and falls to the tonic, "home".
  wrong: 'That was {degree}. Hear it fall home.',
  // Neither: the microphone heard no clear note twice.
  skipped: 'No clear take. That was {degree}. Round skipped, rating untouched.',

  // ── The room's header ──
  // After the kind of run and a dot ("rated run · sung answers"): how this
  // run's answers are given, into the microphone or on the pads.
  answersBy: select({ mic: 'sung answers', tap: 'tapped answers' }),

  // ── The plate after a run ──
  // Where a sung run's rating lives, under its number: the voice's own, and
  // the voice's on a lesson's set of some of the degrees. A tapped run's is
  // "Function rating", from identification-drill.messages.ts.
  voiceRating: 'Voice rating',
  voiceRatingSet: 'Voice rating on this set',
  // A round's mark: named right, skipped, missed.
  markRight: 'Degree {degree}',
  markSkipped: 'Degree {degree} (skipped)',
  markMissed: 'Degree {degree} (answered {pick})',
  // The questions the microphone heard no clear note for.
  skippedCount: plural({ other: '{n} skipped (unclear)' }),
  // How far off a right note sat, in the middle of the run's right ones.
  voiceOff: 'Voice typically {cents}¢ off when right',
  // The two ratings against each other, once both are there: `{ear}` is the
  // tapped answers', `{voice}` the sung ones'.
  earWithVoice: 'Ear and voice are moving together.',
  earLeads:
    'Your ear (tap {ear}) leads your voice (sing {voice}). The hearing is there; drill the production.',
  voiceLeads:
    "Your voice (sing {voice}) leads your ear (tap {ear}). That's rare, and worth more tap rounds.",
} as const

export type HomeDrillMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   answersBy     under the drill's name, after the kind of run and a dot:
 *                 248 px of Inter 500 at 13 px (6.48 px a character), 38
 *                 drawn for the two. The kind of run has 21 of them and
 *                 " · " has 3. French's longest two, "Compte pour ta cote ·
 *                 sur les touches", are 232.7 px
 *   listening     one line of the row under the microphone, beside "Hear it
 *                 again": 214.5 px of the same
 *
 * The rest are Merc's bubble, the "?" sheet, a note and the plate's lines,
 * which wrap, or names a screen reader says.
 */
const BUDGETS = {
  answersBy: 15,
  listening: 33,
} as const

export const HOME_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-home-drill',
  EN,
  {
    es: () => import('./home-drill.messages.es'),
    de: () => import('./home-drill.messages.de'),
    fr: () => import('./home-drill.messages.fr'),
    it: () => import('./home-drill.messages.it'),
    hr: () => import('./home-drill.messages.hr'),
  },
  { budgets: BUDGETS },
)
