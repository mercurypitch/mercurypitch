// ============================================================
// The Desk's page, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// The title over `underTitle` is `Mixage`, so the line names the desk itself. A
// tile's line hangs on the drill's name over it: `Graves`, then `quelle version
// en a plus`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DeskViewMessages } from './desk-view.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk-view.fr', {
  // ── Under the title ──
  underTitle: 'la table de mixage',

  // ── What Merc says of the source ──
  rendering: 'Préparation du mix…',
  renderingAt: 'Préparation du mix\u00a0: {step} · {pct}\u00a0%',
  mixing: 'mixage des pistes',
  ready:
    'Sur {source}\u00a0: trois exercices, chacun avec son propre résultat.',
  houseLoop: 'la boucle de l’app',
  failed: 'La table de mixage n’a pas pu préparer son\u00a0mix.',

  // ── The three drills' tiles ──
  colorTile: 'la bande accentuée · {reading}',
  weightTile: 'quelle version en a plus · {reading}',
  critiqueTile: 'le défaut du mix · {rating}',
  unmeasured: 'aucun résultat',

  // ── Under the tiles, on a wide screen ──
  note: 'Chaque question est un extrait du mix, calculé sur cet appareil avec le défaut à reconnaître\u00a0: rien n’est enregistré à l’avance. La table de mixage a ses propres résultats.',
} satisfies Translation<DeskViewMessages>)
