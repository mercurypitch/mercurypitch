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

export const LYRICS_SIZE = /* @__PURE__ */ defineCopy('i18n:lyrics-size', EN)
