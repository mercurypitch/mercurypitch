// ============================================================
// What the Progress record could read, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// Of two numbers the total picks the plural form, so the noun comes first,
// with a colon. `Disponible` never follows `avec un score`: it would be the
// score that is there.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ProgressCoverageMessages } from './progress-coverage.messages'

export const MESSAGES = registerCatalog('i18n:progress-coverage.fr', {
  // ── The scored sessions ──
  sessions: 'Toutes les séances disponibles avec un\u00a0score',
  sessionsLatestOf: plural({
    one: 'Dernière séance avec un score\u00a0: {loaded} sur\u00a0{n}',
    many: 'Dernières séances avec un score\u00a0: {loaded} sur\u00a0{n}',
    other: 'Dernières séances avec un score\u00a0: {loaded} sur\u00a0{n}',
  }),
  sessionsLatest: plural({
    one: 'Dernière séance avec un score\u00a0: {n}',
    many: 'Dernières séances avec un score\u00a0: {n}',
    other: 'Dernières séances avec un score\u00a0: {n}',
  }),
  sessionsUnavailable: 'Historique des séances indisponible',
  sessionsSource:
    'Chant libre, exercices, défis et tentatives Legend viennent tous de cet\u00a0historique.',

  weeks: '13\u00a0semaines, du lundi au\u00a0dimanche',

  // ── The parts that could not be read ──
  voiceprintsUnavailable: 'Historique des empreintes vocales indisponible',
  activityUnavailable: 'Activités du compte indisponibles',
  marksUnavailable: 'Distinctions indisponibles',
  minutesNotShown: 'Minutes d’entraînement non affichées',
} satisfies Translation<ProgressCoverageMessages>)
