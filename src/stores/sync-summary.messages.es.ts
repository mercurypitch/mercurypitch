// ============================================================
// A sync session in one line, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// The chip has room for 40 characters, a device's name included ("la tableta
// Android"), so the line says `conexión` for the session and drops what the
// chip's own icon says.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncSummaryMessages } from './sync-summary.messages'

export const MESSAGES = registerCatalog('i18n:sync-summary.es', {
  moving: select({
    packing: 'Empaquetando «{title}»: {pct}\u00a0%',
    sending: 'Enviando «{title}»: {pct}\u00a0%',
    receiving: 'Recibiendo «{title}»: {pct}\u00a0%',
  }),
  preparing: 'Preparando «{title}»',
  ready: 'Conexión lista con {device}',
  readyUnnamed: 'Conexión lista con otro dispositivo',
  waiting: 'Esperando al otro dispositivo',
  queued: plural({
    one: '{line} · {n} más en espera',
    many: '{line} · {n} más en espera',
    other: '{line} · {n} más en espera',
  }),
} satisfies Translation<SyncSummaryMessages>)
