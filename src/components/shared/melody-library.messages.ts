// ============================================================
// The melody library's list, the messages
// ============================================================
//
// TRANSLATOR NOTE. The list of melodies and sessions in the library, where
// a singer picks what to practice. Most screens that show it say their own
// words when it is empty; this is what it says when a screen gives none,
// or when a search finds nothing.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The list with nothing in it.
  empty: 'No items found.',
} as const

export type MelodyLibraryMessages = typeof EN

export const MELODY_LIBRARY = /* @__PURE__ */ defineCopy(
  'i18n:melody-library',
  EN,
  {
    es: () => import('./melody-library.messages.es'),
    de: () => import('./melody-library.messages.de'),
    fr: () => import('./melody-library.messages.fr'),
    it: () => import('./melody-library.messages.it'),
    hr: () => import('./melody-library.messages.hr'),
  },
)
