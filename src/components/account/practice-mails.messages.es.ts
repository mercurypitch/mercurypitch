// ============================================================
// Practice mails, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// An email is `un correo`, and one stops getting it: `dejar de recibirlos`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PracticeMailsMessages } from './practice-mails.messages'

export const MESSAGES = registerCatalog('i18n:practice-mails.es', {
  title: 'Correos de práctica',
  about:
    'Dos en tu primera semana y después uno por semana como máximo: lo que has practicado o el reto de la semana. Cada correo lleva un enlace para dejar de recibirlos.',
  turnedOn: 'Correos de práctica activados',
  turnedOff: 'Correos de práctica desactivados',
  question: '¿Un correo los lunes con lo que has practicado?',
  yes: 'Sí, gracias',
  no: 'No, gracias',
  close: 'Cerrar',
} satisfies Translation<PracticeMailsMessages>)
