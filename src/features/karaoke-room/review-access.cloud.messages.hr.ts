// ============================================================
// Google Play's review access, in Croatian (hr-HR): a code that gives a few
// songs
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ReviewAccessMessages } from './review-access.cloud.messages'

export const MESSAGES = registerCatalog('i18n:review-access-cloud.hr', {
  // ── In Settings, Karaoke ──
  group: 'Pregled aplikacije',
  row: 'Pristup za pregled aplikacije',
  rowNote: 'Samo za tim koji pregledava aplikaciju za Google\u00a0Play',
  code: 'Pristupni kod',
  redeem: 'Iskoristi kod',
  checking: 'Provjera…',

  // ── What the server answered ──
  // What the code gave, which is not all the singer has.
  granted: plural({
    one: 'Dobivaš {n}\u00a0pjesmu.',
    few: 'Dobivaš {n}\u00a0pjesme.',
    other: 'Dobivaš {n}\u00a0pjesama.',
  }),
  already: 'Ovaj račun je već dobio pjesme za pregled\u00a0aplikacije.',
  wrongCode: 'Taj kod nije točan.',
  tooManyTries: 'Previše pokušaja. Pokušaj ponovo za sat\u00a0vremena.',
  usedUp: 'Svi računi predviđeni za ovaj kod već su dobili\u00a0pjesme.',
  notAvailable: 'Pristup za pregled aplikacije još nije\u00a0dostupan.',
  notChecked: 'Kod nije provjeren. Pokušaj\u00a0ponovo.',
  noAnswer: 'Mercury Pitch ne odgovara. Pokušaj\u00a0ponovo.',
} satisfies Translation<ReviewAccessMessages>)
