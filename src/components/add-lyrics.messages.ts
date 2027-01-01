// ============================================================
// Adding a song's lyrics, the messages: the search and your own words
// ============================================================
//
// TRANSLATOR NOTE. A song with no lyrics is sung from words the singer
// finds or brings: a search of LRCLIB, a website that keeps lyrics, and
// under it a file to choose, a box to paste into and a link to the website.
//
//   .lrc, .txt   the endings of two kinds of file. An .lrc file has a time
//                for every line, so the words follow the song; a .txt file
//                is the words alone
//   LRC          the first of those as a small mark on a search result that
//                has its times: a format's name, kept as it is
//   the box      the field the lyrics are pasted or typed into
//
// LRCLIB, .lrc and .txt stay as they are. `{n}` is how many songs the
// search found.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The search ──
  // In the empty field: how to write what to look for. The search takes the
  // artist first, then " - ", then the title, so keep that order and the
  // hyphen between the two words.
  searchHint: 'Artist - Title',
  // The field's name to a screen reader, then the button and its tip.
  searchName: 'Search lyrics by artist and title',
  search: 'Search',
  searchTip: 'Search LRCLIB',
  // Over the list of what it found.
  matches: plural({ one: '{n} match', other: '{n} matches' }),
  // Over one song, when the file's name did not say for certain which it is:
  // the band and the title the app takes it for. A tap searches with them.
  closest: 'Closest match',
  // The mark on a match that carries its times.
  timed: 'LRC',

  // ── Your own words ──
  // The field that opens the device's files, and the line under it.
  chooseFile: 'Choose a .lrc or .txt file',
  chooseFileHint: 'Timed .lrc syncs to the beat · .txt shows the words',
  // In its place while the file is read.
  readingFile: 'Reading file…',
  // The two buttons under it. The first pastes what was copied, or opens
  // the box; the second opens the website.
  paste: 'Paste lyrics',
  openLrclib: 'Open LRCLIB',

  // ── The box to paste into ──
  // Its heading, and beside it a button that fills the box with what was
  // copied last, with its tip.
  pasteTitle: 'Paste your lyrics',
  readClipboard: 'Read clipboard',
  readClipboardTip: 'Read from clipboard',
  // In the empty box.
  pasteHint: 'Paste or type the lyrics here…',
  cancel: 'Cancel',
  useLyrics: 'Use these lyrics',

  // ── What went wrong, in red under them ──
  badType: 'That file type is not supported. Choose a .txt or .lrc.',
  emptyFile: 'There are no words in that file. Choose another.',
  unreadableFile: "Couldn't read that file. Try another.",
  emptyBox: 'Paste or type some lyrics first.',
  noClipboard:
    'The clipboard could not be read. Touch and hold the box to paste.',
} as const

export type AddLyricsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font, and one less where
 * a sample that long broke the slot. Two slots that share a row split it.
 *
 *   searchHint, search
 *                 the field and the button beside it: 224 px for the two, of
 *                 Inter 400 at 16 px (7.9 px a character) and Inter 600 at
 *                 14.4 px (7.23). The button takes what it needs, and the
 *                 field cuts its hint short
 *   closest       a line of its own over the song: 233 px of Inter 400 at
 *                 12 px (6.25)
 *   timed         the mark at the end of a match, Inter 700 at 9.6 px: each
 *                 character takes 5.34 px from the artist and the title,
 *                 which are cut short with "…"
 *   chooseFile    in the field on one line: 283 px of Inter 500 at 14.4 px
 *                 (7.17)
 *   chooseFileHint
 *                 the line under it: 283 px of Inter 400 at 11.52 px (5.69),
 *                 49 characters. The English is 51 and fits, and French's
 *                 52 are 264.8 px, so they are the budget
 *   paste, openLrclib
 *                 two buttons as wide as each other: 130.6 px of Inter 500 at
 *                 13.6 px (6.77) after the icon, up to the button's edge
 *   pasteTitle, readClipboard
 *                 the box's heading and the button beside it, 8 px apart:
 *                 297.2 px for the two, of Inter 500 at 13.12 px (6.53) and
 *                 Inter 400 at 12.48 px (6.16)
 *   cancel, useLyrics
 *                 the box's two buttons: 242 px of Inter 500 at 13.6 px
 *                 (6.77) for the two, 35 characters
 *
 * The hint in the empty box and what went wrong wrap.
 */
const BUDGETS = {
  searchHint: 19,
  search: 10,
  closest: 37,
  timed: 6,
  chooseFile: 39,
  chooseFileHint: 52,
  paste: 18,
  openLrclib: 18,
  pasteTitle: 23,
  readClipboard: 23,
  cancel: 13,
  useLyrics: 22,
} as const

export const ADD_LYRICS = /* @__PURE__ */ defineCopy(
  'i18n:add-lyrics',
  EN,
  {
    es: () => import('./add-lyrics.messages.es'),
    de: () => import('./add-lyrics.messages.de'),
    fr: () => import('./add-lyrics.messages.fr'),
    it: () => import('./add-lyrics.messages.it'),
    hr: () => import('./add-lyrics.messages.hr'),
  },
  { budgets: BUDGETS },
)
