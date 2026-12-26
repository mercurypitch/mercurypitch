// ============================================================
// Names for buttons that show none, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ControlNamesMessages } from './control-names.messages'

export const MESSAGES = registerCatalog('i18n:control-names.fr', {
  // ── The dots of a rest, in a song's lyrics ──
  rest: 'Décompte jusqu’à la ligne suivante',
  seek: plural({
    one: 'Aller à la seconde {n}',
    many: 'Aller à la seconde {n}',
    other: 'Aller à la seconde {n}',
  }),

  // ── The count-in's switch ──
  precount: 'Décompte',
  precountIs: select({
    on: 'Décompte\u00a0: activé',
    off: 'Décompte\u00a0: désactivé',
  }),

  // ── The microphone's button, in the bars of Piano and Guitar ──
  micEnable: 'Activer le micro',
  micDisable: 'Désactiver le micro',

  // ── The first thing on every page ──
  skipToMain: 'Aller au contenu principal',
} satisfies Translation<ControlNamesMessages>)
