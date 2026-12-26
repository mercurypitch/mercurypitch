// ============================================================
// Pulse and The Chart: the words the two rhythm drills share, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// An onset of the rhythm and a tap of the singer's are both a `frappe`: one is
// missing (`il manque`) or there is one too many (`en\u00a0trop`). Where a line has
// both, the extra ones come first, so that `il manque` keeps its own count.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { RhythmDrillsMessages } from './rhythm-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-rhythm-drills.fr', {
  // ── The singer's bar, said over the stage ──
  yours: 'À toi. Ta première frappe lance la\u00a0mesure.',
  tapping: plural({
    one: '{n}\u00a0frappe jusqu’ici.',
    many: '{n} de frappes jusqu’ici.',
    other: '{n}\u00a0frappes jusqu’ici.',
  }),
  beatOf: plural({
    one: 'Temps {beat} sur {n}',
    many: 'Temps {beat} sur {n}',
    other: 'Temps {beat} sur {n}',
  }),

  // ── The verdict, said over the stage ──
  clean: 'Sans faute. Toutes les frappes y\u00a0sont.',
  noTake: 'Aucune frappe. La mesure est passée sans que tu\u00a0tapes.',
  missedOnly: plural({
    one: 'Pas tout à fait\u00a0: il manque {n}\u00a0frappe.',
    many: 'Pas tout à fait\u00a0: il manque {n} de frappes.',
    other: 'Pas tout à fait\u00a0: il manque {n}\u00a0frappes.',
  }),
  extraOnly: plural({
    one: 'Pas tout à fait\u00a0: {n}\u00a0frappe en\u00a0trop.',
    many: 'Pas tout à fait\u00a0: {n} de frappes en\u00a0trop.',
    other: 'Pas tout à fait\u00a0: {n}\u00a0frappes en\u00a0trop.',
  }),
  missedAndExtra: 'Pas tout à fait\u00a0: {extra}, et {missed}.',
  onsetsMissed: plural({
    one: 'il manque {n}\u00a0frappe',
    many: 'il manque {n} de frappes',
    other: 'il manque {n}\u00a0frappes',
  }),
  extraTaps: plural({
    one: '{n}\u00a0frappe en\u00a0trop',
    many: '{n} de frappes en\u00a0trop',
    other: '{n}\u00a0frappes en\u00a0trop',
  }),

  // ── On the pad ──
  padTap: 'Tape',
  padClean: 'Sans faute',
  padNotQuite: 'Pas tout à fait',
  padCountIn: 'décompte',
  padFirstTap: 'ta première frappe lance ta\u00a0mesure',
  keySpace: 'Espace',

  // ── Over the stage, after the round ──
  tempo: '{n}\u00a0BPM',

  // ── Under the pad that begins a run ──
  anchorNote:
    'Ta première frappe fixe le départ de la mesure\u00a0: un délai toujours égal s’annule donc tout seul.',
  roundTrip:
    'Les {ms}\u00a0ms d’aller-retour sont retirées de chaque\u00a0frappe.',

  // ── The plate's small print ──
  clears: 'Tu réussis jusqu’aux {value}',
  rawTaps: 'Frappes sans correction, aller-retour non mesuré',
} satisfies Translation<RhythmDrillsMessages>)
