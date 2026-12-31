// ============================================================
// A pick from LRCLIB's list, the messages: why no lyrics came
// ============================================================
//
// TRANSLATOR NOTE. A singer looks for a song's lyrics in Karaoke and picks
// one from the list of what was found. LRCLIB is the free library on the
// internet that the lyrics come from: a name, kept as it is. Mostly the
// lyrics come. When they do not, a notice says why in one sentence and what
// to do next in another. It lies over the list, which stays open, so another
// version of the song is one tap away.
//
// `{song}` is the song as `named` or `byArtist` writes it, in quotes. Use the
// quotation marks your language uses, the same in both.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The song in the sentences below ──
  // With no artist known, and with one. Title and artist stay as LRCLIB has
  // them.
  named: '"{title}"',
  byArtist: '"{title}" by {artist}',

  // ── LRCLIB answered, and had no lyrics to give ──
  empty:
    'LRCLIB has no lyrics for {song}. Pick another version, or add your own.',
  // The song is a piece without a voice, by LRCLIB's list.
  instrumental:
    'LRCLIB lists {song} as instrumental, with no lyrics. Pick another version, or add your own.',
  unreadable:
    'LRCLIB sent something that is not lyrics for {song}. Pick another version, or add your own.',
  // Its server failed. `{status}` is the number the server gave, such as 503:
  // it helps when a singer writes to us.
  http: 'LRCLIB could not send the lyrics for {song} (error {status}). Try again in a moment, or pick another version.',

  // ── No answer ──
  timeout:
    'LRCLIB took too long to answer. Check the connection, then pick the song again.',
  offline:
    'LRCLIB could not be reached. Check the connection, then pick the song again.',
} as const

export type LyricsPickMessages = typeof EN

/**
 * The longest text for the notice's pill at 390 by 844, where a line is 304
 * px of Inter 600 at 14 px (7.03 px a character): two lines hold 84 drawn and
 * three hold 126. `named` and `byArtist` stand inside the others.
 *
 *   empty, instrumental, unreadable
 *                 three lines, with a song of 30
 *   http          the English takes a fourth with such a song, so it has its
 *                 own length, no more. German's 133 take four lines too
 *   timeout, offline
 *                 two lines
 */
const BUDGETS = {
  empty: 102,
  instrumental: 102,
  unreadable: 102,
  http: 133,
  timeout: 84,
  offline: 84,
} as const

export const LYRICS_PICK = /* @__PURE__ */ defineCopy(
  'i18n:lyrics-pick',
  EN,
  {
    es: () => import('./lrclib-record.messages.es'),
    de: () => import('./lrclib-record.messages.de'),
    fr: () => import('./lrclib-record.messages.fr'),
    it: () => import('./lrclib-record.messages.it'),
    hr: () => import('./lrclib-record.messages.hr'),
  },
  { budgets: BUDGETS },
)
