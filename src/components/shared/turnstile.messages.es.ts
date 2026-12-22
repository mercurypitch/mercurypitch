// ============================================================
// The security check, in Spanish (es-ES): when it cannot run
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { TurnstileMessages } from './turnstile.messages'

export const MESSAGES = registerCatalog('i18n:turnstile.es', {
  unsupported:
    'Este navegador no puede hacer la comprobación de seguridad. Prueba con otro navegador.',
  failed:
    'La comprobación de seguridad no se ha completado. Cierra esto y vuelve a intentarlo.',
  unavailable:
    'No se ha podido cargar el cuadro de verificación. Puede deberse a un bloqueador de anuncios o a una red restringida. Mientras siga bloqueado, es posible que no puedas iniciar sesión.',
} satisfies Translation<TurnstileMessages>)
