// ============================================================
// Language layer test helpers: switch language, check catalogs, sweep a page
// ============================================================
//
// For test files and test setup only; nothing the app ships imports this.
// It imports no test runner, so it typechecks in every package that has
// tests and reports through plain values and plain errors.
//
//   withLocale('hr', () => ...)   run one piece of a test in a language
//   resetLocaleForTests()         after each test, from the setup files
//   checkCatalogs()               hold every translation to its English
//   untranslatedText(element)     what on a pseudo-language page is still
//                                 plain English, so was never moved, and
//                                 every number code wrote by hand
//
// The existing suites assert English, and keep passing untouched: the app
// language is English unless a test asks otherwise, and the reset after
// each test stops one that does from reaching the next.

import { untrack } from 'solid-js'
import { apostropheProblems, bannedProblems, budgetProblems, englishProblems, messageProblems, quoteProblems, readsAsEnglish, spacingProblems, } from './catalog-rules'
import type { CatalogLists, DefinedCopy, Messages } from './copy'
import { definedCopies, forgetCatalogs, loadLocale, registeredCatalog, registeredCatalogLists, } from './copy'
import type { Locale, TranslationLocale } from './locale'
import { appLocale, PLANNED_LOCALES, setAppLocale } from './locale'

// ------------------------------------------------------------
// Switching the language
// ------------------------------------------------------------

/**
 * Run `run` with the app in a language, then put back the one before. If
 * `run` returns a promise, the language holds until it settles.
 */
export function withLocale<T>(locale: Locale, run: () => T): T {
  const before = untrack(appLocale)
  const restore = (): void => setAppLocale(before)
  setAppLocale(locale)
  let result: T
  try {
    result = run()
  } catch (error) {
    restore()
    throw error
  }
  if (result instanceof Promise) return result.finally(restore) as T
  restore()
  return result
}

/** English again, and no catalog registered. Runs after every test. */
export function resetLocaleForTests(): void {
  setAppLocale('en')
  forgetCatalogs()
}

// ------------------------------------------------------------
// Checking translations against their English
// ------------------------------------------------------------

export interface CatalogReport {
  /** A line per fault: `<catalog key> <message key>: <what is wrong>`. */
  readonly problems: string[]
  /**
   * Every function message, as `<copy id> <message key>`. No table can
   * check a function, so each needs a reviewer and a test of its own.
   */
  readonly functionMessages: string[]
  /**
   * Every key a catalog marks stale in a language that need not be
   * complete, as `<catalog key> <message key>`: each reads in English until
   * it is translated again.
   */
  readonly staleMessages: string[]
}

export interface CatalogCheckOptions {
  /** Languages every surface must have a catalog for: those a build ships. */
  readonly complete?: readonly TranslationLocale[]
}

const TRANSLATION_LOCALES = PLANNED_LOCALES.filter(
  (locale): locale is TranslationLocale => locale !== 'en',
)

/** Each key of a catalog's own lists that is not a key of the English. */
function listProblems(
  key: string,
  lists: CatalogLists,
  english: Messages,
): string[] {
  const found: string[] = []
  for (const [list, names] of Object.entries(lists)) {
    for (const name of names ?? []) {
      if (!(name in english)) {
        found.push(
          `${key} ${name}: on its ${list} list, and not a key of the English messages`,
        )
      }
    }
  }
  return found
}

/** A key that reads as its English without saying so, and the reverse. */
function sameAsEnglishProblems(
  key: string,
  catalog: Messages,
  english: Messages,
  allowed: readonly string[],
): string[] {
  const found: string[] = []
  for (const [name, message] of Object.entries(english)) {
    if (!(name in catalog)) continue
    const same = readsAsEnglish(catalog[name], message)
    if (same && !allowed.includes(name)) {
      found.push(
        `${key} ${name}: the same as English, and not on its sameAsEnglish list`,
      )
    } else if (!same && allowed.includes(name)) {
      found.push(`${key} ${name}: on its sameAsEnglish list, and translated`)
    }
  }
  return found
}

