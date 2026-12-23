// ============================================================
// The voiceprint ask, in Spanish (es-ES): voiceprints made before a sign-in
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceprintAskMessages } from './voiceprint-ask.messages'

export const MESSAGES = registerCatalog('i18n:voiceprint-ask.es', {
  title: select({
    one: '¿Guardar esta huella vocal en tu cuenta?',
    more: '¿Guardar estas huellas vocales en tu cuenta?',
  }),
  bodyOne: select({
    phone:
      'Una huella vocal hecha en este teléfono antes de iniciar sesión aún no forma parte de esta cuenta.',
    iPad: 'Una huella vocal hecha en este iPad antes de iniciar sesión aún no forma parte de esta cuenta.',
    tablet:
      'Una huella vocal hecha en esta tableta antes de iniciar sesión aún no forma parte de esta cuenta.',
  }),
  bodyPhone: plural({
    one: '{n} huella vocal hecha en este teléfono antes de iniciar sesión aún no forma parte de esta cuenta.',
    many: '{n} de huellas vocales hechas en este teléfono antes de iniciar sesión aún no forman parte de esta cuenta.',
    other:
      '{n} huellas vocales hechas en este teléfono antes de iniciar sesión aún no forman parte de esta cuenta.',
  }),
  bodyIpad: plural({
    one: '{n} huella vocal hecha en este iPad antes de iniciar sesión aún no forma parte de esta cuenta.',
    many: '{n} de huellas vocales hechas en este iPad antes de iniciar sesión aún no forman parte de esta cuenta.',
    other:
      '{n} huellas vocales hechas en este iPad antes de iniciar sesión aún no forman parte de esta cuenta.',
  }),
  bodyTablet: plural({
    one: '{n} huella vocal hecha en esta tableta antes de iniciar sesión aún no forma parte de esta cuenta.',
    many: '{n} de huellas vocales hechas en esta tableta antes de iniciar sesión aún no forman parte de esta cuenta.',
    other:
      '{n} huellas vocales hechas en esta tableta antes de iniciar sesión aún no forman parte de esta cuenta.',
  }),
  keep: 'Guardar en esta cuenta',
  keptOne: 'Huella vocal guardada en tu cuenta.',
  kept: plural({
    one: '{n} huella vocal guardada en tu cuenta.',
    many: '{n} de huellas vocales guardadas en tu cuenta.',
    other: '{n} huellas vocales guardadas en tu cuenta.',
  }),
} satisfies Translation<VoiceprintAskMessages>)
