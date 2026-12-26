// ============================================================
// The Ear Lab's bench, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The bench is `il banco di lavoro`, the drills on it `le prove`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarBenchMessages } from './bench.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-bench.it',
  {
    // ── The head ──
    title: 'Ear Lab',
    help: 'Informazioni sul banco di lavoro, e perché non c’è una percentuale',
    about:
      'Il tuo orecchio, in unità che non sanno lusingarti. Il mercurio si muove solo quando lo dice una calibrazione\u00a0sigillata.',
    merc: 'Merc, sul banco, indica la scheda “Oggi”, qui sotto',

    // ── Today ──
    today: 'Oggi',
    ahead: '{n}\u00a0su\u00a0{total} · circa 3\u00a0min',
    // The slot has no room for the `di` of a million.
    doneOf: plural({
      one: '{n}\u00a0prova fatta su\u00a0{total}',
      many: '{n}\u00a0prove fatte su\u00a0{total}',
      other: '{n}\u00a0prove fatte su\u00a0{total}',
    }),
    done: 'Completata:',
    seeTheDay: 'Tutte e tre fatte. Guarda la\u00a0giornata',

    // ── The stations ──
    stations: 'Postazioni',
    instruments: plural({
      one: '{n}\u00a0prova',
      many: '{n}\u00a0di prove',
      other: '{n}\u00a0prove',
    }),
    station: '{title}: {drills}. {reading}, {source}. {direction}.',
    stationUnmeasured: '{title}: {drills}. Nessun risultato.',
    stationWild: 'Canzoni: il taccuino. {songs}.',

    // ── The Ear Path ──
    nextMilestone: 'Prossimo traguardo: {orb}. {note}',
  } satisfies Translation<EarBenchMessages>,
  { sameAsEnglish: ['title'] },
)
