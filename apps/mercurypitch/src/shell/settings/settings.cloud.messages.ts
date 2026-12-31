// ============================================================
// Settings with Cloud, the messages: the singer's own Karaoke songs
// ============================================================
//
// TRANSLATOR NOTE. Only a build with Mercury Pitch Cloud shows these, where
// a singer can bring songs of their own into Karaoke: the line under the
// Karaoke row in Settings, and on the Karaoke screen the group of the songs
// this device holds. A build without Cloud says what that screen holds
// instead (`karaokeLine` in settings.messages.ts).
//
// `karaokeLine` and `songsHere` are one line each, written for the device in
// hand: a phone, an iPad or a tablet. `{size}` is a size on disk as the app
// writes it, "71.2 MB", and stays as given. The songs are songs, never
// credits.
//
// Read only where KARAOKE_IMPORT is on (SettingsScreen.tsx, and the Karaoke
// screen's songs in KaraokeSongsGroups.tsx), so a build without Cloud carries
// none of these words, in any language.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // Under the Karaoke row: the songs this device holds, and the lyrics'
  // options.
  karaokeLine: select({
    phone: 'Songs on this phone, lyrics',
    iPad: 'Songs on this iPad, lyrics',
    tablet: 'Songs on this tablet, lyrics',
  }),

  // ── On the Karaoke screen, the songs this device holds ──
  // The group's heading. The names of its two rows, "Imported songs" and
  // "Remove imported songs", are Storage's (storage.messages.ts).
  songsHere: select({
    phone: 'Songs on this phone',
    iPad: 'Songs on this iPad',
    tablet: 'Songs on this tablet',
  }),
  // The Imported songs row's value: how many there are, with their size once
  // it is known.
  songsNone: 'None',
  songCount: plural({ one: '{n} song', other: '{n} songs' }),
  songCountSize: plural({
    one: '{n} song · {size}',
    other: '{n} songs · {size}',
  }),
  // Under the group. The example songs are the ones the app brings with it:
  // they are not counted above, and are not removed.
  examplesStay: 'The example songs are part of the app and stay.',
} as const

export type SettingsCloudMessages = typeof EN

/**
 * A row's value at 390 px: half the row, 160 px of Inter 400 at 14 px
 * (6.88 px a character, the wider of an English and a Spanish sample), past
 * which it ends in an ellipsis. `{size}` is counted as written; "71.2 MB"
 * is as long.
 */
const BUDGETS = {
  songsNone: 23,
  songCount: 23,
  songCountSize: 23,
} as const

export const SETTINGS_CLOUD = /* @__PURE__ */ defineCopy(
  'i18n:settings-cloud',
  EN,
  {
    es: () => import('./settings.cloud.messages.es'),
    de: () => import('./settings.cloud.messages.de'),
    fr: () => import('./settings.cloud.messages.fr'),
    it: () => import('./settings.cloud.messages.it'),
    hr: () => import('./settings.cloud.messages.hr'),
  },
  { budgets: BUDGETS },
)
