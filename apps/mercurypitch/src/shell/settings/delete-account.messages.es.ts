// ============================================================
// Deleting the account, in Spanish (es-ES): the loss named first
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `Iniciar sesión con Apple` is Apple's own Spanish for Sign in with Apple.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DeleteAccountMessages } from './delete-account.messages'

export const MESSAGES = registerCatalog('i18n:delete-account.es', {
  lead: 'La eliminación no se puede deshacer. Esto es lo que pasa.',
  goesTitle: 'Lo que se elimina',
  goesAccount: 'Tu cuenta y todas las formas de iniciar sesión en ella',
  goesGuest: select({
    phone: 'La cuenta guardada en línea para este teléfono',
    iPad: 'La cuenta guardada en línea para este iPad',
    tablet: 'La cuenta guardada en línea para esta tableta',
  }),
  goesHistory: 'El historial y las huellas vocales que guarda la cuenta',
  goesBoards: 'Tus puestos en las clasificaciones y los créditos sin gastar',
  appleLabel: 'Iniciar sesión con Apple deja de funcionar con Mercury Pitch',
  appleSub: 'Se le pide a Apple que olvide el vínculo.',
  staysTitle: select({
    phone: 'Lo que se queda en este teléfono',
    iPad: 'Lo que se queda en este iPad',
    tablet: 'Lo que se queda en esta tableta',
  }),
  staysLabel: 'Tomas y práctica guardadas aquí',
  staysSub: select({
    phone: 'Se quedan, con una identidad nueva para este teléfono.',
    iPad: 'Se quedan, con una identidad nueva para este iPad.',
    tablet: 'Se quedan, con una identidad nueva para esta tableta.',
  }),
  elsewhere:
    '¿No tienes la app a mano? El mismo botón está en los ajustes de mercurypitch.com, después de iniciar sesión.',
  button: 'Eliminar cuenta',
  deleting: 'Eliminando…',
  failed: 'No se ha podido eliminar la cuenta',
  questionTitle: '¿Eliminar tu cuenta?',
  questionText:
    'No se puede deshacer. Se borran tu cuenta y el historial que guarda.',
  questionConfirm: 'Eliminar',
  deleted: select({
    phone:
      'Tu cuenta se ha eliminado. La práctica de este teléfono se queda aquí.',
    iPad: 'Tu cuenta se ha eliminado. La práctica de este iPad se queda aquí.',
    tablet:
      'Tu cuenta se ha eliminado. La práctica de esta tableta se queda aquí.',
  }),
} satisfies Translation<DeleteAccountMessages>)
