// ============================================================
// Settings with Cloud, the messages: the singer's own Karaoke songs
// ============================================================
//
// TRANSLATOR NOTE. Only a build with Mercury Pitch Cloud shows these, where
// a singer can bring songs of their own into Karaoke: the line under the
// Karaoke row in Settings, and how many of those songs the device holds on
// the Karaoke screen. A build without Cloud says what that screen holds
// instead (`karaokeLine` in settings.messages.ts).
//
// `karaokeLine` is one line, written for the device in hand: a phone, an
// iPad or a tablet. `{size}` is a size on disk as the app writes it,
// "71.2 MB", and stays as given. The songs are songs, never credits.
//
// Read only where KARAOKE_IMPORT is on (SettingsScreen.tsx, and the Karaoke
// screen's songs through imported-songs-copy.ts), so a build without Cloud
// carries none of these words, in any language.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // Under the Karaoke row: the songs this device holds, and the lyrics'
  // options.
  karaokeLine: select({
    phone: 'Songs on this phone, lyrics',
    iPad: 'Songs on this iPad, lyrics',
    tablet: 'Songs on this tablet, lyrics',
  }),
  // The Imported songs row's value on the Karaoke screen: how many there
  // are, with their size once it is known.
  songsNone: 'None',
  songCount: plural({ one: '{n} song', other: '{n} songs' }),
  songCountSize: plural({
    one: '{n} song · {size}',
    other: '{n} songs · {size}',
  }),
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
  { es: () => import('./settings.cloud.messages.es') },
  { budgets: BUDGETS },
)
