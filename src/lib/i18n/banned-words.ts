// ============================================================
// Banned words: what each language's copy never says
// ============================================================
//
// `checkCatalogs()` (testing.ts) fails a translation that says one. For
// testing.ts only; nothing the app ships imports this.
//
// Each language with a glossary has its list in a file beside this one, word
// for word the glossary's section 9, and banned-words.test.ts holds each to
// its own. The other languages have a seed: the word for "unlock" with its
// family, the word for "journey", and any claim that the app uses AI. Each
// language's glossary and its human reviewer add to it.

import type { BannedList, BannedWord } from './banned-word'
import { DE } from './banned-words.de'
import { ES } from './banned-words.es'
import { FR } from './banned-words.fr'
import type { TranslationLocale } from './locale'

/** Every entry, by language. */
export const BANNED_WORDS: Readonly<Record<TranslationLocale, BannedList>> = {
  es: ES,
  de: DE,
  fr: FR,
  it: ['sblocc*', 'percors*', 'IA', 'intelligenza artificiale*'],
  hr: ['otključa*', 'putovanj*', 'UI', 'umjetn* inteligencij*'],
}

/**
 * A soft hyphen and a zero-width space, where a line may break, and a word
 * joiner, where it may not: they take no room, and part no word.
 */
export const NO_ROOM = /[\u00ad\u200b\u2060]/gu

/** An entry as a pattern: whole words, in any case but an acronym's. */
function pattern(entry: string, asWritten?: true): RegExp {
  const written = entry.replaceAll('*', '\\p{L}*')
  const flags = asWritten || entry === entry.toUpperCase() ? 'u' : 'iu'
  return new RegExp(`(?<![\\p{L}\\p{N}])${written}(?![\\p{L}\\p{N}])`, flags)
}

/** The same, for every place an entry stands in. */
function everywhere(entry: string): RegExp {
  const once = pattern(entry)
  return new RegExp(once, `g${once.flags}`)
}

interface BannedPattern extends Omit<
  BannedWord,
  'entry' | 'asWritten' | 'unless'
> {
  readonly banned: RegExp
  readonly unless: readonly RegExp[]
}

const patterns = new Map<TranslationLocale, readonly BannedPattern[]>()

function patternsOf(language: TranslationLocale): readonly BannedPattern[] {
  let built = patterns.get(language)
  if (built === undefined) {
    built = BANNED_WORDS[language].map((each) => {
      const {
        entry,
        asWritten,
        unless = [],
        ...where
      }: BannedWord = typeof each === 'string' ? { entry: each } : each
      return {
        ...where,
        banned: pattern(entry, asWritten),
        unless: unless.map(everywhere),
      }
    })
    patterns.set(language, built)
  }
  return built
}

/** Whether a word is banned in this catalog, or in any when it names none. */
function bannedIn(
  { except, only }: BannedPattern,
  catalog: string | undefined,
): boolean {
  const named = (list: readonly string[]): boolean =>
    catalog !== undefined && list.includes(catalog)
  if (only !== undefined) return named(only)
  return except === undefined || !named(except)
}

/**
 * The banned words of a language that `text` says, as it says them.
 *
 * @param catalog the key of the catalog the text is in, for a word that
 *   only some catalogs may say, or only some may not
 */
export function bannedWordsIn(
  text: string,
  language: TranslationLocale,
  catalog?: string,
): string[] {
  const found: string[] = []
  // A placeholder's name is code: `{score}` says no word. A no-break space
  // keeps a phrase on one line, and is a space here.
  const spaced = text
    .replace(/\{\w+\}/gu, '{}')
    .replace(NO_ROOM, '')
    .replace(/\s+/gu, ' ')
  for (const each of patternsOf(language)) {
    if (!bannedIn(each, catalog)) continue
    const read = each.unless.reduce(
      (rest, allowed) => rest.replace(allowed, ''),
      spaced,
    )
    const match = each.banned.exec(read)
    if (match !== null) found.push(match[0])
  }
  return found
}
