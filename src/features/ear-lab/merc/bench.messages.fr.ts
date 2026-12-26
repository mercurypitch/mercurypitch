// ============================================================
// The Ear Lab's bench, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The bench is `l’établi`, the glass `la colonne`, and what the day counts is
// `les exercices`: one is `terminé`, two are `terminés`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarBenchMessages } from './bench.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-bench.fr',
  {
    // ── The head ──
    title: 'Ear Lab',
    help: 'À propos de l’établi, et pourquoi il n’y a pas de pourcentage',
    about:
      'Ton oreille, dans des unités qui ne savent pas te flatter. Le mercure ne bouge que si une calibration scellée le\u00a0dit.',
    merc: 'Merc, sur l’établi, montre «\u00a0Aujourd’hui\u00a0», juste en dessous',

    // ── Today ──
    today: 'Aujourd’hui',
    // `env.` would push the days at the bench on to a row of their own.
    ahead: '{n}\u00a0sur\u00a0{total} · 3\u00a0min',
    doneOf: plural({
      one: '{n}\u00a0terminé sur\u00a0{total}',
      many: '{n}\u00a0terminés sur\u00a0{total}',
      other: '{n}\u00a0terminés sur\u00a0{total}',
    }),
    done: 'Terminé\u00a0:',
    seeTheDay: 'Les trois sont faits. Voir la\u00a0journée',

    // ── The stations ──
    stations: 'Stations',
    instruments: plural({
      one: '{n} exercice',
      many: '{n} d’exercices',
      other: '{n} exercices',
    }),
    station: '{title}\u00a0: {drills}. {reading}, {source}. {direction}.',
    stationUnmeasured: '{title}\u00a0: {drills}. Aucun résultat.',
    stationWild: 'Chansons\u00a0: le carnet de terrain. {songs}.',

    // ── The Ear Path ──
    nextMilestone: 'Prochain palier\u00a0: {orb}. {note}',
  } satisfies Translation<EarBenchMessages>,
  { sameAsEnglish: ['title', 'stations'] },
)
