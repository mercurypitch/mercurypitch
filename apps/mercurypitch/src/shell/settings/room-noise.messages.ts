// ============================================================
// The Room noise screen, the messages: how much of the room to ignore
// ============================================================
//
// TRANSLATOR NOTE. "Room" here is the room the singer is in, with its
// noise, never one of the app's rooms (Sing, Karaoke). The screen lists
// three settings by name, Quiet, Home and Noisy (their names are in
// sensitivity-names.messages.ts), each with a line under it saying what it
// suits. A setting made by hand between two of them shows as one more
// choice.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Above the list: what the choice does.
  caption: 'How much of the room to ignore.',
  // The list's name for a screen reader.
  group: 'Room noise',
  // Under each setting's name.
  quietLine: 'A quiet room: the softest notes get through',
  homeLine: 'Most rooms',
  noisyLine: 'A loud room: ignores more of it, and more of you with it',
  // Under a setting made by hand, between two of the three.
  setByHand: 'Set by hand',
} as const

export type RoomNoiseMessages = typeof EN

export const ROOM_NOISE = /* @__PURE__ */ defineCopy('i18n:room-noise', EN, {
  es: () => import('./room-noise.messages.es'),
  de: () => import('./room-noise.messages.de'),
  fr: () => import('./room-noise.messages.fr'),
  it: () => import('./room-noise.messages.it'),
  hr: () => import('./room-noise.messages.hr'),
})
