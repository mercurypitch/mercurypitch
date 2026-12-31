// ============================================================
// The cookie banner and Cookie settings, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A legal
// text: it says what the English says. `Privola` is the word of the data
// protection law, and of every such bar in Croatia. "You accepted" would give the
// visitor a gender, so the cookies are what `su prihvaćeni` or `su odbijeni`. The
// day comes in the form for "on".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConsentBannerMessages } from './consent-banner.messages'

export const MESSAGES = registerCatalog('i18n:consent-banner.hr', {
  name: 'Privola za kolačiće',
  ask: 'Željeli bismo koristiti Googleove kolačiće da bismo mjerili učinak svojih oglasa i vidjeli kako se ova web-\u2060stranica koristi.',
  onDevice: 'Visina tona se u oba slučaja prepoznaje na tvom uređaju.',
  privacyNotice: 'Obavijest o\u00a0privatnosti',
  decline: 'Odbij',
  accept: 'Prihvati',

  // ── Cookie settings ──
  close: 'Zatvori postavke kolačića',
  unchosen: 'Za ovu web-\u2060stranicu još nema tvog odabira.',
  accepted: 'Kolačići su prihvaćeni {date}.',
  declined: 'Kolačići su odbijeni {date}.',
  acceptedUndated: 'Kolačići su prihvaćeni na ovoj web-\u2060stranici.',
  declinedUndated: 'Kolačići su odbijeni na ovoj web-\u2060stranici.',
  off: 'Googleovi kolačići su isključeni za ovu web-\u2060stranicu.',
} satisfies Translation<ConsentBannerMessages>)
