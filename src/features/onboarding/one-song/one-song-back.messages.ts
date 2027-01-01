// ============================================================
// One song's way back on Home, the messages
// ============================================================
//
// TRANSLATOR NOTE. Somebody who said "Not now" to One song (one song to sing
// and play, room by room) finds one small button on Home, with the mascot
// beside it, that opens it again. It stands beside the page's title, so it is
// short; on a narrow phone only `short` is shown, which has to be words of
// `line`.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  line: 'Play one song',
  short: 'One song',
} as const

export type OneSongBackMessages = typeof EN

export const ONE_SONG_BACK = /* @__PURE__ */ defineCopy(
  'i18n:one-song-back',
  EN,
  {
    de: () => import('./one-song-back.messages.de'),
    es: () => import('./one-song-back.messages.es'),
    fr: () => import('./one-song-back.messages.fr'),
    hr: () => import('./one-song-back.messages.hr'),
    it: () => import('./one-song-back.messages.it'),
  },
  { budgets: { line: 24, short: 16 } },
)
