// ============================================================
// The launch gift: that it came, waits or is gone, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Credits stand beside the songs they pay for: alone, `kredit` is a bank's.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LaunchGiftNewsMessages } from './launch-gift-news.messages'

export const MESSAGES = registerCatalog('i18n:launch-gift-news.hr', {
  added: plural({
    one: 'Dodan je {n}\u00a0kredit za\u00a0pjesme.',
    few: 'Dodana su {n}\u00a0kredita za\u00a0pjesme.',
    other: 'Dodano je {n}\u00a0kredita za\u00a0pjesme.',
  }),
  tryOne: 'Isprobaj jedan na stranici Karaoke\u00a0Night.',
  emailConfirmed: 'Adresa e-\u2060pošte je\u00a0potvrđena.',
  runOut: 'Poklona dobrodošlice više nema. Tvoj je račun\u00a0spreman.',
  confirm: plural({
    one: 'Potvrdi adresu e-\u2060pošte i\u00a0besplatno razdvoji {n}\u00a0pjesmu na vokal i\u00a0matricu.',
    few: 'Potvrdi adresu e-\u2060pošte i\u00a0besplatno razdvoji do {n}\u00a0pjesme na vokal i\u00a0matricu.',
    other:
      'Potvrdi adresu e-\u2060pošte i\u00a0besplatno razdvoji do {n}\u00a0pjesama na vokal i\u00a0matricu.',
  }),
  notClaimed: 'Kredite za pjesme nije bilo moguće\u00a0dodati.',
} satisfies Translation<LaunchGiftNewsMessages>)
