// ============================================================
// What stands on a screen as the language changes under it
// ============================================================
//
// A walk opens a screen in English and turns the app to the pseudo-language
// with the screen open: a word read once, as the screen was made, stays in
// English and shows. This does the turn and says what came of it, so a walk
// can hold all three: how many lines there were, how many there are, and
// which of them still hold a letter that did not come through the layer.

import { setAppLocale } from '@/lib/i18n/locale'
import { plainIn } from './plain-letters'
import { saidIn } from './said-in'

/**
 * Turn the app to the pseudo-language and read `root` again: the lines
 * before, the lines after, and those still in plain letters, the given names
 * and the names of notes aside. Lines that come or go with the language
 * mean the two readings are not of one screen.
 */
export function turned(
  root: Element,
  names: readonly string[] = [],
): [before: number, after: number, plain: string[]] {
  const before = saidIn(root).length
  setAppLocale('en-XA')
  return [before, saidIn(root).length, plainIn(root, names)]
}
