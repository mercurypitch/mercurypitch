// ============================================================
// The numbers a screen in Spanish still writes as English does
// ============================================================
//
// A point before a decimal, a percent sign close to its figure, a comma in a
// thousand. The pseudo-language's walks find every number that code writes by
// hand (`holdsNumberByHand`); an area's test in Spanish reads its real screens
// with this, in the words and the marks a singer there gets.

import { saidIn } from './said-in'

const ENGLISH_NUMBER = /\d\.\d|\d%|\d,\d{3}(?!\d)/u

/** The lines `saidIn` reads in `root` that hold one. */
export const englishNumbersIn = (root: Element): string[] =>
  saidIn(root).filter((line) => ENGLISH_NUMBER.test(line))
