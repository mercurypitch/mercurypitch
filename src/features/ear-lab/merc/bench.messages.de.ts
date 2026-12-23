// ============================================================
// The Ear Lab's bench, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The bench is `die Werkbank`, the glass `das Glas`, and a drill of the day is
// `fertig` once it is done, which has one form for one and for three.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarBenchMessages } from './bench.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-bench.de',
  {
    // ── The head ──
    title: 'Ear Lab',
    help: 'Über die Werkbank und warum es keine Prozente gibt',
    about:
      'Dein Gehör, in Einheiten, die dir nicht schmeicheln können. Das Quecksilber bewegt sich nur, wenn eine versiegelte Kalibrierung es sagt.',
    merc: 'Merc auf dem Tisch zeigt nach unten auf „Heute“',

    // ── Today ──
    today: 'Heute',
    ahead: '{n} von {total} · etwa 3\u00a0min',
    doneOf: plural({
      one: '{n} von {total} fertig',
      other: '{n} von {total} fertig',
    }),
    done: 'Fertig:',
    seeTheDay: 'Alle drei fertig. Den Tag ansehen',

    // ── The stations ──
    stations: 'Stationen',
    instruments: plural({
      one: '{n} Instrument',
      other: '{n} Instrumente',
    }),
    station: '{title}: {drills}. {reading}, {source}. {direction}.',
    stationUnmeasured: '{title}: {drills}. Nicht gemessen.',
    stationWild: 'Songs: das Feldbuch. {songs}.',

    // ── The Ear Path ──
    nextMilestone: 'Nächster Meilenstein: {orb}. {note}',
  } satisfies Translation<EarBenchMessages>,
  { sameAsEnglish: ['title'] },
)
