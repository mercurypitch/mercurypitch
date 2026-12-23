// ============================================================
// The pseudo-language sweep, letter by letter, for bars of symbols
// ============================================================
//
// `plainEnglish` (pseudo-sweep.ts) lets everything inside a message's
// brackets pass, and reads four attributes. A word handed to a message as
// its value ("Loaded: {song}") stands inside its brackets, and a canvas or a
// slider says its state in an `aria-description` or an `aria-valuetext`.
// This reads everything `saidIn` does, a line at a time: the pseudo-language
// marks each letter of the layer's own words, so a plain one, inside a
// message or outside, was written by something else.

import { holdsNumberByHand } from '@/lib/i18n/testing'
import { outsideMessages } from './pseudo-sweep'
import { saidIn } from './said-in'

/** What `saidIn` puts in front of a name, a tip and the like. */
const WHAT = /^(?:name|tip|hint|picture|about|value): /u

/** The name of a note or a key, which every language writes alike. */
const NOTE_NAME = /(?<![\p{L}\p{N}])[A-G][#♯b♭]?\d{0,2}(?![\p{L}\p{N}])/gu

/**
 * Whether a string shown in the pseudo-language holds a letter that did not
 * come through the layer, the names of notes and the given names aside.
 */
export function holdsPlain(
  text: string,
  names: readonly string[] = [],
): boolean {
  if (holdsNumberByHand(text, names)) return true
  let rest = text
  for (const name of names) rest = rest.split(name).join(' ')
  rest = rest.replace(NOTE_NAME, ' ')
  return /[a-z]/iu.test(rest) || /\p{Script=Latin}/u.test(outsideMessages(rest))
}

/** The lines `saidIn` reads in `root` that hold one. */
export const plainIn = (
  root: Element,
  names: readonly string[] = [],
): string[] =>
  saidIn(root).filter((line) => holdsPlain(line.replace(WHAT, ''), names))
