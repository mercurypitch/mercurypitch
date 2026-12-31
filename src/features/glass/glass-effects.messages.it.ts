// ============================================================
// Break glass with your voice, the effects, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.8). The room the voice sounds in is `l’acustica`: a `stanza` is a
// room of the app. To hear oneself live is `Voce in cuffia`, as it only works
// with headphones. The howl of a loudspeaker that runs back into the
// microphone is a `Larsen` to whoever works with sound, and to everybody else a
// whistle, `fischia`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassEffectsMessages } from './glass-effects.messages'

export const MESSAGES = registerCatalog('i18n:glass-effects.it', {
  panel: 'Effetti sulla voce',
  title: 'La tua acustica',
  presets: 'Acustiche già pronte',

  // ── To hear the voice while singing ──
  live: select({
    on: 'Voce in cuffia: attivata',
    off: 'Voce in cuffia: disattivata',
  }),
  speakers:
    'Con gli altoparlanti fischierebbe. Solo con cuffie o\u00a0auricolari.',
  headphones: 'Ho messo le cuffie',
  cancel: 'Annulla',
  fedBack:
    'Cominciava a fischiare, quindi la voce in cuffia si è disattivata da sola. Con cuffie o auricolari si\u00a0risolve.',
} satisfies Translation<GlassEffectsMessages>)
