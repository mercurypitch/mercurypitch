// ============================================================
// The four kinds of run, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { RunKindMessages } from './run-kinds.messages'

export const MESSAGES = registerCatalog('i18n:run-kinds.de', {
  // `Singen` in all three: `Üben` would stand right over `Übung`.
  pill: select({
    practice: 'Singen',
    exercise: 'Übung',
    challenge: 'Challenge',
    weekly: 'Legend',
  }),
  run: select({
    practice: 'Singen',
    exercise: 'Übung',
    challenge: 'Challenge',
    weekly: 'Legend-Versuch',
  }),
  group: select({
    practice: 'Singen',
    exercise: 'Übungen',
    challenge: 'Challenges',
    weekly: 'Legend-Versuch',
  }),
  blurb: select({
    practice:
      'Freies Singen zu einer Melodie, die du selbst gewählt hast. Gewertet wird nur für dich und nie im Vergleich mit anderen: Wie schwer es war, hast du selbst bestimmt.',
    exercise:
      'Eine der Übungen aus der App. Das Material steht fest, deshalb lassen sich deine Runden über die Zeit miteinander vergleichen.',
    challenge:
      'Eine feste Aufgabe mit einem festen Ziel. Alle singen dasselbe, deshalb gibt es dafür eine Bestenliste.',
    weekly:
      'Bei Legend singen alle dieselbe Melodie. Dafür gibt es eine Bestenliste, die mit jeder neuen Melodie von vorn anfängt.',
  }),
} satisfies Translation<RunKindMessages>)
