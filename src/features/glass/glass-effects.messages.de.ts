// ============================================================
// Break glass with your voice, the effects, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.8). `Mithören` is what a sound engineer calls hearing oneself
// while one sings, and a `Rückkopplung` the howl of a loudspeaker that runs
// back into the microphone.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassEffectsMessages } from './glass-effects.messages'

export const MESSAGES = registerCatalog('i18n:glass-effects.de', {
  panel: 'Effekte für die Stimme',
  title: 'Dein Raumklang',
  presets: 'Fertige Einstellungen',

  // ── To hear the voice while singing ──
  live: select({ on: 'Live mithören: an', off: 'Live mithören: aus' }),
  speakers: 'Über Lautsprecher gibt es eine Rückkopplung. Nur mit Kopfhörern.',
  headphones: 'Ich trage Kopfhörer',
  cancel: 'Abbrechen',
  fedBack:
    'Es begann eine Rückkopplung, deshalb hat sich das Mithören von selbst ausgeschaltet. Mit Kopfhörern passiert das nicht.',
} satisfies Translation<GlassEffectsMessages>)
