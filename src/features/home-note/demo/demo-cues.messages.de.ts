// ============================================================
// The Home note demo's tooltips, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HomeNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:home-note-demo.de', {
  band: 'Die Band spielt ein paar Akkorde in einer Tonart, dann stoppt sie.',
  turn: 'Dann sing den Ton, der sich nach Zuhause anfühlt, im Lichtkegel.',
  chord:
    'Das war der Ton des letzten Akkords, nicht der Zuhause-\u2060Ton. Hör zu: So klingt er.',
  home: 'Das Zuhause, wo die Akkorde ankommen: Das Licht geht an.',
} satisfies Translation<HomeNoteDemoMessages>)
