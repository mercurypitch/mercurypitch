// Merc's lines in Home note in Croatian (hr-HR).
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Chords that come to rest go home: `vraća se kući`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HomeNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:home-note-merc.hr', {
  // ── As the room opens (said aloud) ──
  introFeels:
    'Bend odsvira nekoliko akorda i stane. Otpjevaj ton koji zvuči kao dom.',
  introKaraoke:
    'Kao u pjesmi nakon uvoda: poslušaj akorde, nađi domaći ton i otpjevaj ga.',
  introMatch:
    'Nakon benda otpjevat ću domaći ton. Ponovi ga, u bilo kojoj oktavi.',

  // ── After home was found (shown only) ──
  landedHome: 'To je dom. Poslušaj kako se bend vraća kući.',
  landedThere: 'To je dom. Sljedeći tonalitet.',
  quickStraight: 'Ravno kući, iz prve.',
  quickEar: 'Tvoj sluh je znao gdje je dom.',

  // ── After a key missed (shown only) ──
  missedHere: 'Dom je bio {note}. Poslušaj kako se akord oslanja na njega.',
  missedClose: 'Ne baš. Ovo je {note}: ovamo su vodili akordi.',
  silentSing: 'Nisam te čuo. Kad bend stane, pjevaj. Dom je bio {note}.',

  // ── At the result (said aloud) ──
  allHome:
    'Dom je pronađen u svakom tonalitetu. Kad ti ide lako, probaj sljedeću razinu.',
  allHomeLast: 'Dom je pronađen u svakom tonalitetu.',
  mostHome:
    'Dobar krug. Sljedeći put pjevuši uz akorde: dom je ton na koji se oslanjaju.',
  someHome: 'Što više tonaliteta čuješ, to je lakše naći domaći ton.',
  noneLearning:
    'Za domaći ton treba nekoliko krugova. Na razini Osnovno prvo ga ja otpjevam, onda ti.',
  bestNew: 'Novi rekord na ovoj razini.',
  silentRun: 'U ovom krugu nisam čuo glas. Dodirni mikrofon kad god želiš.',
} satisfies Translation<HomeNoteMercMessages>)
