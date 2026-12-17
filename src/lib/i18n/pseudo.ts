// ============================================================
// Pseudo-language: English made longer and marked, to find what is missed
// ============================================================
//
// `en-XA` is not a translation. It is English with every letter accented,
// about a third more length, and brackets around the whole string, built on
// each read. It answers two questions before a translator starts:
//
//   - Was this string moved onto the language layer? Text that still reads
//     as plain English on a pseudo-language screen was not.
//   - Does the layout hold a longer language? German and French run about a
//     third longer than English, and a string cut off by its box loses its
//     closing bracket.
//
// A test build's, never a store build's: copy.ts reaches this module only
// behind a build constant, so a store build drops it whole. Keep the module
// free of side effects (literals and functions only), or that stops holding.
// Its bundle marker, `i18n:pseudo` (PSEUDO_LANGUAGE below), is how
// apps/mercurypitch/scripts/assert-bundle.mjs sees that it did.

const PLAIN = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
const ACCENTED = 'àƀçďéƒĝĥîĵķļɱñöþɋŕšţûṽŵẋýžÀƁÇĎÉƑĜĤÎĴĶĻṀÑÖÞɊŔŜŢÛṼŴẊÝŽ'

const OPEN = '⟦'
const CLOSE = '⟧'

/** How much longer than English the text is made. */
const GROWTH = 0.35

/** The least padding, so that a two-letter label still grows. */
const MIN_PADDING = 2

/** Dots in a run of padding before a space lets a line wrap. */
const GROUP = 5

function accent(text: string): string {
  let out = ''
  for (const letter of text) {
    const at = PLAIN.indexOf(letter)
    out += at === -1 ? letter : ACCENTED[at]
  }
  return out
}

/** At least `length` characters of dots, in groups, never ending on a space. */
function padding(length: number): string {
  let out = ''
  while (out.length < length || out.endsWith(' ')) {
    out += out.length % (GROUP + 1) === GROUP ? ' ' : '·'
  }
  return out
}

/**
 * A message in the pseudo-language. `{name}` placeholders are kept as they
 * are written, so the text can still be filled afterwards.
 */
export function pseudoLocalize(text: string): string {
  if (text === '') return ''
  const accented = text
    .split(/(\{\w+\})/u)
    .map((part, index) => (index % 2 === 1 ? part : accent(part)))
    .join('')
  const pad = padding(Math.max(MIN_PADDING, Math.ceil(text.length * GROWTH)))
  return `${OPEN}${accented}${pad}${CLOSE}`
}

/**
 * The pseudo-language as copy.ts shows it. Its marker is its bundle marker,
 * as a surface's id is: a build carries the string exactly when it can show
 * the pseudo-language, which apps/mercurypitch/scripts/assert-bundle.mjs
 * LANGUAGES checks both ways (in a test build with the Developer screen,
 * out of the store binary).
 */
export const PSEUDO_LANGUAGE = {
  marker: 'i18n:pseudo',
  localize: pseudoLocalize,
} as const
