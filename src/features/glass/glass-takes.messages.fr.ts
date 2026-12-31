// ============================================================
// Break glass with your voice, the takes, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.8). A take has its sound here, so it is an `enregistrement`, and on
// its small card there is room for its number alone. `En éclats` is the glass
// in pieces: `Brisé` there would be said of the recording.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassTakesMessages } from './glass-takes.messages'

export const MESSAGES = registerCatalog('i18n:glass-takes.fr', {
  takes: 'Tes enregistrements',

  // ── On a card ──
  take: 'N°\u00a0{n}',
  shattered: 'En éclats',
  seconds: '{n}\u00a0s',
  play: select({
    play: 'Écouter l’enregistrement {n}',
    pause: 'Mettre l’enregistrement {n} en pause',
  }),
  keep: select({
    idle: 'Garder',
    saving: 'Stockage…',
    saved: 'Gardé',
    error: 'Réessayer',
  }),
  keepName: select({
    keep: 'Garder l’enregistrement {n} dans l’historique de ta voix',
    kept: 'Enregistrement {n} gardé dans l’historique de ta voix',
    retry:
      'Réessayer de garder l’enregistrement {n} dans l’historique de ta voix',
  }),
  remove: 'Supprimer l’enregistrement {n}',
  removeHint: 'Supprimer cet enregistrement (tes résultats restent)',
  slowSave:
    'Toujours en cours\u00a0: la première fois après une mise à jour, les enregis\u00adtrements de cet appareil sont triés à nouveau. Cela peut prendre une minute, et rien ne se perd.',

  // ── Notices, after Keep ──
  kept: 'Enregistrement gardé dans «\u00a0Écoute-toi\u00a0», sur cet\u00a0appareil.',
  noRoom:
    'Sur cet appareil, le navigateur n’a plus assez de place pour garder l’enregistrement. Exporte des enregistrements ou libère de l’espace, puis réessaie.',
  notKept:
    'L’enregistrement n’a pas pu être gardé. Il est encore là pendant ta séance\u00a0: réessaie avant de quitter la\u00a0page.',
} satisfies Translation<GlassTakesMessages>)
