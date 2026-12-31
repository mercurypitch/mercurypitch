// ============================================================
// The pushed screens' titles, the messages
// ============================================================
//
// TRANSLATOR NOTE. A pushed screen slides in over a tab, with Back and its
// title in the bar at the top: Settings and the screens under it, the
// More sheet's screens, and the rooms of Merc's nine exercises. A title
// is a screen's name, never a sentence or a command.
//
// Merc's nine exercises (Long note to Harmony) are drawn over the room's
// art, on one line beside the room's level pill and its "?", with little
// room: their budget below is the tightest. Every other title has the
// width of the bar to itself.
//
//   Name          the name the singer's account goes by
//   Devices       the devices signed in to the account
//   Room noise    the noise of the room the singer sings in, measured
//   This phone    the device in hand: a phone, an iPad or a tablet
//   Shared result a take's score another singer shared
//
// Kept in English in every language (sameAsEnglish): `karaoke`, the
// Karaoke room's name, and `legend`, the Legend room's name. "Karaoke" in
// `karaoke-studio` is that name too; "studio" is translated.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── Settings and the screens under it ──
  settings: 'Settings',
  account: 'Account',
  'account-name': 'Name',
  devices: 'Devices',
  'blocked-singers': 'Blocked singers',
  'delete-account': 'Delete account',
  microphone: 'Microphone',
  'room-noise': 'Room noise',
  storage: 'Storage',
  // The device in hand.
  'this-phone': select({
    phone: 'This phone',
    iPad: 'This iPad',
    tablet: 'This tablet',
  }),
  appearance: 'Appearance',
  about: 'About',
  // The list of the app's licenses, and a license's own text when its
  // entry has no name.
  licenses: 'Licenses and credits',
  // Settings for the Karaoke room.
  karaoke: 'Karaoke',
  // The Karaoke room's own studio, opened from Settings.
  'karaoke-studio': 'Karaoke studio',

  // ── Merc's nine exercises ──
  'long-note': 'Long note',
  echo: 'Echo',
  'lip-roll': 'Lip roll',
  'ng-slides': 'Ng slides',
  'warm-up': 'Warm-up',
  'home-note': 'Home note',
  'first-note': 'First note',
  leap: 'Leap',
  harmony: 'Harmony',

  // ── The More sheet's screens ──
  leagues: 'Leagues',
  legend: 'Legend',
  community: 'Community',
  'community-result': 'Shared result',
  // A map of famous voices, each a star, beside the singer's own.
  'voice-constellation': 'Voice constellation',
} as const

export type ScreenTitlesMessages = typeof EN

/**
 * The longest title each bar holds at 390 px, measured in a store-contents
 * build, in Inter 600 at 17 px (8.54 px a character, the wider of an English
 * and a Spanish sample). A screen's bar gives its title 314 px beside Back,
 * and a long title wraps. A room of Merc's is drawn over its art, and its
 * title is cut short with "…": 156 px beside Back, the level pill and "?"
 * at the Singer level, 119 px at Professional, the widest level word.
 * French's Lip roll, "Trille de lèvres", is 119.7 px, of 154.7 beside its
 * widest level word, "Initiation".
 */
const SCREEN_BAR = 36

/** A room's title beside its widest level pill and "?". */
const ROOM_BAR = 13

const BUDGETS = {
  settings: SCREEN_BAR,
  account: SCREEN_BAR,
  'account-name': SCREEN_BAR,
  devices: SCREEN_BAR,
  'blocked-singers': SCREEN_BAR,
  'delete-account': SCREEN_BAR,
  microphone: SCREEN_BAR,
  'room-noise': SCREEN_BAR,
  storage: SCREEN_BAR,
  'this-phone': SCREEN_BAR,
  appearance: SCREEN_BAR,
  about: SCREEN_BAR,
  licenses: SCREEN_BAR,
  karaoke: SCREEN_BAR,
  'karaoke-studio': SCREEN_BAR,
  'long-note': ROOM_BAR,
  echo: ROOM_BAR,
  // French's, by its measured width (above).
  'lip-roll': 16,
  'ng-slides': ROOM_BAR,
  // Beside the level pill alone: 171 px at Professional.
  'warm-up': 20,
  'home-note': ROOM_BAR,
  'first-note': ROOM_BAR,
  leap: ROOM_BAR,
  // Beside Turns, the level pill and "?": 73 px at the Singer level, and 36
  // at Professional, where the English is cut short already. Croatian's
  // "Dvoglasje" is 81.0 px, of 84.7 beside its two pills, and 66.7 of 68.7 on
  // a phone 320 px wide.
  harmony: 9,
  leagues: SCREEN_BAR,
  // Over its stage with nothing beside it: 288 px.
  legend: 33,
  community: SCREEN_BAR,
  'community-result': SCREEN_BAR,
  'voice-constellation': SCREEN_BAR,
} as const

export const SCREEN_TITLES = /* @__PURE__ */ defineCopy(
  'i18n:screen-titles',
  EN,
  {
    es: () => import('./screen-titles.messages.es'),
    de: () => import('./screen-titles.messages.de'),
    fr: () => import('./screen-titles.messages.fr'),
    it: () => import('./screen-titles.messages.it'),
    hr: () => import('./screen-titles.messages.hr'),
  },
  { budgets: BUDGETS },
)
