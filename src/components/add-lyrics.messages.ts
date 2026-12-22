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
  emptyFile: 'That file looks empty.',
  unreadableFile: "Couldn't read that file. Try another.",
  emptyBox: 'Paste or type some lyrics first.',
  noClipboard:
    'The clipboard could not be read. Touch and hold the box to paste.',
} as const

export type AddLyricsMessages = typeof EN

export const ADD_LYRICS = /* @__PURE__ */ defineCopy('i18n:add-lyrics', EN, {})
