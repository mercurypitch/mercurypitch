// ============================================================
// Around a take: get ready, and what to sing, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.9). `Tocca a te` is a fixed phrase, though `tocca` alone is a tap.
// The two glides leave out the verb: with it the cue runs past its line, and
// the task's own title, `Sali verso l’acuto`, stands over it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TakeCuesMessages } from './take-cues.messages'

export const MESSAGES = registerCatalog('i18n:take-cues.it', {
  ready: 'Preparati…',
  yourTurn: select({
    'glide-up': 'Tocca a te. Verso l’acuto.',
    'glide-down': 'Tocca a te. Verso il grave.',
    hold: 'Tocca a te. Tieni la nota.',
    match: 'Tocca a te. Ripeti la nota.',
    free: 'Tocca a te. Quello che vuoi.',
  }),
  demoListen: 'Ascolta…',
  listen: 'ascolta…',
  level: 'Livello in ingresso del microfono',
} satisfies Translation<TakeCuesMessages>)
