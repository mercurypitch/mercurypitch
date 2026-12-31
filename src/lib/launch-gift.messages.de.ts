// ============================================================
// The launch gift, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The gift is named as in the header's tip: a song split into voice and band.
// `Guthaben` has no plural, so credits are counted by the songs they pay for,
// and a long song costs more than one: `bis zu`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LaunchGiftMessages } from './launch-gift.messages'

export const MESSAGES = registerCatalog('i18n:launch-gift.de', {
  title: plural({
    one: '{n}\u00a0Song kostenlos in Gesang und Musik\u00a0trennen',
    other: 'Bis zu {n}\u00a0Songs kostenlos in Gesang und Musik\u00a0trennen',
  }),
  body: 'Sing deine Lieblingssongs in Karaoke Night und schau, wie viele Punkte du\u00a0bekommst.',
  arrives:
    'Das Geschenk bekommst du, sobald deine E-\u2060Mail-Adresse bestätigt\u00a0ist.',
  offer: plural({
    one: 'Nutze alle {goal} bis zum {day}, dann reicht dein nächstes Guthabenpaket für {n}\u00a0Song\u00a0mehr.',
    other:
      'Nutze alle {goal} bis zum {day}, dann reicht dein nächstes Guthabenpaket für bis zu {n}\u00a0Songs\u00a0mehr.',
  }),
} satisfies Translation<LaunchGiftMessages>)
