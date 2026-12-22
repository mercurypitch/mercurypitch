// ============================================================
// The marks' table: a badge's and an achievement's words, by their English
// ============================================================
//
// The two messages modules a mark is found in (badges.messages.ts and
// achievements.messages.ts), and the look-up. For mark-words.ts alone,
// which imports this file for a language other than English: everything else
// reads a mark through that one.
//
// A mark is found by the English name the server sends it with, and a text
// of it is given only where the server's own is, letter for letter, the
// English the translation was made from. A mark added on the server since
// this build, and a line reworded there, read as the server sent them
// rather than as something it no longer says.

import { ACHIEVEMENTS, ACHIEVEMENTS_ENGLISH } from './achievements.messages'
import { BADGES, BADGES_ENGLISH } from './badges.messages'

/** What a text is of its mark, as the keys of both modules end. */
export type MarkPart = '' | ': line' | ': how'

type Texts = Readonly<Record<string, string | undefined>>

/** The English of each module beside what reads it in the app's language. */
const TABLES: readonly (readonly [english: Texts, copy: Texts])[] = [
  [BADGES_ENGLISH, BADGES],
  [ACHIEVEMENTS_ENGLISH, ACHIEVEMENTS],
]

/**
 * `text`, which the server sent as this part of the mark named `name`, in
 * the app's language: read where it is drawn, so that it follows it.
 */
export function markText(name: string, part: MarkPart, text: string): string {
  const key = `${name}${part}`
  const table = TABLES.find(([english]) => english[key] === text)
  return table?.[1][key] ?? text
}
