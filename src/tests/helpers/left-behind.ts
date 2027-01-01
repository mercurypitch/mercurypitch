// ============================================================
// What a turn of the language leaves behind on a screen
// ============================================================
//
// For a walk that opens every state of a screen in English and turns the app
// to the pseudo-language under it: the lines that did not follow, in one
// value a test can hold to nothing. What is written alike in every language,
// a name or an address, is given by the walk.

import { withLocale } from '@/lib/i18n/testing'
import { turned } from './language-turned'

/** The language turned over `root`: the lines still in plain letters, and how
 *  many came or went with it. */
export function leftBehind(
  root: Element,
  given: readonly string[],
): { plain: string[]; lines: number } {
  const [before, after, plain] = turned(root, given)
  return { plain, lines: after - before }
}

/** What a screen leaves behind that follows the language. */
export const NOTHING = { plain: [], lines: 0 }

/** A message as the pseudo-language says it. */
export const inPseudo = (read: () => string): string =>
  withLocale('en-XA', read)
