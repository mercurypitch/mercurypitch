// ============================================================
// Catalog rules: what one translated message must be, held to its English
// ============================================================
//
// The rules `checkCatalogs()` (testing.ts) applies to each message, and the
// copy rules every language keeps. For testing.ts only; nothing the app
// ships imports this.
//
//   messageProblems()   a translated message against its English: its
//                       kind, placeholders, forms or cases, and its text
//   englishProblems()   the English of a surface: no dash, within budget
//   bannedProblems()    every form and case of a message without a word its
//                       language's copy never says (banned-words.ts)
//   spacingProblems()   every form and case of a message with the spaces its
//                       language sets around a sign or before a unit
//   apostropheProblems()  every form and case of a message with the
//                       apostrophe its language is printed with
//   quoteProblems()     every form and case of a message with no quotation
//                       mark but its language's own two
//   budgetProblems()    every form and case of a message within its budget
//   readsAsEnglish()    a translation that is its English word for word

import { bannedWordsIn, NO_ROOM } from './banned-words'
import type { Message, MessageKind, PluralForms } from './copy'
import { messageKind } from './copy'
import type { TranslationLocale } from './locale'

// ------------------------------------------------------------
// The copy rules every language keeps
// ------------------------------------------------------------

/** An em dash or an en dash: no copy in any language uses either. */
const DASHES = /[\u2013\u2014]/u

/**
 * A narrow no-break space or a no-break hyphen: no font of the app has
 * either, so a phone draws it from another font.
 */
const NOT_IN_OUR_FONTS = /[\u202f\u2011]/u

const PLACEHOLDER = /\{(\w+)\}/gu

