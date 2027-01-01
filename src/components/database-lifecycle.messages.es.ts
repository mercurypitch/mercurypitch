// ============================================================
// Two tabs of the website and one library, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A tab, a version and a library are all feminine, so `esta`, `esa` and `otra`
// always have `pestaña` behind them. What the older version holds is said by
// what it stops, `la actualización de tu biblioteca`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DatabaseLifecycleMessages } from './database-lifecycle.messages'

export const MESSAGES = registerCatalog('i18n:database-lifecycle.es', {
  outOfDate: 'Esta pestaña está desactualizada.',
  outOfDateText:
    'Otra pestaña ha actualizado Mercury Pitch mientras estabas aquí. Vuelve a cargar la página para seguir. No se ha perdido\u00a0nada.',
  reload: 'Cargar de nuevo',
  waiting: 'Esperando a otra pestaña.',
  waitingText:
    'Esa pestaña tiene abierta una versión anterior de Mercury Pitch, que bloquea la actualización de tu biblioteca. Cierra las demás pestañas y la actualización seguirá. No se ha perdido\u00a0nada.',
} satisfies Translation<DatabaseLifecycleMessages>)
