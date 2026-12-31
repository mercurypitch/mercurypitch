// ============================================================
// The account in the website's header, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The pill has a drawn gift before its word, and the app says `regalo` too.
// Its tip says what the gift does: a song split into voice and band.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { HeaderAccountMessages } from './header-account.messages'

export const MESSAGES = registerCatalog('i18n:header-account.es', {
  checking: 'Comprobando si has iniciado sesión',
  promo: 'Regalo',
  claim: plural({
    one: 'Separar gratis la voz y la música de {n} canción',
    many: 'Separar gratis la voz y la música de hasta {n} de canciones',
    other: 'Separar gratis la voz y la música de hasta {n} canciones',
  }),
  account: 'Cuenta',
  settings: 'Ajustes de la cuenta',
  signOut: 'Cerrar sesión',
  question: '¿Cerrar sesión?',
  questionText:
    'Tu práctica se queda en este dispositivo. Con la sesión cerrada puedes seguir practicando con el historial guardado aquí. Vuelve a iniciar sesión cuando quieras para ver el historial de tu cuenta y\u00a0sincronizarlo.',
  signedOut: 'Sesión cerrada',
} satisfies Translation<HeaderAccountMessages>)
