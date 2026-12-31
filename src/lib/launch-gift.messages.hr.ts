// ============================================================
// The launch gift, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The gift is named as in the header's tip: a song split into voice and band.
// The number of songs stands in brackets, where it needs no form: `sve 3`, but
// `svih 5`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LaunchGiftMessages } from './launch-gift.messages'

export const MESSAGES = registerCatalog('i18n:launch-gift.hr', {
  title: plural({
    one: 'Besplatno razdvoji {n}\u00a0pjesmu na vokal i\u00a0matricu',
    few: 'Besplatno razdvoji do {n}\u00a0pjesme na vokal i\u00a0matricu',
    other: 'Besplatno razdvoji do {n}\u00a0pjesama na vokal i\u00a0matricu',
  }),
  body: 'Otpjevaj omiljene pjesme na stranici Karaoke Night i\u00a0pogledaj svoj\u00a0rezultat.',
  arrives: 'Poklon dobivaš kad potvrdiš adresu\u00a0e-\u2060pošte.',
  offer: plural({
    one: 'Iskoristi ih sve ({goal}) do\u00a0{day} i\u00a0uz sljedeći paket kredita dobivaš još\u00a0{n}\u00a0kredit.',
    few: 'Iskoristi ih sve ({goal}) do\u00a0{day} i\u00a0uz sljedeći paket kredita dobivaš još\u00a0{n}\u00a0kredita.',
    other:
      'Iskoristi ih sve ({goal}) do\u00a0{day} i\u00a0uz sljedeći paket kredita dobivaš još\u00a0{n}\u00a0kredita.',
  }),
} satisfies Translation<LaunchGiftMessages>)
