// ============================================================
// The launch gift, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The gift is named as in the header's tip: a song split into voice and band.
// `Las {goal}` are the songs of the title.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LaunchGiftMessages } from './launch-gift.messages'

export const MESSAGES = registerCatalog('i18n:launch-gift.es', {
  title: plural({
    one: 'Separa gratis la voz y la música de {n}\u00a0canción',
    many: 'Separa gratis la voz y la música de hasta {n} de\u00a0canciones',
    other: 'Separa gratis la voz y la música de hasta {n}\u00a0canciones',
  }),
  body: 'Canta tus canciones favoritas en Karaoke Night y mira qué puntuación\u00a0consigues.',
  arrives: 'El regalo es tuyo en cuanto confirmes tu\u00a0correo.',
  offer: plural({
    one: 'Usa las {goal} hasta el {day} y tu próximo paquete de créditos traerá {n}\u00a0crédito\u00a0extra.',
    many: 'Usa las {goal} hasta el {day} y tu próximo paquete de créditos traerá {n} de créditos\u00a0extra.',
    other:
      'Usa las {goal} hasta el {day} y tu próximo paquete de créditos traerá {n}\u00a0créditos\u00a0extra.',
  }),
} satisfies Translation<LaunchGiftMessages>)
