// ============================================================
// The app's own notices, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// What happened stands first and what to do second, each in a sentence of
// its own.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { AppNoticesMessages } from './app-notices.messages'

export const MESSAGES = registerCatalog('i18n:app-notices.hr', {
  // ── The sound and the mic ──
  audioBlocked:
    'Zvuk je blokiran. Dodirni zaslon bilo gdje i\u00a0zvuk će se\u00a0uključiti.',
  audioInterrupted:
    'Zvuk je prekinut. Dodirni zaslon bilo gdje za\u00a0nastavak.',
  soundStuck:
    'Zvuk se ne vraća. Zatvori aplikaciju Mercury Pitch i\u00a0otvori je\u00a0ponovo.',
  micLost:
    'Mikrofon više nije povezan. Možda je iskopčan ili ga koristi druga\u00a0aplikacija.',

  // ── What could not be saved ──
  runNotSaved:
    'Rezultat ovog kruga nije spremljen na tvoj račun. Provjeri vezu i\u00a0probaj još jedan\u00a0krug.',
  bestNotSaved:
    'Novi rekord nije spremljen na ovaj uređaj. Možda više nema\u00a0prostora.',
  melodiesFull:
    'Nema više prostora: zadnje izmjene melodija nisu spremljene. Oslobodi prostor da ih ne\u00a0izgubiš.',
  melodiesNotSaved: 'Izmjene melodija nisu spremljene na ovaj\u00a0uređaj.',
  songNotSaved:
    'Nema više prostora za ovu skladbu. Sad je možeš svirati, ali neće je biti kad sljedeći put otvoriš\u00a0aplikaciju.',
  takeSaving: 'Pričekaj trenutak: snimka se još sprema na ovaj\u00a0uređaj.',

  // ── A song is in ──
  songLoaded: plural({
    one: 'Učitano: „{name}” ({n}\u00a0nota)',
    few: 'Učitano: „{name}” ({n}\u00a0note)',
    other: 'Učitano: „{name}” ({n}\u00a0nota)',
  }),
} satisfies Translation<AppNoticesMessages>)
