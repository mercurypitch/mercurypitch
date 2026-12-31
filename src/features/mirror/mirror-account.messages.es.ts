// ============================================================
// An account to keep the voiceprints in, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MirrorAccountMessages } from './mirror-account.messages'

export const MESSAGES = registerCatalog('i18n:mirror-account.es', {
  title: 'Guarda tus huellas\u00a0vocales',
  body: 'Con una cuenta gratis se guardan todas las que hagas, también esta, y las tienes en cualquier dispositivo en el que inicies\u00a0sesión.',
  create: 'Crear mi cuenta gratis',
  opening: 'Abriendo…',
  noForm:
    'No se ha podido cargar el formulario de registro. Comprueba la conexión y recarga la página: tu huella vocal sigue guardada aquí.',
  gift: 'Regalo de lanzamiento',
  until: 'hasta el {date}',
  canceled: 'Se ha cancelado el inicio de sesión con Google.',
} satisfies Translation<MirrorAccountMessages>)
