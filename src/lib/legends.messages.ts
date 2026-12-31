// ============================================================
// The Legends, the messages: each one's title and its line
// ============================================================
//
// TRANSLATOR NOTE. A Legend is one short melody that every singer can take
// on, at the pitch it is written at, on one board. One runs at a time, for
// some weeks, and may come back later. Each has two messages, under its
// English title:
//
//   Hold the Night        its title, large over the melody in the Legend
//                         room, on a card in the Sing room and in the list
//                         of the past ones. A coined one: write what a
//                         singer of your language would be glad to see on a
//                         poster, by what it says and what is sung (the
//                         comment over it), not word for word
//   Hold the Night: line  under the title: what piece it is and how to sing
//                         it. Plain, and as long as it needs
//
// In the lines:
//
//   notes                 "G", "B4": as the app writes them, in every
//                         language, with the grammar of your glossary
//   a word being sung     "auld", "calling": the original's, in your
//                         language's quotation marks. The singer hears it
//                         in the recording
//   a piece               under the title your language knows it by ("Stille
//                         Nacht"), else as in English
//
// Never name a period ("weekly", "this week").
//
// THE ENGLISH IS THE SERVER'S, as badges.messages.ts says of its own: a
// Legend is found by the English title it is sent with, and its texts are
// read here in another language alone (mark-words.ts). The one difference is
// a dash between two thoughts, which the server's older lines have and no
// message may (catalog-rules.ts): here it is a colon, and the look-up reads
// one for the other (mark-table.ts).
//
// Most are posted by a script: the queue (scripts/legend-queue.mjs) and the
// rotation before it (scripts/seed-weekly-rotation.mjs), which
// mark-table.test.ts holds these to. So a Legend added or reworded there is
// added or reworded here, in every language. One written on the website's
// own page for them, and any newer than the build, reads as it was sent.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The queue ──
  // Silent Night. Holding a note, and the long night of a carol.
  'Hold the Night': 'Hold the Night',
  'Hold the Night: line':
    'The first line of Gruber’s Silent Night (1818). A small turn from G up to A and back, then a long E. Keep that E level as it fades, without sliding flat.',
  // Auld Lang Syne, whose first words are "Should auld acquaintance be
  // forgot". Burns Night is the evening Scotland keeps for its poet, Robert
  // Burns, who wrote them.
  'Old Acquaintance': 'Old Acquaintance',
  'Old Acquaintance: line':
    'Burns Night is 25 January, and Auld Lang Syne is the song that ends it. Leap up a fourth to “auld”, hold the F through “acquain-”, lift to A on “-tance”, then rock between G and F to “forgot”.',
  // The Habanera from Carmen: "Love is a rebellious bird".
  'The Rebel Bird': 'The Rebel Bird',
  'The Rebel Bird: line':
    'Carmen’s Habanera (Bizet, 1875) slides down by half steps from D to A on “L’amour est un oiseau rebelle”. Place every half step instead of gliding through them. Written an octave below the score, so most voices can reach it.',
  // Danny Boy, which opens "Oh Danny boy, the pipes, the pipes are
  // calling": bagpipes.
  'The Pipes Are Calling': 'The Pipes Are Calling',
  'The Pipes Are Calling: line':
    'Danny Boy, sung to the Londonderry Air, in time for St Patrick’s Day. The line climbs to a B on the second “the pipes”, then falls an octave to “calling”. Keep the top note full and the bottom one steady.',

  // ── The rotation before it ──
  // Nessun dorma, from Turandot, whose last word is held high. A tenor's
  // money note is the one the audience has paid to hear.
  'The Impossible Note: Vincerò': 'The Impossible Note: Vincerò',
  'The Impossible Note: Vincerò: line':
    'Hold Puccini’s soaring B4 on “Vincerò”: the tenor money note. Match the rise and land it clean.',
  // Schubert's Ave Maria.
  'The Long Calm': 'The Long Calm',
  'The Long Calm: line':
    'Schubert’s Ave Maria opens on stillness. Rise by step and hold the top steady: one breath, one unbroken line.',
  // Amazing Grace, an octave up and down: a sweep from end to end.
  'The Full Sweep': 'The Full Sweep',
  'The Full Sweep: line':
    'An octave up and back down on one vowel. Amazing Grace’s arc wants the same even tone at the bottom as at the top.',
  // Greensleeves. A run is a string of quick notes sung in one go. Scooping
  // is sliding up into a note from under it.
  'The Run': 'The Run',
  'The Run: line':
    'Greensleeves’ stepwise fall, sung as one connected line. Every step lands on its own pitch: no scooping between them.',
  // Swing Low, Sweet Chariot. The deep end of a pool, and of the voice.
  'The Deep End': 'The Deep End',
  'The Deep End: line':
    'Swing Low’s descent, down to a held G3. Keep the tone alive as it drops: quiet is fine, breathy is not.',

  // ── Two that no script holds, and that come back on the dev server ──
  // Danny Boy, up to its highest note.
  'Danny Boy: The Soaring Line': 'Danny Boy: The Soaring Line',
  'Danny Boy: The Soaring Line: line':
    'Ride the Londonderry Air up to its climax: breath control carries this one, whatever your range.',
  // Amazing Grace, its opening line. A Legend is scored at the pitch it is
  // written at, so leave out what the end says of a key: no other one counts.
  'Amazing Grace: Pure Control': 'Amazing Grace: Pure Control',
  'Amazing Grace: Pure Control: line':
    'The most forgiving legend there is: sing the opening line smooth and steady, any key that suits your voice.',
} as const

export type LegendsMessages = typeof EN

/** The English on its own, for the table that is read by it (mark-table.ts). */
export const LEGENDS_ENGLISH: LegendsMessages = EN

/**
 * A title has 30 characters. It wraps wherever it stands, and 30 are the
 * most that keep to two lines over the melody on a phone 320 px wide: 272 px
 * of Inter 700 at 28 px. The line under it has no limit: the room scrolls.
 */
const TITLE = 30

const BUDGETS = Object.fromEntries(
  Object.keys(EN)
    .filter((key) => !key.endsWith(': line'))
    .map((key) => [key, TITLE]),
)

export const LEGENDS = /* @__PURE__ */ defineCopy(
  'i18n:legends',
  EN,
  {
    es: () => import('./legends.messages.es'),
    de: () => import('./legends.messages.de'),
    fr: () => import('./legends.messages.fr'),
    it: () => import('./legends.messages.it'),
    hr: () => import('./legends.messages.hr'),
  },
  { budgets: BUDGETS },
)
