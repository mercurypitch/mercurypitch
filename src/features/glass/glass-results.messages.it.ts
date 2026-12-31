// ============================================================
// Break glass with your voice, the results, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.8). `Sulla nota` is the best lock: the longest time the voice
// stayed there. No article stands before a percentage (section 2), so the line
// about a tighter voice opens on the noun.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassResultsMessages } from './glass-results.messages'

export const MESSAGES = registerCatalog('i18n:glass-results.it', {
  outcome: select({
    broke: 'il vetro ha ceduto',
    held: 'questa volta il vetro ha\u00a0retto',
  }),
  firstTry: 'In frantumi al\u00a0primo\u00a0colpo',
  onRep: 'In frantumi alla\u00a0prova\u00a0{rep}',
  waiting: '{note} è\u00a0ancora\u00a0lì che\u00a0ti\u00a0aspetta',

  // ── The numbers of the last rep ──
  target: 'Nota',
  reps: 'Prove',
  precision: 'Scarto medio',
  bestLock: 'Sulla nota',
  integrity: 'Vetro intatto',

  tighter:
    'Scarto: {percent} in meno rispetto alla prova\u00a01. Le prove hanno dato i loro\u00a0frutti.',
  newGlass:
    'Le crepe sono vere, ma ogni nuova sessione comincia con un vetro\u00a0nuovo.',

  // ── Buttons ──
  share: 'Condividi la scheda',
  copy: 'Copia la scheda',
  copyHint: 'Copia l’immagine della scheda negli appunti',
  story: select({
    on: 'Formato storia: attivato',
    off: 'Formato storia: disattivato',
  }),
  storyHint:
    'Esporta una scheda verticale in 9:16, per le storie, invece di quella quadrata',
  again: 'Canta di nuovo',
  train: 'Allenati su MercuryPitch',
} satisfies Translation<GlassResultsMessages>)
