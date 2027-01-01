// ============================================================
// Changing a song's lyrics on the Karaoke stage, the messages
// ============================================================
//
// TRANSLATOR NOTE. A singer whose song has the wrong lyrics, or lyrics that
// run beside the music, opens the stage's More drawer and looks for others. A
// tap on a result puts those lyrics on the stage while the song plays on. They
// are only tried: one button keeps them as the song's lyrics, the other brings
// back the ones the song had.
//
//   timed      the lyrics have a time for every line and follow the song;
//              without, they are the words alone
//   {time}     how much longer or shorter than this song the recording is that
//              the lyrics were written for: "4 s", or "1:12" from a minute on
//
// LRCLIB is a website that keeps lyrics. Its name stays as it is.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── In the More drawer, under Lyrics ──
  // The row that opens the search, and the same row for a song that has no
  // lyrics yet.
  changeLyrics: 'Change lyrics',
  findLyrics: 'Find lyrics',
  // The lyrics the song had before the ones it has now, and the button beside
  // it that puts them back in one tap.
  earlier: 'Earlier lyrics',
  bringBack: 'Bring back',

  // ── The search ──
  searching: 'Searching…',
  // No result, then no answer. Under it stand the ways to add a file.
  nothingFound: 'Nothing found. Try the title alone, or choose a file.',
  unreachable:
    'LRCLIB could not be reached. Check the connection, or choose a file.',

  // ── Under each result, two of them with " · " between ──
  // Before them on the one result whose lyrics the song has now.
  inUse: 'In use',
  timed: 'Timed',
  untimed: 'Not timed',
  sameLength: 'same length',
  longer: '{time} longer',
  shorter: '{time} shorter',
  seconds: '{n} s',

  // ── Over the stage while others are tried ──
  // Puts back the lyrics the song had, and shows the results again. Not "Back":
  // at this end of the header that leaves the song.
  old: 'Old lyrics',
  // These are the song's lyrics from now on.
  keep: 'Keep these',
  // After "Keep these", when the browser would not store them. They are still on
  // the stage, and the button is there to press again.
  notKept: 'These lyrics could not be saved on this device. Try again.',
} as const

export type ChangeLyricsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px.
 *
 *   changeLyrics, findLyrics
 *                 the drawer's row, as wide as its longest switch
 *   earlier, bringBack
 *                 a row and the button at its end
 *   old, keep     the two buttons at the ends of the stage's header: what they
 *                 take, the tried song's name between them loses
 */
const BUDGETS = {
  changeLyrics: 34,
  findLyrics: 34,
  earlier: 22,
  bringBack: 12,
  old: 11,
  keep: 11,
} as const

export const CHANGE_LYRICS = /* @__PURE__ */ defineCopy(
  'i18n:change-lyrics',
  EN,
  {
    es: () => import('./change-lyrics.messages.es'),
    de: () => import('./change-lyrics.messages.de'),
    fr: () => import('./change-lyrics.messages.fr'),
    it: () => import('./change-lyrics.messages.it'),
    hr: () => import('./change-lyrics.messages.hr'),
  },
  { budgets: BUDGETS },
)