function keyProblems(
  key: string,
  catalog: Messages,
  english: Messages,
): string[] {
  const found: string[] = []
  for (const name of Object.keys(english)) {
    if (!(name in catalog)) found.push(`${key} ${name}: missing`)
  }
  for (const name of Object.keys(catalog)) {
    if (!(name in english)) {
      found.push(`${key} ${name}: not a key of the English messages`)
    }
  }
  return found
}

function catalogProblems(
  key: string,
  catalog: Messages,
  copy: DefinedCopy,
  language: TranslationLocale,
): string[] {
  const { english, budgets } = copy
  const lists = registeredCatalogLists(key) ?? {}
  const found = keyProblems(key, catalog, english)
  for (const [name, message] of Object.entries(english)) {
    if (!(name in catalog)) continue
    const problems = [
      ...messageProblems(name, catalog[name], message, language),
      ...bannedProblems(name, catalog[name], language, key),
      ...spacingProblems(name, catalog[name], language),
      ...apostropheProblems(name, catalog[name], language),
      ...quoteProblems(name, catalog[name], language),
      ...budgetProblems(name, catalog[name], budgets[name] ?? Infinity),
    ]
    found.push(...problems.map((problem) => `${key} ${problem}`))
  }
  return [
    ...found,
    ...sameAsEnglishProblems(key, catalog, english, lists.sameAsEnglish ?? []),
    ...listProblems(key, lists, english),
  ]
}

function copyProblems(
  id: string,
  copy: DefinedCopy,
  language: TranslationLocale,
  complete: readonly TranslationLocale[],
): string[] {
  const key = `${id}.${language}`
  const catalog = registeredCatalog(key)
  if (catalog !== undefined) {
    return catalogProblems(key, catalog, copy, language)
  }
  if (copy.loaders[language] !== undefined) {
    return [`${key}: its loader registered no catalog`]
  }
  return complete.includes(language) ? [`${key}: no catalog`] : []
}

/**
 * The stale keys of one surface in one language: problems where the
 * language must be complete, and a list for a reviewer where it need not.
 */
function staleKeys(
  id: string,
  language: TranslationLocale,
  complete: readonly TranslationLocale[],
): { problems: string[]; listed: string[] } {
  const key = `${id}.${language}`
  const stale = registeredCatalogLists(key)?.stale ?? []
  const lines = stale.map((name) => `${key} ${name}`)
  return complete.includes(language)
    ? {
        problems: lines.map(
          (line) => `${line}: stale, in a language that ships`,
        ),
        listed: [],
      }
    : { problems: [], listed: lines }
}

/**
 * Hold every translation to its English: load each language through the
 * loaders the copy objects named, then compare each catalog with its
 * source. A test that imports every `*.messages.ts` file first (an eager
 * glob) checks every surface of its package.
 *
 * The rules, for each translated message: the same keys as English, no more
 * and no fewer; the same kind of message under each; the same placeholders
 * in every string, form and case; exactly the plural and ordinal forms the
 * language has; the same select cases; text that is not empty, has no space
 * at an edge, is NFC, and has no em dash, no en dash and no word the
 * language's copy rules ban (banned-words.ts); within the surface's
 * character budgets; and not its English word for word unless the catalog's
 * `sameAsEnglish` list names the key. A key the catalog marks `stale` is
 * listed, and is a problem in a language that must be complete.
 *
 * The English is held to the rules that apply to it as well: no em dash or
 * en dash, and within its budgets. Typecheck enforces some of this already;
 * the check repeats it so that a cast cannot hide a gap.
 */
export async function checkCatalogs(
  options: CatalogCheckOptions = {},
): Promise<CatalogReport> {
  for (const language of TRANSLATION_LOCALES) await loadLocale(language)
  const complete = options.complete ?? []
  const problems: string[] = []
  const functionMessages: string[] = []
  const staleMessages: string[] = []
  for (const [id, copy] of definedCopies()) {
    problems.push(...englishProblems(id, copy.english, copy.budgets))
    for (const [name, message] of Object.entries(copy.english)) {
      if (typeof message === 'function') functionMessages.push(`${id} ${name}`)
    }
    for (const language of TRANSLATION_LOCALES) {
      problems.push(...copyProblems(id, copy, language, complete))
      const stale = staleKeys(id, language, complete)
      problems.push(...stale.problems)
      staleMessages.push(...stale.listed)
    }
  }
  return { problems, functionMessages, staleMessages }
}

