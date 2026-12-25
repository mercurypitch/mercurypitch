// ============================================================
// Phone numbers in a file's name, which are never asked for
// ============================================================
//
// Calls are recorded under the number and the name of whoever called: "Ana
// 091 555 0100". Whose number that is stays on the device, so it is taken out
// before the name is read. A song whose title looks like one is the price.
//
// Tests: phone-number.test.ts, find-song.test.ts.

/** Where a number ends. "1080p", "320kbps" and "320 kbps" are none. */
const END = String.raw`(?![\d\p{L}]|\s(?:kbps|kb|khz|hz|fps|bit)\b)`

const numbers = (pattern: string): RegExp => new RegExp(pattern + END, 'giu')

/** "+385 91 555 0100", "00385 91 555 0100". Not the "00" in "138 0013 8000". */
const WITH_A_COUNTRY = numbers(
  String.raw`(?:\+|(?<!\d[\s.-]?)00(?=[1-9]))\(?\d(?:[\s()./-]{0,2}\d){6,}`,
)

/** "091 555 2010", whose end is no year. */
const WITH_A_ZERO = numbers(
  String.raw`(?<!\d)\(?0[1-9]\d{1,3}\)?(?:[\s./-]{1,2}\d{2,4}){2,}`,
)

/** Two groups of digits and more: "138 0013 8000", "(11) 98765-4321". */
const IN_GROUPS = numbers(
  String.raw`(?<!\d)(?:1[\s.-])?\(?\d{2,5}(?:(?:\)\s?|[\s./-])\d{2,5})+`,
)

/** Without a gap: "0915550100". */
const IN_ONE = /\d{6,}/g

/** A date and its time, which would look like a title: "20240101 1530". */
const DATE_AND_TIME = numbers(String.raw`\d{8}[\s-]\d{4,6}`)

const FEWEST_DIGITS = 8
const YEAR = /(?<!\d)(?:19|20)\d{2}(?!\d)/
/** "(555) 010-2019": the end is no year. */
const THREE_THREE_FOUR =
  /^(?:1[\s.-])?\(?\d{3}(?:\)\s?|[\s.-])\d{3}[\s.-]\d{4}$/
/** Free numbers and "867-5309" are nobody's, and songs. */
const NOBODYS =
  /(?<!\d)(?:1[\s.-]8(\d)\1[\s.-]\d{3}[\s.-]\d{4}|867[\s.-]5309)(?!\d)/

const isSomebodys = (number: string): boolean => !NOBODYS.test(number)

const isAPhoneNumber = (groups: string): boolean =>
  THREE_THREE_FOUR.test(groups) ||
  (!YEAR.test(groups) && groups.replace(/\D/g, '').length >= FEWEST_DIGITS)

/** A "+" that is a space, "Ada+Lane", and not a phone number's. */
export const PLUS = /\+(?!\d(?:[\s_()./-]{0,2}\d){6,})/g

/** Text without the phone numbers in it. */
export function withoutPhoneNumbers(text: string): string {
  const out = (number: string): string => (isSomebodys(number) ? ' ' : number)
  return text
    .replace(WITH_A_COUNTRY, out)
    .replace(WITH_A_ZERO, out)
    .replace(IN_GROUPS, (groups) =>
      isAPhoneNumber(groups) ? out(groups) : groups,
    )
    .replace(DATE_AND_TIME, ' ')
    .replace(IN_ONE, ' ')
}
