// ============================================================
// Store shots: the language a run is taken in
// ============================================================
//
// One run, one language: MERCURYPITCH_SHOTS_LANGUAGE names it ("es"), and
// with nothing set a run is in English. The device is set to that language
// and the app follows it, as it follows a singer's phone. The walks look for
// the app's own messages in it (store.shots.ts), so no line of the app is
// written here a second time.
//
// Only a language the store build offers can be taken: the store column of
// LOCALES in store-contents.mjs, which shots/vite.config.ts builds. A store
// page shows no screen that a singer cannot open.

import type { PlannedLocale } from '../../../src/lib/i18n/locale'
// @ts-expect-error -- a plain .mjs helper with no types, shared with the
// app's config and with scripts/assert-bundle.mjs.
import { completeLocales } from '../store-contents.mjs'

export const SHOTS_LANGUAGE_ENV = 'MERCURYPITCH_SHOTS_LANGUAGE'

interface LanguageRow {
  /** What the device is set to, as a BCP 47 tag. */
  readonly device: string
  /**
   * What no frame may say in this language: an error, a missing connection,
   * and the copy the owner has ruled out. English's hold in every run, so
   * that English left on another language's screen is caught by them too.
   */
  readonly notInFrame: readonly RegExp[]
}

const ENGLISH: readonly RegExp[] = [
  /Nothing uploaded/iu,
  /practis/iu,
  /\bAI\b/u,
  // The Cloud offer's own promise, "Plays offline." and Italian's "anche
  // offline", is no error.
  /could not|couldn't|went wrong|failed|(?<!Plays |anche )offline|unreachable/iu,
]

/** A language that joins the store column needs its row here. */
export const SHOT_LANGUAGES: Readonly<
  Partial<Record<PlannedLocale, LanguageRow>>
> = {
  en: { device: 'en-US', notInFrame: ENGLISH },
  es: {
    device: 'es-ES',
    notInFrame: [
      ...ENGLISH,
      /no se sube/iu,
      /\bIA\b/u,
      /no se (?:ha|han) podido|no se (?:pudo|pudieron|puede|pueden)|error|fallado|sin conexión|no responde/iu,
    ],
  },
  // The Cloud offer's own promise, "même hors ligne", is no error.
  fr: {
    device: 'fr-FR',
    notInFrame: [
      ...ENGLISH,
      /\bn[’'](?:est|a) (?:pas |jamais )?(?:été )?envoyé/iu,
      /\bIA\b/u,
      /\bn[’'](?:ai|as|a|avons|ont) pas (?:pu\b|abouti|répondu)|\berreur\b|a échoué|illisible|injoignable|ne répond(?:ent)? pas|sans (?:connexion|réseau)|(?<!même )hors ligne|interrompu/iu,
    ],
  },
  // "offline" is Italian too, so English's rule has it.
  it: {
    device: 'it-IT',
    notInFrame: [
      ...ENGLISH,
      /\bnon (?:viene|è|vengono|sono) (?:mai )?(?:stat[aieo] )?inviat[aieo]/iu,
      /\bIA\b/u,
      /\bnon (?:è stat[ao] possibile|si (?:è|sono) (?:apert|caricat|acces)|è riuscit|riesc|risponde)|\berrore\b|non riuscit[ao]|illeggibile|non raggiungibile|(?:senza|nessuna) (?:connessione|rete)|interrott[ao]/iu,
    ],
  },
  // The Cloud offer's own promise, "i bez interneta", is no error. `Nađi
  // grešku` is the name of a drill, so only the nominative is refused.
  hr: {
    device: 'hr-HR',
    notInFrame: [
      ...ENGLISH,
      /\bne šalje/iu,
      /\bUI\b/u,
      /\b(?:se ni(?:je|su)|ni(?:je|su) se)\b|\bni(?:je|su) (?:bilo )?(?:moguće|uspjel|spremljen|izbrisan)|pogrešk|ne odgovara|nedostup|se ne mo(?:že|gu) pročitati|\bnema (?:interneta|mreže|veze)\b|(?<!\p{L})prekinut/iu,
    ],
  },
}

export interface ShotLanguage extends LanguageRow {
  readonly code: PlannedLocale
}

/** The language `asked` for, or why there can be no run in it. */
export function shotLanguage(
  asked = process.env[SHOTS_LANGUAGE_ENV] ?? '',
  offered: readonly string[] = completeLocales() as string[],
): ShotLanguage {
  const code = (asked === '' ? 'en' : asked) as PlannedLocale
  if (!offered.includes(code)) {
    throw new Error(
      `${SHOTS_LANGUAGE_ENV} is "${code}", and the store build offers ${offered.join(', ')} (LOCALES in apps/mercurypitch/store-contents.mjs). Take the shots on the branch that adds it.`,
    )
  }
  const row = SHOT_LANGUAGES[code]
  if (row === undefined) {
    throw new Error(
      `The store build offers "${code}", and SHOT_LANGUAGES in shots/language.ts has no row for it.`,
    )
  }
  return { code, ...row }
}
