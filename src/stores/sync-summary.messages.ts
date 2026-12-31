// ============================================================
// A sync session in one line, the messages: what it is doing now
// ============================================================
//
// TRANSLATOR NOTE. While songs go from one of the singer's devices to
// another, the dialog they are sent in can be closed. One line then says what
// the session is doing: on a small chip in the corner of the screen, and on a
// card of the website's Karaoke page. The chip cuts a line that is too long
// and ends it in "...", so the word that matters goes first.
//
// {title} is the song's file name, as long as it is ("A Song.wav"). {device}
// is the other device's name ("iPhone", "Computer"; device-label.messages.ts):
// it stands as a name does, with no article.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // A song on its way, and how far it is, in whole percent. "Packing" makes
  // it small enough to send, on this device.
  moving: select({
    packing: 'Packing “{title}”: {pct}%',
    sending: 'Sending “{title}”: {pct}%',
    receiving: 'Receiving “{title}”: {pct}%',
  }),
  // The other device is packing a song for this one. It does not say how far
  // it is.
  preparing: 'Preparing “{title}”',
  // The two are connected, and nothing moves.
  ready: 'Sync ready: {device}',
  // The same, when the other device gave no name.
  readyUnnamed: 'Sync ready: another device',
  waiting: 'Sync open, waiting for the other device',
  // After any line above, when more songs wait their turn: {line} is that
  // line, {n} is 1 or more.
  queued: plural({ other: '{line} · {n} more queued' }),
} as const

export type SyncSummaryMessages = typeof EN

/**
 * The longest text the chip shows whole at 390 px, measured in a
 * store-contents build with the chip drawn from its own classes: its line has
 * 270 px beside the icon, in Inter 400 at 12.5 px, never wraps, and ends in
 * "..." past that. A thousand runs of words of 40 characters, English and
 * Spanish, all stood whole.
 *
 * `{device}` is counted as written, eight characters, and a device's name may
 * take nineteen (device-label.messages.ts), so `ready` gives the difference
 * back. `moving` and `preparing` leave a title fourteen letters, and `{pct}`
 * is three digits at most. `queued` comes after a whole line, so on the chip
 * it is cut in English too. On the website's card every line wraps.
 */
const BUDGETS = {
  moving: 35,
  preparing: 33,
  ready: 29,
  readyUnnamed: 40,
  waiting: 40,
} as const

export const SYNC_SUMMARY = /* @__PURE__ */ defineCopy(
  'i18n:sync-summary',
  EN,
  {
    es: () => import('./sync-summary.messages.es'),
    de: () => import('./sync-summary.messages.de'),
    fr: () => import('./sync-summary.messages.fr'),
    it: () => import('./sync-summary.messages.it'),
    hr: () => import('./sync-summary.messages.hr'),
  },
  { budgets: BUDGETS },
)
