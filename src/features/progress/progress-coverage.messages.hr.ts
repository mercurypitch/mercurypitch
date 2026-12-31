// ============================================================
// What the Progress record could read, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ProgressCoverageMessages } from './progress-coverage.messages'

export const MESSAGES = registerCatalog('i18n:progress-coverage.hr', {
  // ── The scored sessions ──
  sessions: 'Svi trenutačno dostupni krugovi s\u00a0rezultatom',
  // Of two numbers, so the noun comes first and agrees with neither.
  sessionsLatestOf: plural({
    one: 'Zadnji krugovi s\u00a0rezultatom: {loaded}\u00a0od\u00a0{n}',
    few: 'Zadnji krugovi s\u00a0rezultatom: {loaded}\u00a0od\u00a0{n}',
    other: 'Zadnji krugovi s\u00a0rezultatom: {loaded}\u00a0od\u00a0{n}',
  }),
  sessionsLatest: plural({
    one: 'Zadnji krugovi s\u00a0rezultatom:\u00a0{n}',
    few: 'Zadnja {n}\u00a0kruga s\u00a0rezultatom',
    other: 'Zadnjih {n}\u00a0krugova s\u00a0rezultatom',
  }),
  sessionsUnavailable: 'Povijest krugova s\u00a0rezultatom nije dostupna',
  sessionsSource:
    'Rezultati slobodnog pjevanja, vježbi, izazova i\u00a0pokušaja za\u00a0Legend dolaze iz iste\u00a0povijesti.',

  weeks: '13\u00a0tjedana, od ponedjeljka do\u00a0nedjelje',

  // ── The parts that could not be read ──
  voiceprintsUnavailable: 'Povijest otisaka glasa nije dostupna',
  activityUnavailable: 'Aktivnosti na računu nisu dostupne',
  marksUnavailable: 'Osvojena priznanja nisu dostupna',
  minutesNotShown: 'Minute vježbanja nisu prikazane',
} satisfies Translation<ProgressCoverageMessages>)
