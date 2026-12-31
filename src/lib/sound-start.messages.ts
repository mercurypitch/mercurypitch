// ============================================================
// A sound that did not start, the messages
// ============================================================
//
// TRANSLATOR NOTE. A browser on an iPhone or iPad can play a page's sound into
// nothing. The website starts it over by itself, twice at most, and says this
// where that did not help: in the corner of the page, or in an exercise room
// beside its Try again.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Only a reload helps, so it says that, and not how to look for a cause.
  stands: 'The sound did not start. Reload the page to try again.',
} as const

export type SoundStartMessages = typeof EN

export const SOUND_START = /* @__PURE__ */ defineCopy('i18n:sound-start', EN)

/**
 * The same words in plain English, for the phone app: it carries them and
 * never says them (sound-start.ts), and its bundle holds no messages without
 * their translations. Read behind `IS_NATIVE_BUILD ? ... : ...`.
 */
export const SOUND_START_ENGLISH: Readonly<Record<keyof typeof EN, string>> = EN
