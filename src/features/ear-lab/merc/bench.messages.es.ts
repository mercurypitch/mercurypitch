// ============================================================
// The Ear Lab's bench, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The bench is `el banco de trabajo`, the glass `el cristal`, and a drill of
// the day is `hecha` once it is done.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarBenchMessages } from './bench.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-bench.es',
  {
    // ── The head ──
    title: 'Ear Lab',
    help: 'Sobre el banco de trabajo y por qué no hay porcentajes',
    about:
      'Tu oído, en unidades que no saben halagar. El mercurio solo se mueve cuando lo dice una calibración sellada.',
    merc: 'Merc, sobre la mesa, señala hacia abajo, a «Hoy»',

    // ── Today ──
    today: 'Hoy',
    ahead: '{n} de {total} · unos 3\u00a0min',
    doneOf: plural({
      one: '{n} de {total} hecha',
      many: '{n} de {total} hechas',
      other: '{n} de {total} hechas',
    }),
    done: 'Hecha:',
    seeTheDay: 'Las tres, hechas. Ver el día',

    // ── The stations ──
    stations: 'Estaciones',
    instruments: plural({
      one: '{n} instrumento',
      many: '{n} de instrumentos',
      other: '{n} instrumentos',
    }),
    station: '{title}: {drills}. {reading}, {source}. {direction}.',
    stationUnmeasured: '{title}: {drills}. Sin medir.',
    stationWild: 'Canciones: el cuaderno de campo. {songs}.',

    // ── The Ear Path ──
    nextMilestone: 'Siguiente hito: {orb}. {note}',
  } satisfies Translation<EarBenchMessages>,
  { sameAsEnglish: ['title'] },
)
