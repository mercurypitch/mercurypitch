// ============================================================
// A room that did not load, the messages
// ============================================================
//
// TRANSLATOR NOTE. On Guitar Night and Karaoke Night a part of the page loads
// when it is opened. When that fails, because the connection dropped, this
// stands in its place.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // {part} names what did not load, as the start of a sentence and with its
  // article: "The rehearsal room", "Your account". Each room writes its own,
  // so in a language where the verb or "loaded" follows the noun, turn the
  // sentence so that nothing has to: "Could not load: {part}."
  notLoaded: '{part} could not be loaded.',
  // Right after it, in quieter letters.
  whatToDo: 'Check your connection and reload the page.',
  // The button under it.
  reload: 'Reload',
} as const

export type ChunkErrorMessages = typeof EN

export const CHUNK_ERROR = /* @__PURE__ */ defineCopy('i18n:chunk-error', EN)
