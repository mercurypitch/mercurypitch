// ============================================================
// Banned words: what each language's copy never says
// ============================================================
//
// `checkCatalogs()` (testing.ts) fails a translation that says one. For
// testing.ts only; nothing the app ships imports this.
//
// An entry is written as the glossary writes it: `clave` is that whole word
// or phrase in any case, `desbloque*` any ending of it, and an acronym
// (`IA`) is matched in its capitals alone. The Spanish and the German list
// are their glossaries' (docs/i18n/glossary-es.md and glossary-de.md, section
// 9), and banned-words.test.ts holds each to its own. The other languages
// have a seed: the word for "unlock" with its family, the word for "journey",
// and any claim that the app uses AI. Each language's glossary and its human
// reviewer add to it.

import type { CatalogId } from './copy'
import type { TranslationLocale } from './locale'

interface BannedWord {
  readonly entry: string
  /** Matched with its capitals as they stand: `Sie` is not `sie`. */
  readonly asWritten?: true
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

/** The polite "you": the capital is all that tells it from "she" and "they". */
const polite = (entry: string): BannedWord => ({ entry, asWritten: true })

const TAKES_DE: readonly CatalogId[] = [
  'i18n:shell.de',
  'i18n:sing-room.de',
  'i18n:sing-take.de',
]

const DE: readonly (string | BannedWord)[] = [
  // Say what opens. A blocked singer is `entblockt`, another word.
  'freischalt*',
  'freigeschalt*',
  'entsperr*',
  'Reise*',
  'KI',
  'künstliche* Intelligenz*',
  'maschinelle* Lernen*',
  'Machine Learning',
  'neuronal*',
  // A setting of some TVs, which the line that turns it off quotes.
  { entry: 'AI', unless: 'AI Sound' },

  // The family of the mood word the English copy never uses.
  'ruhig*',
  'Ruhe',
  'beruhig*',
  'gelassen*',
  'seelenruhig*',
  'Gemütsruhe',
  'besinnlich*',
  'friedlich*',

  // The app says `du` to one singer.
  polite('Sie'),
  polite('Ihnen'),
  polite('Ihr'),
  polite('Ihre'),
  polite('Ihrem'),
  polite('Ihren'),
  polite('Ihrer'),
  polite('Ihres'),
  'euch',
  'euer',
  'eure*',

  // A gender for the singer, or for another.
  'Sänger*',
  'Nutzer*',
  'Benutzer',
  'Benutzers',
  'Benutzern',
  'Benutzerin',
  'Benutzerinnen',
  'Anfänger*',
  'Einsteiger*',
  'Teilnehmer*',
  'Mitspieler*',
  'Gegner*',
  'Gewinner*',
  'Musiker*',
  'Zuhörer*',
  'Abonnent*',
  'Unterstützer*',
  'Künstler',
  'Künstlerin*',
  'Meister',
  'Meisterin*',
  'Komponist*',
  'Experte',
  'Expertin*',
  'Spieler',
  'Spielerin*',
  'Schüler*',
  'Follower',
  'Freund',
  'Freunde',
  'Freunden',
  'Freundin*',

  // Filler. Say what the thing does.
  'nahtlos*',
  'mühelos*',
  'kinderleicht*',
  'spielend leicht',
  'leistungsstark*',
  'ultimativ*',
  'revolutionär*',
  'bahnbrechend*',
  'wegweisend*',
  'innovativ*',
  'hochmodern*',
  'unglaublich*',
  'atemberaubend*',
  'spektakulär*',
  'sensationell*',
  'beeindruckend*',
  'fantastisch*',
  'magisch*',
  'episch*',
  'genial*',
  'grandios*',
  'immersiv*',
  'intuitiv*',
  'benutzerfreundlich*',
  'einzigartig*',
  'Klangerlebnis*',
  'aufs nächste Level',
  'auf ein neues Level',
  'leider',
  'ups',

  // A word the glossary weighed and left for a better one.
  'Lied',
  'Lieder',
  'Liedern',
  'Liedtext*',
  'Tonalität*',
  'Highscore*',
  'Score',
  'Punktestand',
  'Rekord*',
  'Cents',
  'Smartphone*',
  'Mobiltelefon*',
  'Telefon',
  'Mikro',
  'Mikros',
  'Lyrics',
  'Vocals',
  'Rangliste*',
  'Ranking*',
  'Badge*',
  'Herausforderung*',
  'perfekte* Quinte*',
  'perfekte* Quarte*',
  'perfekte* Oktave*',
  'aufwärm*',
  'aufgewärmt*',
  'Haltenote*',
  'Halteton*',
  'Lange Note',
  'Lippenrolle*',
  'Heimatton',
  'Zuhauseton',
  'Beat',
  'Beats',
  'zweite* Stimme*',
  'im Einklang',
  'Stimmprofil*',
  'Stimmfingerabdruck*',
  'Zwillingsstimme*',
  'Gründer*',
  'der Founder',
  'die Founder',
  'den Founder',
  'dem Founder',
  'des Founder*',
  'Gehörtraining*',
  'Hörtraining*',
  'Take',
  'Takes',
  // A take is a line and its numbers, with no sound to play back.
  { entry: 'Aufnahme', only: TAKES_DE },
  { entry: 'Aufnahmen', only: TAKES_DE },
  'Praxis',
  'einlogg*',
  'eingeloggt*',
  'auslogg*',
  'ausgeloggt*',
  'Kennwort*',
  'Anzeigename*',
  'Nutzername*',
  'Email',
  'Emails',
  'Wifi',
  'Wi-Fi',
  'Download*',
  'klicken',
  'klicke',
  'anklicken',
  'antippen',
  'nochmal',
  'nochmals',
  'Datenschutzerklärung*',
]

/** Every entry, by language. */
export const BANNED_WORDS: Readonly<
  Record<TranslationLocale, readonly (string | BannedWord)[]>
> = {
  es: ES,
  de: DE,
  fr: ['débloqu*', 'parcours*', 'IA', 'intelligence artificielle*'],
  it: ['sblocc*', 'percors*', 'IA', 'intelligenza artificiale*'],
  hr: ['otključa*', 'putovanj*', 'UI', 'umjetn* inteligencij*'],
}

/** An entry as a pattern: whole words, in any case but an acronym's. */
function pattern(entry: string, asWritten?: true): RegExp {
  const written = entry.replaceAll('*', '\\p{L}*')
  const flags = asWritten || entry === entry.toUpperCase() ? 'u' : 'iu'
  return new RegExp(`(?<![\\p{L}\\p{N}])${written}(?![\\p{L}\\p{N}])`, flags)
}

interface BannedPattern extends Omit<
  BannedWord,
  'entry' | 'asWritten' | 'unless'
> {
  readonly banned: RegExp
  readonly unless?: RegExp
}

const patterns = new Map<TranslationLocale, readonly BannedPattern[]>()

function patternsOf(language: TranslationLocale): readonly BannedPattern[] {
  let built = patterns.get(language)
  if (built === undefined) {
    built = BANNED_WORDS[language].map((each) => {
      const { entry, asWritten, unless, ...where }: BannedWord =
        typeof each === 'string' ? { entry: each } : each
      return {
        ...where,
        banned: pattern(entry, asWritten),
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
  // A placeholder's name is code: `{score}` says no word. A no-break space
  // keeps a phrase on one line, and is a space here.
  const spaced = text.replace(/\{\w+\}/gu, '{}').replace(/\s+/gu, ' ')
  for (const each of patternsOf(language)) {
    if (!bannedIn(each, catalog)) continue
    const read =
      each.unless === undefined ? spaced : spaced.replace(each.unless, '')
    const match = each.banned.exec(read)
    if (match !== null) found.push(match[0])
  }
  return found
}
