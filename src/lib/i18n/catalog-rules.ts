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
//   budgetProblems()    every form and case of a message within its budget
//   readsAsEnglish()    a translation that is its English word for word
//   BANNED_WORDS        what each language's copy never says

import type { Message, MessageKind, PluralForms } from './copy'
import { messageKind } from './copy'
import type { TranslationLocale } from './locale'

// ------------------------------------------------------------
// The copy rules, by language
// ------------------------------------------------------------

/** A word that starts so, in any case: a stem catches its family. */
function stem(start: string): RegExp {
  return new RegExp(`(?<![\\p{L}\\p{N}])${start}\\p{L}*`, 'iu')
}

/** A whole word written exactly so, such as an acronym. */
function word(exactly: string): RegExp {
  return new RegExp(`(?<![\\p{L}\\p{N}])${exactly}(?![\\p{L}\\p{N}])`, 'u')
}

/**
 * What each language's copy never says: its word for "unlock" with the
 * family a stem catches, its word for "journey", and any claim that the app
 * uses AI. A seed list: each language's glossary and its human reviewer add
 * to it, in a diff someone reviews.
 */
export const BANNED_WORDS: Readonly<
  Record<TranslationLocale, readonly RegExp[]>
> = {
  es: [
    stem('desbloque'),
    stem('viaje'),
    word('IA'),
    stem('inteligencia artificial'),
  ],
  de: [
    stem('freischalt'),
    stem('Reise'),
    word('KI'),
    stem('künstliche\\p{L}* Intelligenz'),
  ],
  fr: [
    stem('débloqu'),
    stem('parcours'),
    word('IA'),
    stem('intelligence artificielle'),
  ],
  it: [
    stem('sblocc'),
    stem('percors'),
    word('IA'),
    stem('intelligenza artificiale'),
  ],
  hr: [
    stem('otključa'),
    stem('putovanj'),
    word('UI'),
    stem('umjetn\\p{L}* inteligencij'),
  ],
}

/** An em dash or an en dash: no copy in any language uses either. */
const DASHES = /[\u2013\u2014]/u

const PLACEHOLDER = /\{(\w+)\}/gu

/** A note name ("C4", "F#3", "B♭2"), written the same in every language. */
const NOTE_NAME = /(?<![\p{L}\p{N}])[A-G][#♯b♭]?\d{0,2}(?![\p{L}\p{N}])/gu

const LETTER = /\p{L}/u

/** The banned words of a language that `text` says, as it says them. */
export function bannedWordsIn(
  text: string,
  language: TranslationLocale,
): string[] {
  const found: string[] = []
  for (const banned of BANNED_WORDS[language]) {
    const match = banned.exec(text)
    if (match !== null) found.push(match[0])
  }
  return found
}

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
  return found
}

/** What is wrong with one piece of translated text, held to its English. */
function textProblems(
  text: string,
  englishNames: readonly string[],
  language: TranslationLocale,
): string[] {
  const found = hygieneProblems(text)
  if (text === '') return found
  for (const banned of bannedWordsIn(text, language)) {
    found.push(`says "${banned}", which the ${language} copy rules ban`)
  }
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
  language: TranslationLocale,
): string[] {
  const found: string[] = []
  for (const [part, text] of Object.entries(parts)) {
    if (text === undefined) continue
    for (const problem of textProblems(text, englishNames(part), language)) {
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
  return [...found, ...partProblems(path, forms, () => names, language)]
}

function selectProblems(
  path: string,
  cases: Readonly<Record<string, string>>,
  english: Readonly<Record<string, string>>,
  language: TranslationLocale,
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
  return [...found, ...partProblems(path, cases, names, language)]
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
    return partProblems(
      path,
      { '': translated },
      () => placeholders([english]),
      language,
    )
  }
  if (typeof translated !== 'object' || typeof english !== 'object') return []
  if (translated.kind === 'select' && english.kind === 'select') {
    return selectProblems(path, translated.cases, english.cases, language)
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

/** Code points as written, `{name}` included: what a budget counts. */
function lengthOf(text: string): number {
  return [...text.normalize('NFC')].length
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
