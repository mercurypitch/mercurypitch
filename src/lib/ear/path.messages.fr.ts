// ============================================================
// The Ear Path, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// An orb is a `lumière`. The Column is the glass the seals are marked on, so
// it is `la colonne`, as everywhere else. Regulation, the day's three short
// runs, is the `réglage`, as a watch is regulated.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarPathMessages } from './path.messages'

export const MESSAGES = registerCatalog('i18n:ear-path.fr', {
  // ── The card, on the bench and on the day's close ──
  title: 'Chemin de l’oreille',
  // The lamps are named and not said to be lit: the card says nowhere else
  // what the dots are, and a participle would have to agree with `{lit}`,
  // which the plural does not see.
  count: plural({
    one: 'Lumières\u00a0: {lit}\u00a0sur\u00a0{n}',
    many: 'Lumières\u00a0: {lit}\u00a0sur\u00a0{n}',
    other: 'Lumières\u00a0: {lit}\u00a0sur\u00a0{n}',
  }),
  next: 'Prochaine lumière du chemin\u00a0: {orb}.',
  allLit: 'Toutes les lumières du chemin sont allumées.',

  // ── The milestones: a name, and what lights the orb ──
  firstReading: 'Premier résultat',
  firstReadingNote:
    'N’importe quel exercice, dans n’importe quelle\u00a0séance.',
  firstSeal: 'Premier sceau',
  firstSealNote: 'Une calibration pose une marque sur la\u00a0colonne.',
  sealed: select({
    resolution: 'Finesse scellée',
    function: 'Fonction scellée',
    shape: 'Mélodie scellée',
    colour: 'Couleur scellée',
    time: 'Rythme scellé',
  }),
  sealedNote: select({
    resolution: 'Un sceau avec un résultat pour «\u00a0Finesse\u00a0».',
    function: 'Un sceau avec un résultat pour «\u00a0Fonction\u00a0».',
    shape: 'Un sceau avec un résultat pour «\u00a0Mélodie\u00a0».',
    colour: 'Un sceau avec un résultat pour «\u00a0Couleur\u00a0».',
    time: 'Un sceau avec un résultat pour «\u00a0Rythme\u00a0».',
  }),
  firstRhythm: 'Première séance de rythme',
  firstRhythmNote:
    '«\u00a0Pulsation\u00a0», «\u00a0Déchiffrage\u00a0», «\u00a0Métrique\u00a0», «\u00a0Dérive\u00a0» ou «\u00a0Grille\u00a0».',
  firstWild: 'Première page du carnet de\u00a0terrain',
  firstWildNote: 'Un exercice sur une des chansons d’exemple.',
  firstDesk: 'Premier résultat à la table de\u00a0mixage',
  firstDeskNote:
    '«\u00a0Couleur\u00a0», «\u00a0Graves\u00a0» ou «\u00a0Écoute critique\u00a0», à la table de\u00a0mixage.',
  regulation: 'Trente jours de réglage',
  regulationNote: 'Les trois exercices du jour terminés, trente\u00a0fois.',
} satisfies Translation<EarPathMessages>)
