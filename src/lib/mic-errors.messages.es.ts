// ============================================================
// Why the microphone did not start, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `«Usarlo aquí»` is a button of src/components/mic-handoff.messages.ts: when
// its words come to Spanish, `useHere` has to say the same.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MicErrorsMessages } from './mic-errors.messages'

export const MESSAGES = registerCatalog('i18n:mic-errors.es', {
  denied:
    'Se ha denegado el acceso al micrófono. Permítelo en tu navegador para continuar.',
  busy: 'Otra app u otra pestaña del navegador está usando el micrófono.',
  otherTab:
    'Otra pestaña de Mercury Pitch está usando tu micrófono. Elige «Usarlo aquí» para traerlo a esta.',
  none: 'No se ha encontrado ningún micrófono.',
  unsupported: 'Este navegador no puede usar un micrófono.',
  switched: 'El micrófono ha cambiado antes de abrirse.',
  unknown: 'El micrófono no está disponible.',
} satisfies Translation<MicErrorsMessages>)
