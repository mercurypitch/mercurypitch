// ============================================================
// The strip over Home, in Spanish (es-ES): a way back into the account
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `Hola de nuevo` greets everybody: `Bienvenido` has a gender.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ReturningSignInMessages } from './returning-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:returning-sign-in.es', {
  title: 'Hola de nuevo',
  line: 'Tu progreso y tus créditos están en tu cuenta.',
  passkey: 'Usar tu llave de acceso',
  busy: 'Un momento…',
  other: 'Otra forma',
} satisfies Translation<ReturningSignInMessages>)
