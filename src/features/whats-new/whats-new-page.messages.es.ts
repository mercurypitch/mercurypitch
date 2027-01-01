// ============================================================
// The frame of the release page, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The title is `Novedades`, which a small line `Nuevo en la 0.9` over it would
// say twice, so that line gives the version alone.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WhatsNewPageMessages } from './whats-new-page.messages'

export const MESSAGES = registerCatalog('i18n:whats-new-page.es', {
  newIn: 'Versión {version}',
  title: 'Novedades',
  close: 'Cerrar las novedades',
  tryIt: 'Pruébalo:',
  also: 'También en esta versión',
  start: 'Empezar a cantar',
  footnote:
    '{date} · encontrarás esta página en la cabecera de Inicio cuando quieras volver a verla.',
} satisfies Translation<WhatsNewPageMessages>)
