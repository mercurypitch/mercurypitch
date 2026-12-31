// ============================================================
// The launch gift: that it came, waits or is gone, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LaunchGiftNewsMessages } from './launch-gift-news.messages'

export const MESSAGES = registerCatalog('i18n:launch-gift-news.es', {
  added: plural({
    one: '{n}\u00a0crédito añadido.',
    many: '{n} de créditos añadidos.',
    other: '{n}\u00a0créditos añadidos.',
  }),
  tryOne: 'Prueba uno en Karaoke\u00a0Night.',
  emailConfirmed: 'Correo confirmado.',
  runOut: 'El regalo de lanzamiento se ha agotado. Tu cuenta está\u00a0lista.',
  confirm: plural({
    one: 'Confirma tu correo y separa gratis la voz y la música de {n}\u00a0canción.',
    many: 'Confirma tu correo y separa gratis la voz y la música de hasta {n} de\u00a0canciones.',
    other:
      'Confirma tu correo y separa gratis la voz y la música de hasta {n}\u00a0canciones.',
  }),
  notClaimed: 'No se han podido añadir los\u00a0créditos.',
} satisfies Translation<LaunchGiftNewsMessages>)
