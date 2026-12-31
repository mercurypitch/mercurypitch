// ============================================================
// How large the lyrics are, the messages: three sizes
// ============================================================
//
// TRANSLATOR NOTE. The lyrics of a karaoke song come in three sizes. In the
// Karaoke room's options each word stands on a button, three side by side
// after "Text size" (`textSize` in karaoke-room.messages.ts). In Settings it
// has a row of its own, in a list that a screen reader hears as "Lyrics
// size". The room says one after a colon as well: "Text size: Large". So say
// each as an adjective of the size, in the form your word for "size" asks
// for.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  name: select({ smaller: 'Small', current: 'Medium', bigger: 'Large' }),
} as const

export type LyricsSizeMessages = typeof EN

/**
 * The longest name at 390 px, measured in a store-contents build. In the
 * Karaoke room's options the three buttons keep their size and the words
 * beside them, "Text size", wrap in what is left: with 8 characters on each
 * button, of Inter 500 at 13 px (6.48 px a character), that is 118 px. In
 * Settings each name has a row of its own.
 */
const BUDGETS = { name: 8 } as const

export const LYRICS_SIZE = /* @__PURE__ */ defineCopy(
  'i18n:lyrics-size',
  EN,
  {
    es: () => import('./lyrics-size.messages.es'),
    de: () => import('./lyrics-size.messages.de'),
    fr: () => import('./lyrics-size.messages.fr'),
    it: () => import('./lyrics-size.messages.it'),
    hr: () => import('./lyrics-size.messages.hr'),
  },
  { budgets: BUDGETS },
)
