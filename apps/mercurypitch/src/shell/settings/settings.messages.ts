// ============================================================
// Settings, the messages: the list itself, its groups and rows
// ============================================================
//
// TRANSLATOR NOTE. Settings is a short list of grouped rows. A row that
// leads somewhere opens a screen of its own, and its label is that
// screen's name (screen-titles.messages.ts holds the titles): Microphone,
// Storage, This phone, Appearance, About Mercury Pitch. A group's title is
// drawn in capitals by the screen; write it as a name, in sentence case.
//
// Words that would translate badly here:
//
//   This phone    the device in hand: a phone, an iPad or a tablet, one
//                 case each (`thisDevice`)
//   Off           the microphone was refused: the app cannot hear the
//                 singer until it is allowed in the device's settings
//   Sing          the Sing room's name, as on its tab; never the verb
//   Rooms         the app's rooms (Sing, Karaoke), not rooms of a house
//   counts        numbers the app counts (app opens, sessions), never a
//                 nobleman; the privacy notice, which stays in English,
//                 quotes `usageCounts` in English
//
// Kept in English in every language (sameAsEnglish): `karaoke`, the
// Karaoke room's name. "Mercury Pitch" in `aboutApp` is the app's name and
// stays as it is; the words around it are translated.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The device's group ──
  // The group's title and the row that opens the device's own screen.
  thisDevice: select({
    phone: 'This phone',
    iPad: 'This iPad',
    tablet: 'This tablet',
  }),
  microphone: 'Microphone',
  // The Microphone row's value once the microphone was refused.
  microphoneOff: 'Off',
  storage: 'Storage',
  appearance: 'Appearance',
  // Under the Account row, while the phone holds an account to delete.
  deleteAccount: 'Delete account',

  // ── Rooms ──
  rooms: 'Rooms',
  // A switch above Sing and Karaoke, on from the start: hides stage controls
  // while singing in both rooms.
  hideControls: 'Hide controls while singing',
  sing: 'Sing',
  // Under Sing: its options are on the room's own screen, behind a gear.
  singLine: "Its options are behind the room's gear",
  karaoke: 'Karaoke',
  // Under Karaoke, in a build that does not import songs: the two settings
  // its screen holds.
  karaokeLine: 'Text size and the next song',

  // ── Privacy ──
  privacy: 'Privacy',
  // A switch, on until the singer turns it off.
  usageCounts: 'Share anonymous counts',
  usageCountsLine:
    'Counts app opens, sign-ups, sessions and the steps you reach, under a random ID. Never your name or your voice.',

  // ── About ──
  about: 'About',
  aboutApp: 'About Mercury Pitch',

  // At the foot of Settings and of About, beside a padlock: nothing the
  // singer sings is heard by anyone else.
  privacyLine: 'Only you can hear you.',

  // The question Settings asks before something that loses data: the
  // button that keeps everything as it was.
  cancel: 'Cancel',
} as const

export type SettingsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: a slot's width over the wider of an English and a
 * Spanish sample's average advance in its font.
 *
 *   a row's label  Inter 400 at 15 px (7.41 px a character): the label's
 *                  box beside its value and chevron. Microphone 86 px
 *                  beside a heard input's name at its cap of half the row;
 *                  Storage 193 px beside "999 MB"; This phone 113.6 px
 *                  beside a model as long as "Samsung SM-X710"; Appearance
 *                  139 px beside "Match the tablet"; About Mercury Pitch
 *                  169.3 px beside a version, "0.6.0 (380)"; Delete account
 *                  and Karaoke 258 px beside the chevron; Sing 288 px; the
 *                  counts' switch row 225 px beside the switch
 *   a group title  322 px of Inter 500 at 11 px in capitals, 0.04 em apart
 *                  (7.15); This phone's group title is wider than its row
 *   a row's value  half the row, 160 px of Inter 400 at 14 px (6.88), past
 *                  which it ends in an ellipsis
 *   Cancel         half of the 280 px alert, 139 px of Inter 500 at 17 px
 *                  (8.47)
 */
const BUDGETS = {
  thisDevice: 15,
  microphone: 11,
  microphoneOff: 23,
  storage: 26,
  appearance: 18,
  deleteAccount: 34,
  rooms: 45,
  hideControls: 34,
  sing: 38,
  karaoke: 34,
  privacy: 45,
  usageCounts: 30,
  about: 45,
  aboutApp: 22,
  cancel: 16,
} as const

export const SETTINGS = /* @__PURE__ */ defineCopy(
  'i18n:settings',
  EN,
  {
    es: () => import('./settings.messages.es'),
    de: () => import('./settings.messages.de'),
    fr: () => import('./settings.messages.fr'),
    it: () => import('./settings.messages.it'),
    hr: () => import('./settings.messages.hr'),
  },
  { budgets: BUDGETS },
)
