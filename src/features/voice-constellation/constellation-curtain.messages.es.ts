// ============================================================
// The constellation's curtain, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConstellationCurtainMessages } from './constellation-curtain.messages'

export const MESSAGES = registerCatalog('i18n:constellation-curtain.es', {
  opening: 'Abriendo tu constelación de voces',
  restoring: 'Recuperando tu historial guardado de Voice Mirror…',
  cancel: 'Cancelar la carga de la constelación de voces',
  failed: 'No se ha podido abrir la constelación',
  tryAgain: 'Cierra esta vista y vuelve a intentarlo.',
  close: 'Cerrar la constelación de voces',
} satisfies Translation<ConstellationCurtainMessages>)
