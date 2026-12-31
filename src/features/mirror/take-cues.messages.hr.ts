// ============================================================
// Around a take: get ready, and what to sing, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md,
// section 4.9). `Gore` alone also means "worse", so a glide goes `prema gore`.
// With its verb that cue runs past its line, and the task's own title,
// `Klizi prema gore`, stands over it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TakeCuesMessages } from './take-cues.messages'

export const MESSAGES = registerCatalog('i18n:take-cues.hr', {
  ready: 'Pripremi se…',
  yourTurn: select({
    'glide-up': 'Ti si na redu. Prema gore.',
    'glide-down': 'Ti si na redu. Prema dolje.',
    hold: 'Ti si na redu. Drži ton.',
    match: 'Ti si na redu. Ponovi ton.',
    free: 'Ti si na redu. Pjevaj.',
  }),
  demoListen: 'Slušaj…',
  listen: 'slušaj…',
  level: 'Razina ulaznog zvuka',
} satisfies Translation<TakeCuesMessages>)
