// ============================================================
// How large the lyrics are, the messages: three sizes
// ============================================================
//
// TRANSLATOR NOTE. The lyrics of a karaoke song come in three sizes. Each
// word stands on a button of its own, three side by side, under "Text size"
// in the Karaoke room's options, in Settings and in the website's mixer. In
// the room it can also follow a colon: "Text size: Large". So say each as an
// adjective of the size, in the form your word for "Text size" asks for.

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
  {},
  { budgets: BUDGETS },
)
