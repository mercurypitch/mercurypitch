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
//
// Its numbers have marks no code types: `٫` before the decimals, `٪` for
// percent, `٬` between thousands. format.ts writes them for it, and a
// message's own "%" and "0.5" take them here, as a translation writes its
// own. So a plain "0.9" or "45%" on a page in this language was written by
// code, past format.ts, and would read so in every language: the sweeps
// report it (testing.ts).

/**
 * Whether this build can show the pseudo-language: a test build, or a unit
 * test. Both sides are build constants, so a store build folds this to
 * false and drops the rest of this file with the branches that reach it.
 *
 * Plain Node has no `import.meta.env`, and Playwright loads tables that
 * carry messages there (the store shots' fixtures read the Ear Lab's
 * drills), so the first line asks for it before the others read it. The
 * `?.` belongs on that line alone: Vite drops a key that a build leaves
 * undefined only where a plain dot reads it, and the web build leaves
 * VITE_PORTABLE_CONSOLE undefined.
 */
export const PSEUDO_AVAILABLE =
  import.meta.env?.MODE !== undefined &&
  (import.meta.env.VITE_PORTABLE_CONSOLE === 'true' ||
    import.meta.env.MODE === 'test')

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

/** Its marks in a number, by the part `Intl` calls each. */
const MARKS = { decimal: '٫', group: '٬', percentSign: '٪' } as const

/** A number `Intl` took apart, put together with those marks. */
export function pseudoNumber(parts: readonly Intl.NumberFormatPart[]): string {
  return parts
    .map(({ type, value }) =>
      type in MARKS ? MARKS[type as keyof typeof MARKS] : value,
    )
    .join('')
}

/** The same marks in the numbers a message writes itself: "4.5", "100%", and
 *  "10,000" with or without its comma. */
function markNumbers(text: string): string {
  return text
    .replace(/(\d)\.(?=\d)/gu, `$1${MARKS.decimal}`)
    .replace(/(\d),(?=\d{3})/gu, `$1${MARKS.group}`)
    .replace(/\d{5,}/gu, (run) =>
      run.replace(/\d(?=(?:\d{3})+$)/gu, `$&${MARKS.group}`),
    )
    .replaceAll('%', MARKS.percentSign)
}

function accent(text: string): string {
  let out = ''
  for (const letter of markNumbers(text)) {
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
 * are written, so the text can still be filled afterwards, and what fills
 * them stays as it came.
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
