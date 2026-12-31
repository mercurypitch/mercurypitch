// ============================================================
// The sheet view, the messages: a song as standard notation
// ============================================================
//
// TRANSLATOR NOTE. The sheet view writes a song out as sheet music, with a
// cursor that follows it as it plays. The Piano room shows it on a wide
// screen, the Karaoke studio for the melody it heard in a song, and the
// website's Sing and Compose pages for the melody at hand. Only in Compose
// can notes be added and removed, so only there does the view offer a choice
// of what a click does.
//
//   the score, the    the sheet music the view draws, and its five lines. A
//     staff           score here is written music, never points
//   a bar             the notes between two bar lines
//   to scrub          to drag along the staff and hear the song move with it
//   to seek           to move the song to where one points
//   Compose           the page of the website where a melody is written
//
// The view was made for a mouse: "click" and "right-click" stay so.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The heading ──
  // A small line in capitals over the song's name. `{key}` is `keyName` or
  // `ownScale` below. A song with no name goes by its key alone.
  kicker: 'Live score · {key}',
  // The key's note name, then its scale. The Sing room's key chip says the
  // same words (`keyName` in sing-room.messages.ts), so write them alike.
  // `minor` and `pentatonic` are a melody's own, from the library.
  keyName: select({
    major: '{key} major',
    minor: '{key} minor',
    'natural-minor': '{key} natural minor',
    'harmonic-minor': '{key} harmonic minor',
    'melodic-minor': '{key} melodic minor',
    dorian: '{key} dorian',
    phrygian: '{key} phrygian',
    lydian: '{key} lydian',
    mixolydian: '{key} mixolydian',
    locrian: '{key} locrian',
    pentatonic: '{key} pentatonic',
    'pentatonic-major': '{key} pentatonic major',
    'pentatonic-minor': '{key} pentatonic minor',
    blues: '{key} blues',
    chromatic: '{key} chromatic',
  }),
  // A scale the singer built, or was sent: `{scale}` is its own name.
  ownScale: '{key} {scale}',

  // ── What a click does, small, at the right of the heading ──
  // Where notes cannot be added: while the song plays, and while it does not.
  following: 'Following playback',
  clickToSeek: 'Click the staff to seek',
  // In Compose, for each of the two ways below.
  clickToAdd: 'Click to add · right-click to remove',
  clickToScrub: 'Click a bar to jump · drag to scrub',

  // ── The two ways a click works in Compose, side by side ──
  // The pair's name, then each: its word and its tip.
  pointerMode: 'Score pointer mode',
  edit: 'Edit',
  editTip: 'Edit: click the staff to add notes',
  scrub: 'Scrub',
  scrubTip: 'Scrub: click or drag on the staff to move playback',

  // ── In the place of the staff: a line, and a smaller one under it ──
  // A song with no notes.
  empty: 'No melody to notate yet',
  emptyHow: 'Load a melody or add notes in Compose to build the score.',
  // While the font that has the notes, clefs and rests loads.
  preparing: 'Preparing notation',
  preparingFont: 'Loading the engraving font before drawing the score.',
  // The score cannot be shown, and why.
  unavailable: 'Notation unavailable',
  fontFailed:
    'The music notation font could not be loaded. Reopen this view to try again.',
  notDrawn: 'The score could not be drawn.',
} as const

export type SheetMusicMessages = typeof EN

/**
 * The longest text each side of the heading holds on a phone held sideways,
 * measured in a store-contents build at 844 by 390, over the wider of an
 * English and a Spanish sample's average advance in its font. Between its
 * icon and the inset of a phone with a notch the heading has 725 px for the
 * two.
 *
 *   following, clickToSeek
 *              290 px at the right, one line of Inter 400 at 10.56 px (5.21
 *              px a character)
 *   kicker     the 435 px that leaves, the system's monospace at 9.28 px in
 *              capitals, 1.02 px between letters (6.6): 65 drawn, of which
 *              the key takes 27
 *   keyName, ownScale
 *              the same 27 drawn, as the Sing room's chip has for the same
 *              words. `{key}` draws two of the five it counts as written
 *
 * Compose, a page of the website, draws the rest of the heading:
 * `clickToAdd`, `clickToScrub`, `edit` and `scrub` are measured with it. The
 * lines in the place of the staff wrap. The Karaoke studio's panel, which no
 * phone draws, can be narrower: the right side ends in "…" there, and the
 * kicker wraps.
 */
const BUDGETS = {
  kicker: 43,
  keyName: 30,
  ownScale: 30,
  following: 55,
  clickToSeek: 55,
} as const

export const SHEET_MUSIC = /* @__PURE__ */ defineCopy(
  'i18n:sheet-music',
  EN,
  {
    es: () => import('./sheet-music.messages.es'),
    de: () => import('./sheet-music.messages.de'),
    fr: () => import('./sheet-music.messages.fr'),
    it: () => import('./sheet-music.messages.it'),
    hr: () => import('./sheet-music.messages.hr'),
  },
  { budgets: BUDGETS },
)
