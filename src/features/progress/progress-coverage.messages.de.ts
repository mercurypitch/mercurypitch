// ============================================================
// What the Progress record could read, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ProgressCoverageMessages } from './progress-coverage.messages'

export const MESSAGES = registerCatalog('i18n:progress-coverage.de', {
  // ── The scored sessions ──
  sessions: 'Alle gewerteten Runden, die gerade verfügbar sind',
  sessionsLatestOf: plural({
    one: '{loaded} von {n} gewerteten Runde',
    other: 'Die neuesten {loaded} von {n} gewerteten Runden',
  }),
  sessionsLatest: plural({
    one: '{n} gewertete Runde, die neueste',
    other: 'Die neuesten {n} gewerteten Runden',
  }),
  sessionsUnavailable: 'Verlauf der gewerteten Runden nicht verfügbar',
  sessionsSource:
    'Die Ergebnisse von Singen, Übungen, Challenges und Legend stammen alle aus diesem Verlauf.',

  weeks: '13 Kalenderwochen',

  // ── The parts that could not be read ──
  voiceprintsUnavailable: 'Verlauf der Stimmabdrücke nicht verfügbar',
  activityUnavailable: 'Vorgänge im Konto nicht verfügbar',
  marksUnavailable: 'Erhaltene Auszeichnungen nicht verfügbar',
  minutesNotShown: 'Übungsminuten nicht angezeigt',
} satisfies Translation<ProgressCoverageMessages>)
