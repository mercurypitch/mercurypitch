// ============================================================
// The rooms alley, the messages: its welcome, its doors and their cards
// ============================================================
//
// TRANSLATOR NOTE. The alley is the app's first screen: a street at night
// with a door for each room. A tap on a door shows a card under it with
// the room's name, its venue and one line of what it does, and an Enter
// button. The first visit also has a welcome over the street.
//
//   a room    a place to practice in, behind a door: Sing, Piano, Guitar,
//             Karaoke and the Ear Lab
//   Sing      the Sing room's name on its door, never the verb; the room
//             is a place, like Piano and Guitar beside it
//   a venue   the room's own name, "Retro Analog Studio", kept in English
//             in every language: `{venue}` below
//
// A line never promises a room that is not there yet, and never says a
// room is coming.
//
// Kept in English in every language (sameAsEnglish): `brand`, the app's
// mark; `ear` and `karaoke`, the Ear Lab's and the Karaoke room's names.
// The welcome's `subline` names the five rooms as their doors do, Ear Lab
// and Karaoke in English.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The welcome, on the first visit ──
  headline: 'Pick a room. Make a sound.',
  // The rooms a door opens, by the names their cards wear.
  subline: 'Open tonight: Sing, Karaoke, Ear Lab, Piano and Guitar.',
  // Under the welcome, on a first visit with no network.
  offline:
    "You're offline. You can still sing. Signing in waits for a connection.",

  // ── The top of the alley ──
  // Its title on every later visit.
  returnTitle: 'Rooms',
  // The app's mark, to a screen reader.
  brand: 'MercuryPitch',
  // The doors as a group, to a screen reader.
  doorsLabel: 'Rooms',

  // ── The doors, by the room each opens ──
  ear: 'Ear Lab',
  piano: 'Piano',
  karaoke: 'Karaoke',
  sing: 'Sing',
  guitar: 'Guitar',

  // ── The one line under a door's name: what its room does ──
  singLine: 'A live stage for your voice.',
  // The Ear Lab measures pitch in cents and timing in milliseconds, and
  // never scores a take as a percentage.
  earLine: 'Cents and milliseconds, never a percent.',
  pianoLine: 'Falling notes. Play along.',
  guitarLine: 'Your tabs, bar by bar.',
  // The Karaoke room with the songs that come with the app.
  karaokeLine: 'Sing along with the words.',

  // ── The card under a picked door ──
  // `{room}` is a door's name above and `{venue}` its venue: "Sing · Retro
  // Analog Studio".
  doorTitle: '{room} · {venue}',
  // A door's name to a screen reader, its card in one breath: `{line}` is
  // the door's line above. "Sing, Retro Analog Studio. A live stage for
  // your voice."
  doorLabel: '{room}, {venue}. {line}',
  // The button under the card.
  enter: 'Enter',
} as const

export type AlleyMessages = typeof EN

/**
 * The longest text each slot holds at 390 px, measured in a store-contents
 * build: a slot's width over the wider of an English and a Spanish sample's
 * average advance in its font. A door's name shares the card's first line,
 * 202 px of Outfit 600 at 15 px (6.91 px a character), with " · " and its
 * own venue, so each door has what its venue leaves: 125 px beside
 * Workshop, 77 beside Afterglow Studio, 66 beside Broadway Theater, 58
 * beside Retro Analog Studio, 75 beside Velvet Rehearsal. A door's line has
 * two lines of 202 px of Inter 400 at 13 px (6.42), less one character a
 * line for the break; Enter's capsule 192 px of Inter 600 at 17 px (8.45).
 */
const BUDGETS = {
  ear: 18,
  piano: 11,
  karaoke: 9,
  sing: 8,
  guitar: 10,
  singLine: 60,
  earLine: 60,
  pianoLine: 60,
  guitarLine: 60,
  karaokeLine: 60,
  enter: 22,
} as const

export const ALLEY = /* @__PURE__ */ defineCopy(
  'i18n:alley',
  EN,
  {
    es: () => import('./alley.messages.es'),
    de: () => import('./alley.messages.de'),
    fr: () => import('./alley.messages.fr'),
    it: () => import('./alley.messages.it'),
    hr: () => import('./alley.messages.hr'),
  },
  { budgets: BUDGETS },
)
