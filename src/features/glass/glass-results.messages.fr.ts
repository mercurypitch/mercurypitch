// ============================================================
// Break glass with your voice, the results, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.8). The note aimed at and the note held stand beside each other,
// `Note visée` and `Note tenue`: the second is the best lock, the longest time
// the voice stayed there. `Écart` is a take card's word for how far off a note
// was: `Précision` is a percentage in the app.
//
// The first try has words of its own, so {rep} is 2 or more here, and `e` is
// the right ending after each of them.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassResultsMessages } from './glass-results.messages'

export const MESSAGES = registerCatalog('i18n:glass-results.fr', {
  outcome: select({
    broke: 'le verre a cédé',
    held: 'cette fois, le verre a\u00a0résisté',
  }),
  firstTry: 'Brisé du premier\u00a0coup',
  onRep: 'Brisé au {rep}e\u00a0essai',
  waiting: '{note} t’attend toujours',

  // ── The numbers of the last rep ──
  target: 'Note visée',
  reps: 'Essais',
  precision: 'Écart moyen',
  bestLock: 'Note tenue',
  integrity: 'Verre intact',

  tighter:
    '{percent} plus juste qu’au premier essai. C’est\u00a0à\u00a0ça que servent les\u00a0essais.',
  newGlass:
    'Les fissures sont bien réelles, mais une nouvelle séance commence avec un verre\u00a0neuf.',

  // ── Buttons ──
  share: 'Partager la carte',
  copy: 'Copier la carte',
  copyHint: 'Copier l’image de la carte dans le presse-papiers',
  story: select({
    on: 'Format story\u00a0: activé',
    off: 'Format story\u00a0: désactivé',
  }),
  storyHint:
    'Exporter une carte haute, en 9:16, pour une story, au lieu de la carte carrée',
  again: 'Chanter à nouveau',
  train: 'S’exercer sur MercuryPitch',
} satisfies Translation<GlassResultsMessages>)
