// ============================================================
// The Ear Lab's day, done, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// An orb on the path is a `lumière`, which is `allumée`. The three of the day
// are `exercices`: `faits` together, `terminé` one by one.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DayDoneMessages } from './day-done.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-day-done.fr',
  {
    // ── The head ──
    headline: 'Les trois sont\u00a0faits.',
    merc: 'Trois résultats de plus. Demain, à la même\u00a0heure\u00a0?',
    close: 'Fermer et revenir à l’Ear Lab',

    // ── What each drill moved, a row for each ──
    moves: 'Ce qui a bougé aujourd’hui',
    firstReading: '· premier résultat',
    moveKind: select({
      practice: 'exercice',
      provisional: 'provisoire',
      rating: 'cote',
      'rating, settling': 'cote provisoire',
    }),
    moved: '{before}, puis {after}',
    done: 'terminé',

    // ── The orb the day lit ──
    orbLit: select({
      '1': 'Première lumière allumée\u00a0: {orb}.',
      '2': 'Deuxième lumière allumée\u00a0: {orb}.',
      '3': 'Troisième lumière allumée\u00a0: {orb}.',
      '4': 'Quatrième lumière allumée\u00a0: {orb}.',
      '5': 'Cinquième lumière allumée\u00a0: {orb}.',
      '6': 'Sixième lumière allumée\u00a0: {orb}.',
      '7': 'Septième lumière allumée\u00a0: {orb}.',
      '8': 'Huitième lumière allumée\u00a0: {orb}.',
      '9': 'Neuvième lumière allumée\u00a0: {orb}.',
      '10': 'Dixième lumière allumée\u00a0: {orb}.',
      '11': 'Onzième lumière allumée\u00a0: {orb}.',
    }),
    orbLitMany: 'Lumière {place} allumée\u00a0: {orb}.',

    // ── The morning reminder, on a phone ──
    remind: 'Me le rappeler demain à\u00a08:30',
    reminderTitle: 'Merc',
    reminder:
      'Tes trois exercices d’oreille du jour t’attendent dans l’Ear Lab.',
    refused:
      'Les notifications de Mercury Pitch sont désactivées dans les\u00a0réglages.',
    unavailable:
      'Cet appareil ne peut pas afficher de rappels de Mercury\u00a0Pitch.',
    failed: 'Les rappels n’ont pas pu être programmés. Réessaie.',
  } satisfies Translation<DayDoneMessages>,
  { sameAsEnglish: ['reminderTitle'] },
)
