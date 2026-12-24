// ============================================================
// The voice rest, in German (de-DE): a clock that says when to pause
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// `min` follows each `{time}`, so that no sentence ends on a digit: `4:59.`
// would be read as an ordinal.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { VoiceRestMessages } from './voice-rest.messages'

export const MESSAGES = registerCatalog('i18n:voice-rest.de', {
  // ── The two notices ──
  due: plural({
    one: '{n} Minute gesungen. Zeit für {rest}\u00a0min Pause. Die Uhr läuft, sobald du aufhörst.',
    other:
      '{n} Minuten gesungen. Zeit für {rest}\u00a0min Pause. Die Uhr läuft, sobald du aufhörst.',
  }),
  over: plural({
    one: 'Pause vorbei: Deine Stimme hatte {n} Minute frei. Sing weiter, wann du willst.',
    other:
      'Pause vorbei: Deine Stimme hatte {n} Minuten frei. Sing weiter, wann du willst.',
  }),

  // ── The pill ──
  singing: 'Du singst, noch {time}\u00a0min bis zur Pause',
  resting: 'Deine Stimme macht Pause, noch {time}\u00a0min',
  rest: 'Pause',
  resume: 'Fortsetzen',
  startTip: plural({
    one: 'Jetzt {n} Minute Pause machen',
    other: 'Jetzt {n} Minuten Pause machen',
  }),
  endTip: 'Pause beenden und weitersingen',
  startName: plural({
    one: 'Pause: jetzt {n} Minute pausieren. {state}.',
    other: 'Pause: jetzt {n} Minuten pausieren. {state}.',
  }),
  endName: 'Fortsetzen: Pause beenden und weitersingen. {state}.',
} satisfies Translation<VoiceRestMessages>)
