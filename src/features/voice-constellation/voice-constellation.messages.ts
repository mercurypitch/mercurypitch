// ============================================================
// Voice Constellation, the messages: the singers whose range yours has met
// ============================================================
//
// TRANSLATOR NOTE. Voice Mirror listens to a singer, measures their range and
// names the famous singer whose voice lies nearest. That is a match, and it is
// saved. Voice Constellation is a map of 31 famous singers in a night sky,
// under the six voice types, low to high. A singer's portrait is drawn only
// once a saved match has revealed it; every other one is a mystery, a figure
// in shadow with a name. The tone is a playful one, and still exact: nobody's
// voice is judged or ranked here.
//
//   legend        a famous singer. Never the app's Legend, the melody
//                 everyone sings, whose name stays in English: use another
//                 word here ("una gran voz" in Spanish)
//   voiceprint    the measure of a voice, saved: Voice Mirror makes one on the
//                 website, the welcome makes one in the phone app
//   match         the famous singer a voiceprint was nearest to
//   twin          the same, said fondly: the voice you share a range with
//   reveal        to show a portrait that was hidden. Nothing is unlocked,
//                 won or paid for
//   voice type    soprano, tenor and the rest, a rough guide by range
//
// Voice Mirror is a name, kept in English in every language, as Mercury Pitch
// is, and never takes an ending. The voice types' names are in
// src/lib/voice-names.messages.ts and the singers' nicknames in
// src/features/mirror/legend-epithets.messages.ts. A singer's own name
// (`{name}`), a date (`{date}`) and a range in notes (`{range}`, "C3-C5") are
// written by the app and stay as given.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The top of the page ──
  // Small capitals beside a sparkle, then the page's title and its opening.
  // The title is set very large, one or two words to a line: no word in it
  // longer than thirteen letters.
  journey: 'Your saved voice journey',
  title: 'See where your voice has landed',
  lede: 'Every voiceprint can reveal a personal legend. Your newest saved match glows now; earlier matches stay in your path. Everyone else remains a mystery here.',

  // ── The panel under it: where the voice is now ──
  // The panel's name to a screen reader, and the small heading in it. Under
  // the heading stands the singer matched last, by name, or `noMatch`.
  status: 'Your constellation status',
  latest: 'Latest voiceprint',
  noMatch: 'No legend match recorded',
  // Under the name: the voice types the measured range reaches. `{voices}`
  // is one or several in a list, "Baritone, Tenor, and Alto" (`nameInList` in
  // src/lib/voice-names.messages.ts), and the form is by how many they are.
  // Or, with no range to go by, what the types are.
  rangeStory: plural({
    other:
      'Your latest measured range, {range}, overlaps the broad {voices} voice types. They are discovery guides, not a diagnosis or a ranking.',
  }),
  rangeNone:
    'The voice types below are broad discovery guides, not a diagnosis or a ranking.',
  // At the panel's foot, after a large number: how many matches are saved.
  // Write the words without the number.
  savedMatches: plural({ one: 'saved match', other: 'saved matches' }),
  // In place of all that, while the saved history is read, and where it
  // could not be: a heading and a line.
  waiting: select({
    loading: 'Checking saved history…',
    error: 'History unavailable',
  }),
  waitingText: select({
    loading:
      'Your revealed portraits will appear when this account’s history is ready.',
    error: 'No portrait is revealed while saved history cannot be verified.',
  }),

  // ── Notices over the map ──
  restoring: 'Restoring your saved matches…',
  // The history could not be read: a line in bold, a line, and a button that
  // reads it again.
  failedLead: 'Your saved matches could not be loaded.',
  failedText:
    'The full map is still here, with every portrait kept hidden until your history is available.',
  tryAgain: 'Try again',
  // Nothing saved yet: a line in bold and a line. The website adds a link.
  emptyLead: 'Your constellation is waiting.',
  emptyText: 'Your first voiceprint reveals your first personal twin.',
  makeVoiceprint: 'Make a voiceprint',

  // ── The map ──
  // Small capitals over its heading: the order the voice types stand in.
  lowToHigh: 'Low to high',
  map: 'Your voice constellation',
  // What the colors mean, three words in a row, each beside its dot. The
  // first is the row's name to a screen reader.
  mapKey: 'Map key',
  key: select({ current: 'Current', past: 'Past', mystery: 'Mystery' }),
  // Under a voice type's name: the range it usually has, which is only a
  // rough guide.
  bandRange: '{range} · broad guide',

  // ── A singer's card on the map ──
  // On a pill in the corner of the portrait: whose match it is, now or
  // before, or that it is still hidden. The app writes it in capitals.
  state: select({
    current: 'Current match',
    past: 'Past match',
    unmatched: 'Mystery portrait',
    loading: 'Checking history',
    error: 'History unavailable',
  }),
  // The portrait, to a screen reader.
  portrait: select({
    current: '{name}, current match',
    past: '{name}, past match',
  }),
  // Under the singer's name: when they were matched, or why the portrait is
  // hidden.
  matched: 'Matched {date}',
  hidden: select({
    unmatched: 'Reveal through a saved voiceprint.',
    loading: 'Your saved matches are being checked.',
    error: 'Saved history is unavailable.',
  }),
  // The whole card, a button, by its name to a screen reader.
  openPortrait: 'Open {name} portrait details',

  // ── A portrait's details, over the page ──
  // The large portrait, to a screen reader. "Starfield" is the sky of stars
  // it is drawn in.
  caricature:
    'Illustrated caricature of {name} in the Mercury Pitch starfield style',
  closeDetails: 'Close portrait details',
  matchStory: select({
    current: 'This is the match from your latest voiceprint.',
    past: 'This portrait remains revealed from an earlier voiceprint.',
  }),
  // Three facts in small capitals, each with its value at the other end of
  // its line: a voice type, that type's range (`broadGuide` where it has
  // none) and the day of the match. The voice "neighborhood" is where on the
  // map the singer stands, not a measure of their voice.
  neighborhood: 'Voice neighborhood',
  referenceRange: 'Reference range',
  broadGuide: 'Broad guide',
  revealed: 'Revealed',
  // Under them, the same in words. `{voice}` is the voice type's name inside
  // a sentence, "tenor" (`nameInLine` in src/lib/voice-names.messages.ts).
  placed:
    'Mercury Pitch places this legend in a broad {voice} neighborhood. The voice type is a playful point of reference, not a measured range for this artist.',
  // At the foot, a button at each end and between them which portrait this
  // is of the `{n}` revealed. The first is the row's name to a screen reader.
  browse: 'Browse revealed portraits',
  previous: 'Previous',
  position: plural({ other: '{position} of {n} revealed' }),
  next: 'Next',
  // A link the website has there, and the same while the page it leads to
  // opens. The phone has no such page.
  makeAnother: 'Make another voiceprint',
  openingMirror: 'Opening the Voice Mirror…',

  // ── Matches with a singer the map no longer has ──
  // Small capitals, a heading and a line. "Edition" is the map as it is now,
  // with `{n}` famous singers.
  olderEyebrow: 'Saved beyond this edition',
  older: 'Earlier constellation matches',
  olderText: plural({
    other:
      'These names are part of your saved history but are not in the current {n}-legend map.',
  }),
  // Under each name. The app adds " · " and the date.
  olderState: select({
    current: 'Current saved match',
    past: 'Past saved match',
  }),

  // ── The gallery on the website, where every portrait is open ──
  // Small capitals, a heading, a line and the link.
  galleryEyebrow: 'The public legend gallery',
  gallery: 'Curious about the faces still in shadow?',
  galleryText:
    'Explore the full portrait collection and learn how Voice Mirror turns a measured range into a playful point of reference.',
  galleryLink: 'Reveal the full gallery',
  // The page's last line, in small print.
  privacy:
    'Unmatched portraits are not loaded in this view. Your saved voiceprints, not a new guess, decide what is revealed.',
} as const

