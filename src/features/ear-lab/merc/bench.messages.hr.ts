// ============================================================
// The bench, the Ear Lab's first screen, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarBenchMessages } from './bench.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-bench.hr',
  {
    // ── The head ──
    title: 'Ear Lab',
    help: 'O radnom stolu i o tome zašto nema postotaka',
    about:
      'Tvoj sluh, u jedinicama koje ti ne mogu laskati. Živa se pomiče samo kad to kaže zapečaćena\u00a0kalibracija.',
    merc: 'Merc na radnom stolu pokazuje dolje, na karticu „Danas”',

    // ── Today ──
    today: 'Danas',
    ahead: '{n}\u00a0od\u00a0{total} · oko 3\u00a0min',
    doneOf: plural({
      one: 'Gotovo: {n}\u00a0od\u00a0{total}',
      few: 'Gotovo: {n}\u00a0od\u00a0{total}',
      other: 'Gotovo: {n}\u00a0od\u00a0{total}',
    }),
    done: 'Gotovo:',
    seeTheDay: 'Sve tri su gotove. Pogledaj svoj\u00a0dan',

    // ── The stations ──
    stations: 'Postaje',
    instruments: plural({
      one: '{n}\u00a0vježba',
      few: '{n}\u00a0vježbe',
      other: '{n}\u00a0vježbi',
    }),
    station: '{title}: {drills}. {reading}, {source}. {direction}.',
    stationUnmeasured: '{title}: {drills}. Bez očitanja.',
    stationWild: 'Pjesme: bilježnica. {songs}.',

    // ── The Ear Path ──
    nextMilestone: 'Sljedeće svjetlo: {orb}. {note}',
  } satisfies Translation<EarBenchMessages>,
  { sameAsEnglish: ['title'] },
)
