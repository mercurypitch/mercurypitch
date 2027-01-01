// ============================================================
// The TV's stage, in German (de-DE): the six lines it writes by itself
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TvStageMessages } from './tv-stage.messages'

export const MESSAGES = registerCatalog('i18n:tv-stage.de', {
  paused: 'Pausiert',
  ready: 'Bereit zum Singen',
  next: 'Nächste Zeile',
  press: select({
    phone: 'Starte den Song auf deinem Handy',
    iPad: 'Starte den Song auf deinem iPad',
    tablet: 'Starte den Song auf deinem Tablet',
  }),
  choose: select({
    phone: 'Wähle einen Song auf deinem Handy',
    iPad: 'Wähle einen Song auf deinem iPad',
    tablet: 'Wähle einen Song auf deinem Tablet',
  }),
  sing: 'Sing mit für dein Ergebnis',
  noVocals: 'Kein Gesang in diesem Song, also auch keine Noten zum Mitsingen.',
} satisfies Translation<TvStageMessages>)
