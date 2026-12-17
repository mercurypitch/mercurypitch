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
//                                 plain English, so was never moved
//
// The existing suites assert English, and keep passing untouched: the app
// language is English unless a test asks otherwise, and the reset after
// each test stops one that does from reaching the next.

import { untrack } from 'solid-js'
import type { DefinedCopy, Message, MessageKind, Messages, PluralForms, } from './copy'
import { definedCopies, forgetCatalogs, loadLocale, messageKind, registeredCatalog, } from './copy'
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
}

export interface CatalogCheckOptions {
  /** Languages every surface must have a catalog for: those a build ships. */
  readonly complete?: readonly TranslationLocale[]
}

const TRANSLATION_LOCALES = PLANNED_LOCALES.filter(
  (locale): locale is TranslationLocale => locale !== 'en',
)

const KIND_NAMES: Readonly<Record<MessageKind, string>> = {
  text: 'text',
  function: 'a function',
  plural: 'a plural',
  ordinal: 'an ordinal',
  select: 'a select',
}

const DASHES = /[\u2013\u2014]/u

function placeholders(texts: readonly string[]): string[] {
  const names = new Set<string>()
  for (const text of texts) {
    for (const match of text.matchAll(/\{(\w+)\}/gu)) names.add(match[1])
  }
  return [...names].sort()
}

function braced(names: readonly string[]): string {
  return names.length === 0
    ? 'none'
    : names.map((name) => `{${name}}`).join(', ')
}

/** What is wrong with one piece of translated text, held to its English. */
function textProblems(text: string, englishNames: readonly string[]): string[] {
  if (text === '') return ['empty']
  const found: string[] = []
  if (text !== text.trim()) found.push('space at an edge')
  if (text !== text.normalize('NFC')) found.push('not NFC-normalized')
  if (DASHES.test(text)) found.push('an em dash or an en dash')
  const names = placeholders([text])
  if (names.join() !== englishNames.join()) {
    found.push(
      `placeholders ${braced(names)}, English has ${braced(englishNames)}`,
    )
  }
  return found
}

/** `path: problem` for every problem with each named piece of text. */
function partProblems(
  path: string,
  parts: Readonly<Record<string, string | undefined>>,
  englishNames: (part: string) => readonly string[],
): string[] {
  const found: string[] = []
  for (const [part, text] of Object.entries(parts)) {
    if (text === undefined) continue
    for (const problem of textProblems(text, englishNames(part))) {
      found.push(`${path}.${part}: ${problem}`)
    }
  }
  return found
}

function countProblems(
  path: string,
  forms: PluralForms,
  english: PluralForms,
  language: TranslationLocale,
  type: Intl.PluralRuleType,
): string[] {
  const found: string[] = []
  const has = Object.keys(forms).sort()
  const needs = [
    ...new Intl.PluralRules(language, { type }).resolvedOptions()
      .pluralCategories,
  ].sort()
  if (has.join() !== needs.join()) {
    found.push(
      `${path}: forms ${has.join(', ')}; ${language} has ${needs.join(', ')}`,
    )
  }
  const names = placeholders(Object.values(english))
  return [...found, ...partProblems(path, forms, () => names)]
}

function selectProblems(
  path: string,
  cases: Readonly<Record<string, string>>,
  english: Readonly<Record<string, string>>,
): string[] {
  const found: string[] = []
  const has = Object.keys(cases).sort()
  const needs = Object.keys(english).sort()
  if (has.join() !== needs.join()) {
    found.push(
      `${path}: cases ${has.join(', ')}; English has ${needs.join(', ')}`,
    )
  }
  return [
    ...found,
    ...partProblems(path, cases, (name) => placeholders([english[name] ?? ''])),
  ]
}

/** What is wrong with one translated message, held to its English. */
function messageProblems(
  path: string,
  translated: Message,
  english: Message,
  language: TranslationLocale,
): string[] {
  const kind = messageKind(translated)
  const englishKind = messageKind(english)
  if (kind === undefined || englishKind === undefined || kind !== englishKind) {
    const has = kind === undefined ? 'no message' : KIND_NAMES[kind]
    const needs = englishKind === undefined ? '?' : KIND_NAMES[englishKind]
    return [`${path}: ${has} where English has ${needs}`]
  }
  if (typeof translated === 'string' && typeof english === 'string') {
    return textProblems(translated, placeholders([english])).map(
      (problem) => `${path}: ${problem}`,
    )
  }
  if (typeof translated !== 'object' || typeof english !== 'object') return []
  if (translated.kind === 'select' && english.kind === 'select') {
    return selectProblems(path, translated.cases, english.cases)
  }
  if (translated.kind === 'select' || english.kind === 'select') return []
  const type = english.kind === 'plural' ? 'cardinal' : 'ordinal'
  return countProblems(path, translated.forms, english.forms, language, type)
}

function catalogProblems(
  key: string,
  catalog: Messages,
  english: Messages,
  language: TranslationLocale,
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
  for (const [name, message] of Object.entries(english)) {
    if (!(name in catalog)) continue
    const problems = messageProblems(name, catalog[name], message, language)
    found.push(...problems.map((problem) => `${key} ${problem}`))
  }
  return found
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
    return catalogProblems(key, catalog, copy.english, language)
  }
  if (copy.loaders[language] !== undefined) {
    return [`${key}: its loader registered no catalog`]
  }
  return complete.includes(language) ? [`${key}: no catalog`] : []
}

/**
 * Hold every translation to its English: load each language through the
 * loaders the copy objects named, then compare each catalog with its
 * source. A test that imports every `*.messages.ts` file first (an eager
 * glob) checks every surface of its package.
 *
 * The rules: the same keys, no more and no fewer; the same kind of message
 * under each; the same placeholders in every string, form and case; exactly
 * the plural and ordinal forms the language has; the same select cases; and
 * text that is not empty, has no space at an edge, is NFC, and has no em
 * dash or en dash. Typecheck enforces some of this already; the check
 * repeats it so that a cast cannot hide a gap.
 */
export async function checkCatalogs(
  options: CatalogCheckOptions = {},
): Promise<CatalogReport> {
  for (const language of TRANSLATION_LOCALES) await loadLocale(language)
  const problems: string[] = []
  const functionMessages: string[] = []
  for (const [id, copy] of definedCopies()) {
    for (const [name, message] of Object.entries(copy.english)) {
      if (typeof message === 'function') functionMessages.push(`${id} ${name}`)
    }
    for (const language of TRANSLATION_LOCALES) {
      problems.push(...copyProblems(id, copy, language, options.complete ?? []))
    }
  }
  return { problems, functionMessages }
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
 * the brackets was written straight into a component. Text nodes and the
 * `aria-label`, `title`, `placeholder` and `alt` attributes are read.
 * Numbers, note names ("C4", "F#3") and the given names pass.
 */
export function untranslatedText(
  root: Element,
  options: SweepOptions = {},
): string[] {
  const all: string[] = []
  spokenStrings(root, all)
  return all
    .filter((text) => {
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
