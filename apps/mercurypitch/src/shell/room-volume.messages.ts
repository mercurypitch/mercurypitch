// ============================================================
// The room's volume hint, the messages: "turn it up"
// ============================================================
//
// TRANSLATOR NOTE. Over a room of Merc's exercises, while the device's
// volume is down: its notes, its demos and Merc's voice play through that
// volume, and at the bottom of it the room looks broken. The hint asks for
// the volume to go up and leaves the moment it does. It sits in the bar
// at the top, in two lines at most beside the room's level pill and its
// "?", so keep it short (the budget below).

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The volume reads zero.
  silent: 'The volume is at zero. Turn it up.',
  // The volume is low.
  low: 'Turn the volume up to hear the notes.',
} as const

export type RoomVolumeMessages = typeof EN

/** The English, which the hint's tests read its words against. */
export const ROOM_VOLUME_ENGLISH: RoomVolumeMessages = EN

/**
 * Two lines of 130 px of Inter 500 at 13 px (6.48 px a character, the wider
 * of an English and a Spanish sample): the hint's 177 px between Back and
 * the room's controls on a 390 px phone, less its icon and padding, in a
 * store-contents build. Two such lines hold 40 characters; each line ends
 * on a whole word, so one fewer a line.
 */
const BUDGETS = { silent: 38, low: 38 } as const

export const ROOM_VOLUME = /* @__PURE__ */ defineCopy(
  'i18n:room-volume',
  EN,
  {
    es: () => import('./room-volume.messages.es'),
    de: () => import('./room-volume.messages.de'),
    fr: () => import('./room-volume.messages.fr'),
    it: () => import('./room-volume.messages.it'),
    hr: () => import('./room-volume.messages.hr'),
  },
  { budgets: BUDGETS },
)
