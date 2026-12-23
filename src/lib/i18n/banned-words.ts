// ============================================================
// Banned words: what each language's copy never says
// ============================================================
//
// `checkCatalogs()` (testing.ts) fails a translation that says one. For
// testing.ts only; nothing the app ships imports this.
//
// An entry is written as the glossary writes it: `clave` is that whole word
// or phrase in any case, `desbloque*` any ending of it, and an acronym
// (`IA`) is matched in its capitals alone. The Spanish list is its
// glossary's (docs/i18n/glossary-es.md, section 9), and banned-words.test.ts
// holds the two together. The other languages have a seed: the word for
// "unlock" with its family, the word for "journey", and any claim that the
// app uses AI. Each language's glossary and its human reviewer add to it.

import type { CatalogId } from './copy'
import type { TranslationLocale } from './locale'

interface BannedWord {
  readonly entry: string
  /** The one phrase it may be a part of. */
  readonly unless?: string
  /** The catalogs where it is the right word. */
  readonly except?: readonly CatalogId[]
  /** The only catalogs it is banned in. */
  readonly only?: readonly CatalogId[]
}

const ES: readonly (string | BannedWord)[] = [
  // Say what opens. The one sense that passes is unblocking a singer.
  {
    entry: 'desbloque*',
    except: ['i18n:blocked-list.es', 'i18n:singer-sheet.es'],
  },
  'viaje',
  'viajes',
  'IA',
  'inteligencia artificial',
  'aprendizaje automático',
  'machine learning',
  'red neuronal',
  'redes neuronales',

  // The family of the mood word the English copy never uses.
  'calma*',
  'calmo',
  'calmos',
  'cálmate',
  'tranquil*',
  'tranquilízate',
  'sereno',
  'serena',
  'serenos',
  'serenas',
  'serenidad',
  'sosiego',
  'sosegad*',
  'apacible',
  'apacibles',

  // Filler.
  'sin fisuras',
  'potente',
  'potentes',
  'crucial',
  'cruciales',
  'increíble',
  'increíbles',
  'revolucionari*',
  'innovador*',
  'de última generación',
  'vanguardia',
  'vanguardista',
  'inmersiv*',
  'sin esfuerzo',
  'al siguiente nivel',
  'a otro nivel',
  'mágic*',
  'magia',
  'épic*',
  'brutal',
  'alucinante',
  'espectacular',
  'asombros*',
  'fantástic*',
  'impresionante',
  'genial',
  'intuitiv*',
  'fácil de usar',

  // The app says `tú`, to one singer whose gender it does not know.
  'usted',
  'ustedes',
  'vosotros',
  'vosotras',
  'estás listo',
  'estás lista',
  'estás seguro',
  'estás segura',
  'estás preparado',
  'estás preparada',
  'bienvenido',
  'bienvenidos',
  'suscrito',
  'suscrita',
  'conectado como',
  'conectada como',
  'desconectado',
  'desconectada',

  // Rejected words, each with another the app uses for the same thing. How a
  // guitar's strings are tuned is the one `afinación` that passes, in its tuner.
  { entry: 'afinación', except: ['i18n:guitar-tools.es'] },
  'clave',
  'tesitura',
  'puntaje',
  'céntimos',
  'centésimas',
  'móvil',
  'móviles',
  'celular',
  'celulares',
  'smartphone',
  'micro',
  'cascos',
  'audífonos',
  'ranking',
  'tablero',
  'escalón',
  'escalones',
  'configuración',
  'apariencia',
  'quinta perfecta',
  'cuarta perfecta',
  'octava perfecta',
  'vocalización',
  'vocalizar',
  'nota sostenida',
  'nota mantenida',
  'vibración de labios',
  'gemelo vocal',
  'gemela vocal',
  'el fundador',
  'la fundadora',
  'el Founder',
  'la Founder',
  'batidos',
  'segunda voz',
  'nota de casa',
  { entry: 'el banco', unless: 'el banco de trabajo' },
  'loguear*',
  'reportar',
  // A take is a line and its numbers, with no sound to play back.
  {
    entry: 'grabación',
    only: ['i18n:shell.es', 'i18n:sing-room.es', 'i18n:sing-take.es'],
  },
]

/** Every entry, by language. */
export const BANNED_WORDS: Readonly<
  Record<TranslationLocale, readonly (string | BannedWord)[]>
> = {
  es: ES,
  de: ['freischalt*', 'Reise*', 'KI', 'künstliche* Intelligenz*'],
  fr: ['débloqu*', 'parcours*', 'IA', 'intelligence artificielle*'],
  it: ['sblocc*', 'percors*', 'IA', 'intelligenza artificiale*'],
  hr: ['otključa*', 'putovanj*', 'UI', 'umjetn* inteligencij*'],
}

/** An entry as a pattern: whole words, in any case but an acronym's. */
function pattern(entry: string): RegExp {
  const written = entry.replaceAll('*', '\\p{L}*')
  const flags = entry === entry.toUpperCase() ? 'u' : 'iu'
  return new RegExp(`(?<![\\p{L}\\p{N}])${written}(?![\\p{L}\\p{N}])`, flags)
}

interface BannedPattern extends Omit<BannedWord, 'entry' | 'unless'> {
  readonly banned: RegExp
  readonly unless?: RegExp
}

const patterns = new Map<TranslationLocale, readonly BannedPattern[]>()

function patternsOf(language: TranslationLocale): readonly BannedPattern[] {
  let built = patterns.get(language)
  if (built === undefined) {
    built = BANNED_WORDS[language].map((each) => {
      const { entry, unless, ...where }: BannedWord =
        typeof each === 'string' ? { entry: each } : each
      return {
        ...where,
        banned: pattern(entry),
        unless: unless === undefined ? undefined : pattern(unless),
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
  // A no-break space keeps a phrase on one line, and is a space here.
  const spaced = text.replace(/\s+/gu, ' ')
  for (const each of patternsOf(language)) {
    if (!bannedIn(each, catalog)) continue
    const read =
      each.unless === undefined ? spaced : spaced.replace(each.unless, '')
    const match = each.banned.exec(read)
    if (match !== null) found.push(match[0])
  }
  return found
}
