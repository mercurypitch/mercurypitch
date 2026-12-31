// ============================================================
// The song's timeline: the Field Book's instrument in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. A song's page in the Field Book draws the song on a sheet
// of glass: a heading over it, and under that a row each for what the reading
// found, laid out over the song's minutes with their count at the row's end.
// What a landing, a phrase and a root motion are is in
// src/features/ear-lab/song-reading.messages.ts, whose steps and counted
// nouns stand in two of these lines. A heading, a row's name and the line for
// an empty row are drawn; the rest is the drawing's name to a screen reader.
//
// `{key}` is the key the song is in ("E minor").

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The heading ──
  // While the song is read: `{step}` is what the reading is doing, "opening
  // the vocal". How far it is stands at the line's other end ("45%").
  reading: 'Reading: {step}',
  // Read, and not read (before the reading starts, or after it failed).
  read: 'Read: {key}',
  notRead: 'Not read yet',
  // Either of the last two with the song's length after it, as minutes and
  // seconds: "Read: E minor · 4:12".
  withLength: '{heading} · {length}',

  // ── The rows ──
  // A row's name, over it on the left; its count stands on the right.
  row: select({
    home: 'Landings',
    echo: 'Phrases',
    bassline: 'Root motions',
  }),
  // On the last row, when the song has no root motion.
  noRootMotions: 'none found in this song',

  // ── The drawing, to a screen reader ──
  nameReading: "The song's timeline: reading, {pct}%",
  nameNotRead: "The song's timeline, not read yet",
  // The three counts, each with its noun: "The song's timeline: E minor; 12
  // landings, 6 phrases, 9 root motions".
  nameRead: "The song's timeline: {key}; {landings}, {phrases}, {rootMotions}",

  // ── The same without the step, or without the key ──
  // No screen draws these today: the page always says both.
  readingSong: 'Reading: the song',
  readSong: 'Read: the song',
  nameReadSong:
    "The song's timeline: read; {landings}, {phrases}, {rootMotions}",
} as const

export type LitFieldBookMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font. The sheet of
 * glass holds 326 px between its margins, and no line in it wraps: 54 drawn
 * of Inter 500 at 12 px (5.98 px a character).
 *
 *   reading       ends before "100%", so 282 px, 47 drawn: 35 of them the
 *                 step's (src/features/ear-lab/song-reading.messages.ts)
 *   withLength, read, notRead
 *                 the whole line: 8 for the length and its dot ("12:45"),
 *                 and 46 for the heading, of which the key has 20
 *                 (src/lib/ear/wild.messages.ts)
 *   row           beside its count, "24": 301 px
 *   noRootMotions the whole line
 *
 * Each budget gets back what its placeholders count over what they draw, or
 * gives up what they draw over it: reading 18, read 31, withLength 20. The
 * rest are the drawing's name to a screen reader.
 */
const BUDGETS = {
  reading: 18,
  read: 31,
  notRead: 46,
  withLength: 20,
  row: 50,
  noRootMotions: 54,
} as const

export const LIT_FIELD_BOOK = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-field-book',
  EN,
  {
    es: () => import('./lit-field-book.messages.es'),
    de: () => import('./lit-field-book.messages.de'),
    fr: () => import('./lit-field-book.messages.fr'),
    it: () => import('./lit-field-book.messages.it'),
    hr: () => import('./lit-field-book.messages.hr'),
  },
  { budgets: BUDGETS },
)