/** A note name ("C4", "F#3", "B♭2"), written the same in every language. */
const NOTE_NAME = /(?<![\p{L}\p{N}])[A-G][#♯b♭]?\d{0,2}(?![\p{L}\p{N}])/gu

const LETTER = /\p{L}/u

/** Whether `text` has a word to translate: a letter outside its placeholders and note names. */
function hasWords(text: string): boolean {
  return LETTER.test(text.replace(PLACEHOLDER, ' ').replace(NOTE_NAME, ' '))
}

// ------------------------------------------------------------
// One piece of text
// ------------------------------------------------------------

/** The `{name}`s across some texts, sorted, each once. */
export function placeholders(texts: readonly string[]): string[] {
  const names = new Set<string>()
  for (const text of texts) {
    for (const match of text.matchAll(PLACEHOLDER)) names.add(match[1])
  }
  return [...names].sort()
}

function braced(names: readonly string[]): string {
  return names.length === 0
    ? 'none'
    : names.map((name) => `{${name}}`).join(', ')
}

/** The ways one piece of text breaks the copy rules, in any language. */
function hygieneProblems(text: string): string[] {
  if (text === '') return ['empty']
  const found: string[] = []
  if (text !== text.trim()) found.push('space at an edge')
  if (text !== text.normalize('NFC')) found.push('not NFC-normalized')
  if (DASHES.test(text)) found.push('an em dash or an en dash')
  if (NOT_IN_OUR_FONTS.test(text)) {
    found.push("a space or a hyphen the app's fonts do not have")
  }
  return found
}

/** What is wrong with one piece of translated text, held to its English. */
function textProblems(text: string, englishNames: readonly string[]): string[] {
  const found = hygieneProblems(text)
  if (text === '') return found
  const names = placeholders([text])
  if (names.join() !== englishNames.join()) {
    found.push(
      `placeholders ${braced(names)}, English has ${braced(englishNames)}`,
    )
  }
  return found
}

// ------------------------------------------------------------
// One message
// ------------------------------------------------------------

const KIND_NAMES: Readonly<Record<MessageKind, string>> = {
  text: 'text',
  function: 'a function',
  plural: 'a plural',
  ordinal: 'an ordinal',
  select: 'a select',
}

/**
 * The texts of a message by part: `''` for plain text, each form of a
 * plural or an ordinal, each case of a select. A function has none.
 */
export function textParts(
  message: Message,
): Readonly<Record<string, string | undefined>> {
  if (typeof message === 'string') return { '': message }
  if (typeof message === 'function') return {}
  return message.kind === 'select' ? message.cases : message.forms
}

/** `name` for plain text, `name.part` for a form or a case. */
function pathOf(name: string, part: string): string {
  return part === '' ? name : `${name}.${part}`
}

/** `path: problem` for every problem with each part of a translation. */
function partProblems(
  path: string,
  parts: Readonly<Record<string, string | undefined>>,
  englishNames: (part: string) => readonly string[],
): string[] {
  const found: string[] = []
  for (const [part, text] of Object.entries(parts)) {
    if (text === undefined) continue
    for (const problem of textProblems(text, englishNames(part))) {
      found.push(`${pathOf(path, part)}: ${problem}`)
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
  const names = (name: string) => placeholders([english[name] ?? ''])
  return [...found, ...partProblems(path, cases, names)]
}

/** What is wrong with one translated message, held to its English. */
export function messageProblems(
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
    return partProblems(path, { '': translated }, () => placeholders([english]))
  }
  if (typeof translated !== 'object' || typeof english !== 'object') return []
  if (translated.kind === 'select' && english.kind === 'select') {
    return selectProblems(path, translated.cases, english.cases)
  }
  if (translated.kind === 'select' || english.kind === 'select') return []
  const type = english.kind === 'plural' ? 'cardinal' : 'ordinal'
  return countProblems(path, translated.forms, english.forms, language, type)
}

/**
 * Whether a translated message is its English word for word: every form
 * or case the two share is the same, and the text has words to translate.
 * A function cannot be compared and never counts.
 */
export function readsAsEnglish(translated: Message, english: Message): boolean {
  if (typeof translated === 'function' || typeof english === 'function') {
    return false
  }
  if (messageKind(translated) !== messageKind(english)) return false
  const ours = textParts(translated)
  const theirs = textParts(english)
  const shared = Object.keys(ours).filter((part) => theirs[part] !== undefined)
  return (
    shared.length > 0 &&
    shared.every((part) => ours[part] === theirs[part]) &&
    shared.some((part) => hasWords(theirs[part] ?? ''))
  )
}

/**
 * Each form or case of a message that says a word its language's copy never
 * says, as `path: problem`.
 *
 * @param catalog the key of the catalog the message is in
 */
export function bannedProblems(
  path: string,
  message: Message,
  language: TranslationLocale,
  catalog: string,
): string[] {
  const found: string[] = []
  for (const [part, text] of Object.entries(textParts(message))) {
    for (const said of bannedWordsIn(text ?? '', language, catalog)) {
      found.push(
        `${pathOf(path, part)}: says "${said}", which the ${language} copy rules ban`,
      )
    }
  }
  return found
}

interface Spacing {
  /** The sign or the unit, where its space is missing or is a plain one. */
  readonly missing: RegExp
  readonly asks: 'before it' | 'after it'
}

/**
 * The spaces French sets where English sets none or a plain one, each a
 * no-break space (\u00a0), so the sign or the unit never opens a line:
 * before `:`, `;`, `!`, `?`, `%` and `»`, after `«`, and between a number
 * and its unit or its short word: days are `j`, weeks `sem.`, semitones `dt`
 * and points `pts`. Two signs in a row are one ("?!"), a sign after an
 * opening bracket needs none, and a colon with a word, a figure or a slash
 * right behind it belongs to a time or an address ("12:30").
 */
const FRENCH_SPACING: readonly Spacing[] = [
  {
    missing: /(?<!^|[\u00a0:;!?%(])[:;!?%](?![\p{L}\p{N}/{])/gu,
    asks: 'before it',
  },
  { missing: /(?<!\u00a0)»/gu, asks: 'before it' },
  { missing: /«(?!\u00a0)/gu, asks: 'after it' },
  {
    missing:
      /(?<=[\p{N}}] )(?:ms|min|s|h|j|sem\.|k?Hz|dB|BPM|[kMG]o|¢|dt|pts)(?![\p{L}\p{N}'’])/gu,
    asks: 'before it',
  },
]

/**
 * The no-break spaces Croatian sets where English sets none or a plain one:
 * before `%` and `¢`, and between a number and its unit. Its `:`, `;`, `!`
 * and `?` stand against the word, as in English. A single `s` is a unit only
 * where the phrase ends behind it: before a word it is "with" ("{song} s
 * tekstom").
 */
const CROATIAN_SPACING: readonly Spacing[] = [
  { missing: /(?<=[\p{N}}] ?)[%¢]/gu, asks: 'before it' },
  {
    missing:
      /(?<=[\p{N}}] )(?:(?:ms|min|h|k?Hz|dB|BPM|[kMG]B)(?![\p{L}\p{N}])|s(?! ?[\p{L}\p{N}{„]))/gu,
    asks: 'before it',
  },
]

const SPACING: Partial<Record<TranslationLocale, readonly Spacing[]>> = {
  fr: FRENCH_SPACING,
  hr: CROATIAN_SPACING,
}

/**
 * Each form or case of a message without a space its language sets around a
 * sign or before a unit, as `path: problem`.
 */
export function spacingProblems(
  path: string,
  message: Message,
  language: TranslationLocale,
): string[] {
  const found: string[] = []
  for (const [part, text] of Object.entries(textParts(message))) {
    for (const { missing, asks } of SPACING[language] ?? []) {
      for (const [sign] of (text ?? '').matchAll(missing)) {
        found.push(
          `${pathOf(path, part)}: "${sign}" without the no-break space ${language} sets ${asks}`,
        )
      }
    }
  }
  return found
}

/**
 * The languages whose copy has the curly apostrophe alone, as French and
 * Italian are printed: they drop a vowel in almost every sentence
 * ("l’oreille", "l’orecchio").
 */
const CURLY_APOSTROPHE: readonly TranslationLocale[] = ['fr', 'it']

/**
 * Each form or case of a message with a straight apostrophe where its
 * language has the curly one, as `path: problem`.
 */
export function apostropheProblems(
  path: string,
  message: Message,
  language: TranslationLocale,
): string[] {
  if (!CURLY_APOSTROPHE.includes(language)) return []
  return Object.entries(textParts(message))
    .filter(([, text]) => text?.includes("'") === true)
    .map(
      ([part]) =>
        `${pathOf(path, part)}: a straight apostrophe, where ${language} has the curly one (’)`,
    )
}

/**
 * The two marks each language quotes with. Croatian and German both open low,
 * and their closing marks (” and “) look almost the same.
 */
const QUOTES: Readonly<Record<TranslationLocale, string>> = {
  es: '«»',
  de: '„“',
  fr: '«»',
  it: '“”',
  hr: '„”',
}

/** Every mark one of them quotes with, and the typewriter's. */
const ANY_QUOTE = /["„“”«»]/gu

/**
 * Each quotation mark in a form or case of a message that is not one of its
 * language's two, as `path: problem`.
 */
export function quoteProblems(
  path: string,
  message: Message,
  language: TranslationLocale,
): string[] {
  const [opening, closing] = QUOTES[language]
  const found: string[] = []
  for (const [part, text] of Object.entries(textParts(message))) {
    for (const [mark] of (text ?? '').matchAll(ANY_QUOTE)) {
      if (mark === opening || mark === closing) continue
      found.push(
        `${pathOf(path, part)}: the quotation mark ${mark}, where ${language} has ${opening} and ${closing}`,
      )
    }
  }
  return found
}

/** Code points as written, `{name}` included: what a budget counts. */
function lengthOf(text: string): number {
  return [...text.normalize('NFC').replace(NO_ROOM, '')].length
}

/** Each form or case of a message over its budget, as `path: problem`. */
export function budgetProblems(
  path: string,
  message: Message,
  budget: number,
): string[] {
  const found: string[] = []
  for (const [part, text] of Object.entries(textParts(message))) {
    if (text === undefined || lengthOf(text) <= budget) continue
    found.push(
      `${pathOf(path, part)}: ${lengthOf(text)} characters, over its budget of ${budget}`,
    )
  }
  return found
}

/**
 * The English of one surface against the rules that hold for it too: no
 * em dash or en dash in any form or case, every budget for a key it has,
 * and every key within its budget.
 *
 * @param id the surface's `i18n:<name>`, which starts each line
 */
export function englishProblems(
  id: string,
  english: Readonly<Record<string, Message>>,
  budgets: Readonly<Record<string, number | undefined>>,
): string[] {
  const found: string[] = []
  for (const [name, message] of Object.entries(english)) {
    for (const [part, text] of Object.entries(textParts(message))) {
      if (text !== undefined && DASHES.test(text)) {
        found.push(`${id} ${pathOf(name, part)}: an em dash or an en dash`)
      }
    }
  }
  for (const [name, budget] of Object.entries(budgets)) {
    if (budget === undefined) continue
    const message = english[name]
    if (message === undefined) {
      found.push(`${id} ${name}: a budget for a key the English does not have`)
      continue
    }
    found.push(
      ...budgetProblems(name, message, budget).map((line) => `${id} ${line}`),
    )
  }
  return found
}
