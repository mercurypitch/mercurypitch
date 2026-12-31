// ============================================================
// Blocked singers, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// singer is `osoba`, feminine whoever it is, and a name stands behind a
// colon, where it takes no ending and shows no gender.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BlockedListMessages } from './blocked-list.messages'

export const MESSAGES = registerCatalog('i18n:blocked-list.hr', {
  about:
    'Blokirana osoba ne vidi tvoje ime ni objave, a ti ne vidiš njezine. Deblokiraj je i sve se opet\u00a0vidi.',
  empty:
    'Nema blokiranih osoba. Kad nekoga blokiraš na tablici, ime se pojavi\u00a0ovdje.',
  loading: 'Učitavanje blokiranih osoba',
  listTitle: 'Blokirane osobe',

  // ── Under each singer: when they were blocked ──
  // The title over the list says what: each line says since when.
  blockedToday: 'Danas',
  blockedYesterday: 'Jučer',
  blockedDaysAgo: plural({
    one: 'Prije {n}\u00a0dana',
    few: 'Prije {n}\u00a0dana',
    other: 'Prije {n}\u00a0dana',
  }),
  blockedAMonthAgo: 'Prije mjesec\u00a0dana',
  blockedMonthsAgo: plural({
    one: 'Prije {n}\u00a0mjeseca',
    few: 'Prije {n}\u00a0mjeseca',
    other: 'Prije {n}\u00a0mjeseci',
  }),
  blocked: 'Blokirana osoba',

  // ── Each singer's button ──
  unblock: 'Deblokiraj',
  unblockName: 'Deblokiraj: {name}',
  unblocking: 'Deblokiranje…',

  // ── An unblock that failed ──
  unblockSignIn: 'Prijavi se ponovo pa deblokiraj ovu osobu: {name}.',
  unblockBusy:
    'U zadnjih sat vremena na tvom računu bilo je mnogo blokiranja i deblokiranja. Pokušaj ponovo\u00a0kasnije.',
  unblockServer:
    'Deblokiranje nije uspjelo: {name}. Mercury Pitch trenutačno ne odgovara. Pokušaj ponovo za koji\u00a0trenutak.',
  unblockFailed:
    'Deblokiranje nije uspjelo: {name}. Provjeri vezu i pokušaj\u00a0ponovo.',

  // ── In place of the list: a title, then a line or two ──
  signedOutTitle: 'Prijavi se i vidi blokirane\u00a0osobe',
  signedOut: 'Popis blokiranih osoba čuva se na tvom\u00a0računu.',
  refusedTitle: 'Prijavi se ponovo',
  refused:
    'Prijava na ovom uređaju više ne vrijedi. Prijavi se ponovo i vidi blokirane\u00a0osobe.',
  accountTitle: 'Za blokiranje treba račun',
  account:
    'Uz račun možeš blokirati nekoga i vidjeti popis blokiranih osoba. Prijavi se ili izradi\u00a0račun.',
  suspendedTitle: 'Ovaj račun je obustavljen',
  suspended:
    'Dok je račun obustavljen, popis blokiranih osoba ne možeš vidjeti ni mijenjati. Ako misliš da je to pogreška, piši nam putem obrasca za\u00a0kontakt.',
  failedTitle: 'Popis blokiranih osoba nije se učitao.',
  server:
    'Mercury Pitch trenutačno ne odgovara. Pokušaj ponovo za koji\u00a0trenutak.',
  failed: 'Provjeri vezu i pokušaj ponovo.',
  tryAgain: 'Pokušaj ponovo',
  signIn: 'Prijavi se',
  contactUs: 'Piši nam',
} satisfies Translation<BlockedListMessages>)
