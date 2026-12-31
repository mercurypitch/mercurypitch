// ============================================================
// The launch gift: that it came, waits or is gone, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// `Guthaben` has no plural, so credits are counted by the songs they pay for,
// and a long song costs more than one: `bis zu`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LaunchGiftNewsMessages } from './launch-gift-news.messages'

export const MESSAGES = registerCatalog('i18n:launch-gift-news.de', {
  added: plural({
    one: 'Guthaben für {n}\u00a0Song ist\u00a0da.',
    other: 'Guthaben für bis zu {n}\u00a0Songs ist\u00a0da.',
  }),
  tryOne: 'Probier es in Karaoke Night\u00a0aus.',
  emailConfirmed: 'E-\u2060Mail-Adresse bestätigt.',
  runOut:
    'Das Geschenk zum Start ist vergriffen. Dein Konto ist\u00a0eingerichtet.',
  confirm: plural({
    one: 'Bestätige deine E-\u2060Mail-Adresse, dann kannst du {n}\u00a0Song kostenlos in Gesang und Musik\u00a0trennen.',
    other:
      'Bestätige deine E-\u2060Mail-Adresse, dann kannst du bis zu {n}\u00a0Songs kostenlos in Gesang und Musik\u00a0trennen.',
  }),
  notClaimed: 'Das Guthaben konnte nicht gutgeschrieben\u00a0werden.',
} satisfies Translation<LaunchGiftNewsMessages>)
