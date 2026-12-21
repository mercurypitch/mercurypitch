// ============================================================
// The Keep sheet, in Spanish (es-ES): an account to keep the progress
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KeepMessages } from './keep.messages'

export const MESSAGES = registerCatalog('i18n:keep.es', {
  notNow: 'Ahora no',
  titleVoiceprint: 'Guarda tu huella vocal',
  titleProgress: 'Guarda tu progreso',
  voiceprintLabel: 'Tu huella vocal',
  twin: 'Compartes rango con {twin}.',
  everywhere: 'Tu progreso en todos tus teléfonos y en la web',
  findRange: 'Encuentra primero tu rango. Unos 20 segundos.',
  fact: select({
    phone: 'Sin una cuenta, solo este teléfono puede abrirlo.',
    iPad: 'Sin una cuenta, solo este iPad puede abrirlo.',
    tablet: 'Sin una cuenta, solo esta tableta puede abrirlo.',
  }),
  email: 'Usar el correo',
} satisfies Translation<KeepMessages>)
