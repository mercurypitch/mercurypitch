// ============================================================
// Break glass with your voice, the results, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.8). `Längster Ton` is the best lock: the longest time the voice
// stayed on the note. `Abweichung` is a noun over its number, as on a take's
// card in the app: `Genauigkeit` is a percentage there.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassResultsMessages } from './glass-results.messages'

export const MESSAGES = registerCatalog('i18n:glass-results.de', {
  outcome: select({
    broke: 'das Glas hat nachgegeben',
    held: 'diesmal hielt das Glas',
  }),
  firstTry: 'Auf Anhieb zersungen',
  onRep: 'In Runde {rep} zersungen',
  waiting: '{note} wartet noch auf\u00a0dich',

  // ── The numbers of the last rep ──
  target: 'Zielton',
  reps: 'Runden',
  precision: 'Abweichung',
  bestLock: 'Längster Ton',
  integrity: 'Glas intakt',

  tighter:
    '{percent} genauer als in Runde 1. Die Runden haben sich\u00a0gelohnt.',
  newGlass:
    'Die Risse sind echt, aber eine neue Sitzung beginnt mit einem neuen\u00a0Glas.',

  // ── Buttons ──
  share: 'Karte teilen',
  copy: 'Karte kopieren',
  copyHint: 'Das Bild der Karte in die Zwischenablage kopieren',
  story: select({ on: 'Story-Format: an', off: 'Story-Format: aus' }),
  storyHint:
    'Eine Karte im Hochformat (9:16) für Storys statt der quadratischen',
  again: 'Noch mal singen',
  train: 'In MercuryPitch üben',
} satisfies Translation<GlassResultsMessages>)
