// ============================================================
// The "..." beside a singer, the messages: its name to a screen reader
// ============================================================
//
// TRANSLATOR NOTE. On a board or in a list, the round button with three dots
// at the end of a singer's row. It opens the sheet with Report and Block
// (singer-sheet.messages.ts). {name} is the singer's name as they wrote it,
// and stays as it is. Nothing is drawn of it: a screen reader says it.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  moreAbout: 'More about {name}',
} as const

export type SingerMoreMessages = typeof EN

export const SINGER_MORE = /* @__PURE__ */ defineCopy('i18n:singer-more', EN, {
  es: () => import('./singer-more.messages.es'),
  de: () => import('./singer-more.messages.de'),
  fr: () => import('./singer-more.messages.fr'),
  it: () => import('./singer-more.messages.it'),
  hr: () => import('./singer-more.messages.hr'),
})
