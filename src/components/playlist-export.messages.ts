// ============================================================
// A karaoke playlist as a file to keep, the messages
// ============================================================
//
// TRANSLATOR NOTE. A button on a playlist's card puts the playlist and its
// songs into one file, a ZIP archive, which the studio can read back later or
// on another computer. This window stands over the page while that goes on, a
// minute for a long playlist, and closes by itself when the browser has the
// file. {playlist} is the name its singer gave it.
//
// MercuryPitch is the app's name, and is written as one word here.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── While it goes on ──
  // Small, over the title, then the title and a line under it.
  kicker: 'Playlist export',
  title: 'Packing “{playlist}”',
  text: plural({
    one: 'MercuryPitch is preparing {n} song and the set details needed to restore the playlist later.',
    other:
      'MercuryPitch is preparing {n} songs and the set details needed to restore the playlist later.',
  }),
  // A small heading, and under it in bold what is done now: the files are
  // read, then packed, then the browser is given the file.
  now: 'Current step',
  doing: select({
    collect: 'Gathering audio, stems, lyrics and set details',
    pack: 'Compressing your playlist ZIP',
    download: 'Opening your download',
  }),
  // The names a screen reader says for the percentage beside it, for the bar
  // under both, and for the three steps under the bar.
  progress: 'Export progress',
  bar: 'Exporting {playlist}',
  steps: 'Export stages',
  // The three steps, one word each in a row: a dot before each fills as it is
  // reached.
  step: select({
    collect: 'Collect',
    pack: 'Pack',
    download: 'Download',
  }),
  // At the foot.
  keepOpen:
    'Large sets can take a little while. Keep this window open until your browser shows the download.',

  // ── When it did not work ──
  // The title and the line under it, then a panel with a title and a line,
  // and the button that closes the window.
  failed: 'Export couldn’t be finished',
  failedText:
    'Your playlist and recordings are unchanged. Close this message and try the export again.',
  notMade: 'The ZIP archive was not created',
  notMadeText:
    'Check that the playlist’s sessions are still available, then try again.',
  close: 'Close',

  // ── Notices ──
  // In the corner of the page: the file is there, for as long as it takes to
  // read, and instead of a second file while the first is being made.
  ready: '“{playlist}” ZIP is ready to save.',
  busy: 'Another archive is already being prepared. Try again when it finishes.',
} as const

export type PlaylistExportMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, drawn in place in a
 * browser, as over the budgets in settings-sync.messages.ts.
 *
 *   kicker        a line beside the sign: 292 px of Inter 800 at 10.08 px in
 *                 capitals, 1.31 px apart (7.5 px a character)
 *   title, failed
 *                 one line, cut short with "…": 292 px of Inter 700 at 16.8
 *                 px (8.6). A name of ten characters stands whole in it
 *   now           a line beside the large percentage: 264 px of Inter 750 at
 *                 9.44 px in capitals, 0.85 px apart (6.7)
 *   doing         under it, cut short with "…": 271 px of Inter 700 at 12.48
 *                 px (6.3), which is 42 characters. The English of the first
 *                 is 46, and its last letter is cut from 10% on
 *   step          three in a row, one word each: 93 px of Inter 700 at 9.92 px
 *                 (6). On a phone 320 px wide 11 letters stand whole
 *   notMade       a line of its own: 275 px of Inter 700 at 12.16 px (6.1)
 *
 * All the other lines wrap, or have a line of their own.
 */
const BUDGETS = {
  kicker: 38,
  title: 33,
  failed: 34,
  now: 39,
  doing: 46,
  step: 15,
  notMade: 45,
} as const

export const PLAYLIST_EXPORT = /* @__PURE__ */ defineCopy(
  'i18n:playlist-export',
  EN,
  {},
  { budgets: BUDGETS },
)