export type VoiceConstellationMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured on the phone's
 * screen in a store-contents build: the slot's width over the wider of an
 * English and a Spanish sample's average advance in its font. What is not
 * listed wraps.
 *
 *   state         on one line of a card's pill: 128.9 px of Inter 700 at
 *                 9.76 px in capitals (6.66). What is longer takes a second
 *                 line, as it does on a phone 320 px wide. The details have
 *                 more than twice that
 *   neighborhood, referenceRange, broadGuide, revealed
 *                 a fact's name and its value on one line, 318 px for the
 *                 two: Inter 650 at 10.72 px in capitals (7.42) and Inter
 *                 620 at 12.48 px (6.27). The value takes what it needs
 *                 first: a voice type (20 characters at most,
 *                 voice-names.messages.ts), `broadGuide`, or a date of
 *                 twelve
 *   previous, next
 *                 the two buttons at the foot: 133 px of Inter 650 at
 *                 11.84 px (5.97)
 */
const BUDGETS = {
  state: 19,
  neighborhood: 25,
  referenceRange: 25,
  broadGuide: 20,
  revealed: 32,
  previous: 22,
  next: 22,
} as const

export const CONSTELLATION = /* @__PURE__ */ defineCopy(
  'i18n:constellation',
  EN,
  {
    es: () => import('./voice-constellation.messages.es'),
    de: () => import('./voice-constellation.messages.de'),
    fr: () => import('./voice-constellation.messages.fr'),
    it: () => import('./voice-constellation.messages.it'),
    hr: () => import('./voice-constellation.messages.hr'),
  },
  { budgets: BUDGETS },
)
