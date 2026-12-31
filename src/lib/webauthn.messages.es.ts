// ============================================================
// A passkey that did not work, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `llave de acceso` is Google's and Apple's Spanish. The address is the
// website's, so it is `esta dirección web`: over a form with an email in it,
// `esta dirección` is the email's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { WebauthnMessages } from './webauthn.messages'

export const MESSAGES = registerCatalog('i18n:webauthn.es', {
  cancelled: 'Se ha cancelado.',
  already: 'Este dispositivo ya tiene una llave de acceso para tu cuenta.',
  address:
    'Las llaves de acceso no están disponibles en esta dirección\u00a0web.',
  none: select({
    created: 'No se ha creado ninguna llave de acceso',
    offered: 'El navegador no ha ofrecido ninguna llave de acceso',
  }),
  failed: 'No ha funcionado.',
} satisfies Translation<WebauthnMessages>)