// ------------------------------------------------------------
// Sweeping a page shown in the pseudo-language
// ------------------------------------------------------------

export interface SweepOptions {
  /** Names that stay as they are in every language, such as the app's. */
  readonly names?: readonly string[]
}

/** The attributes a screen reader or a pointer reads out. */
const SPOKEN_ATTRIBUTES = ['aria-label', 'title', 'placeholder', 'alt']

const ELEMENT_NODE = 1
const TEXT_NODE = 3

const BRACKETED = /⟦[^⟧]*⟧/gu

/**
 * A number in the marks code types: "0.9", "45%", "10,000", "10000". The
 * pseudo-language writes each another way (pseudo.ts), format.ts for a number
 * that is handed to a message and the message for its own, so one that reads
 * like this was written by code and would read so in every language.
 */
const NUMBER_BY_HAND = /\d\.\d|%|\d,\d{3}|\d{5}/u

/** Why this test file's screens may show such numbers, if they may. */
let leftByHand: string | undefined

/**
 * Leave the numbers code writes by hand on this test file's screens be, for
 * the reason given, or with none hold them again. The setup files call it
 * before a file's first test with what src/tests/helpers/numbers-by-hand.ts
 * says of the file; nothing else does.
 */
export function leaveNumbersByHand(reason: string | undefined): void {
  leftByHand = reason
}

/**
 * Whether a string shown in the pseudo-language holds a number code wrote by
 * hand, the given names aside. A message's brackets do not cover one: a value
 * stays in them as it was handed in.
 */
export function holdsNumberByHand(
  text: string,
  names: readonly string[] = [],
): boolean {
  if (leftByHand !== undefined) return false
  let rest = text
  for (const name of names) rest = rest.split(name).join(' ')
  return NUMBER_BY_HAND.test(rest)
}
const NOTE_NAME = /(?<![\p{L}\p{N}])[A-G][#♯b♭]?\d{0,2}(?![\p{L}\p{N}])/gu
const LATIN = /\p{Script=Latin}/u

function spokenStrings(node: Node, into: string[]): void {
  if (node.nodeType === TEXT_NODE) {
    into.push(node.nodeValue ?? '')
    return
  }
  if (node.nodeType !== ELEMENT_NODE) return
  const element = node as Element
  const tag = element.tagName.toLowerCase()
  if (tag === 'script' || tag === 'style') return
  for (const name of SPOKEN_ATTRIBUTES) {
    const value = element.getAttribute(name)
    if (value !== null) into.push(value)
  }
  for (const child of element.childNodes) spokenStrings(child, into)
}

/**
 * The strings under `root` that did not come through a copy object, on a
 * page rendered in the pseudo-language (`withLocale('en-XA', ...)`). Every
 * message the layer serves is wrapped in `⟦ ⟧` there, so Latin text outside
 * the brackets was written straight into a component. So was a number in
 * plain marks, in the brackets or out ("0.9", "45%": `holdsNumberByHand`).
 * Text nodes and the `aria-label`, `title`, `placeholder` and `alt`
 * attributes are read. A whole number, note names ("C4", "F#3") and the given
 * names pass.
 */
export function untranslatedText(
  root: Element,
  options: SweepOptions = {},
): string[] {
  const all: string[] = []
  spokenStrings(root, all)
  return all
    .filter((text) => {
      if (holdsNumberByHand(text, options.names)) return true
      let rest = text.replace(BRACKETED, ' ')
      for (const name of options.names ?? []) rest = rest.split(name).join(' ')
      return LATIN.test(rest.replace(NOTE_NAME, ' '))
    })
    .map((text) => text.trim())
}

/** Throw unless every string under `root` came through a copy object. */
export function expectFullyTranslated(
  root: Element,
  options: SweepOptions = {},
): void {
  const found = untranslatedText(root, options)
  if (found.length === 0) return
  const quoted = found.map((text) => `"${text}"`).join(', ')
  throw new Error(`Text that did not come through a copy object: ${quoted}`)
}
