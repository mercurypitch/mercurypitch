// ============================================================
// A sync session, the messages: its notices, and a song without a name
// ============================================================
//
// TRANSLATOR NOTE. A singer's two devices are connected, and songs go from
// one to the other. The person can close the dialog and go on with something
// else, so what happens is said in a notice: a small card at the edge of the
// screen that goes by itself after a few seconds. Two short lines are plenty
// there.
//
// {title} is the song's file name, as long as it is ("A Song.wav"), or
// `untitled`. {device} is the other device's name (device-label.messages.ts):
// it stands as a name does, with no article.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The other device was gone for a moment, and is back.
  reconnected: 'Reconnected to {device}.',
  peerLeft: 'The other device left the sync session.',
  // A song that went, on the device that sent it, and one that came, on the
  // device that has it now.
  sent: '“{title}” is now on the other device.',
  received: '“{title}” arrived. It is in your library.',
  // The same two, when it did not work. {why} is one or two whole sentences
  // that say why, each with its capital and its full stop
  // (sync-reason.messages.ts), so nothing follows it.
  notSent: '“{title}” did not make it across: {why}',
  notReceived: '“{title}” did not arrive intact: {why}',
  // In the place of {title}, for a song with no file name: the same words as
  // `untitled` in sync-devices.messages.ts.
  untitled: 'Untitled song',
} as const

export type SyncSessionMessages = typeof EN

/** The lines in English: a song without a name goes to the far side so. */
export const SYNC_SESSION_ENGLISH: SyncSessionMessages = EN

export const SYNC_SESSION = /* @__PURE__ */ defineCopy(
  'i18n:sync-session',
  EN,
  {
    es: () => import('./sync-session.messages.es'),
    de: () => import('./sync-session.messages.de'),
    fr: () => import('./sync-session.messages.fr'),
    it: () => import('./sync-session.messages.it'),
    hr: () => import('./sync-session.messages.hr'),
  },
)
