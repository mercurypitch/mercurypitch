// ============================================================
// The numbers a screen in Spanish still writes as English does
// ============================================================
//
// A point before a decimal, a percent or cents sign close to its figure, a
// comma in a thousand or ten thousand with no mark in it. The
// pseudo-language's walks find every number that code writes by hand
// (`holdsNumberByHand`); an area's test in Spanish reads its real screens
// with this, in the words and the marks a singer there gets.

import { saidIn } from './said-in'

/** A point before three digits and no more is Spanish: "10.000". */
export const ENGLISH_NUMBER =
  /\d\.(?!\d{3}(?!\d))\d|\d[%¢]|\d,\d{3}(?!\d)|\d{5}/u

/** The lines `saidIn` reads in `root` that hold one. */
export const englishNumbersIn = (root: Element): string[] =>
  saidIn(root).filter((line) => ENGLISH_NUMBER.test(line))
