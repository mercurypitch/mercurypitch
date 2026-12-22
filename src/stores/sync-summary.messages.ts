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

export const SYNC_SUMMARY = /* @__PURE__ */ defineCopy('i18n:sync-summary', EN)
