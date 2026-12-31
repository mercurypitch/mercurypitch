// ============================================================
// What a device is called, the messages: a name for the other one
// ============================================================
//
// TRANSLATOR NOTE. Two of a singer's own devices find each other to send
// songs, and each shows the other by one of these names: "Connected: Android
// phone", "Sync ready: TV", "Reconnected to iPad.", "Computer has about
// 14.2 MB free and this song needs 20.0 MB." So a name stands alone, or in
// the place of a person's name: no article, and a capital first. "iPhone",
// "iPad" and "Android" are names and stay as they are.
//
// THE CASES ARE CODES the two devices send each other (device-label.ts), so
// a case keeps its name: an app that is out already knows it.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  device: select({
    tv: 'TV',
    iphone: 'iPhone',
    ipad: 'iPad',
    'android-phone': 'Android phone',
    'android-tablet': 'Android tablet',
    // Any other: a laptop, a desktop.
    computer: 'Computer',
    // A device that has not said what it is.
    unknown: 'Another device',
  }),
} as const

export type SyncDeviceMessages = typeof EN

/** The names in English: what a device sends, and what an older app sent. */
export const SYNC_DEVICE_ENGLISH: SyncDeviceMessages = EN

/**
 * A name's tightest place is the sync chip, after "Sync ready: ", in a line
 * that is cut at 40 characters on a phone (sync-summary.messages.ts). The
 * name and the words around it share those 40: 19 for a name, "el teléfono
 * Android" with its article, and 21 for the rest.
 */
const BUDGETS = { device: 19 } as const

export const SYNC_DEVICE = /* @__PURE__ */ defineCopy(
  'i18n:sync-device',
  EN,
  {
    es: () => import('./device-label.messages.es'),
    de: () => import('./device-label.messages.de'),
    fr: () => import('./device-label.messages.fr'),
    it: () => import('./device-label.messages.it'),
    hr: () => import('./device-label.messages.hr'),
  },
  { budgets: BUDGETS },
)
