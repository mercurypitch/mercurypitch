// ============================================================
// Bassline, the drill of the roots under a song, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BasslineDrillMessages } from './bassline-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-bassline-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · Grundtonschritte',
  description:
    'Auf der Gitarre klingt der Akkord der Tonika, und darunter wandern vier Grundtöne im Bass. Tippe sie auf der Tonleiter nach, in der richtigen Reihenfolge und in römischen Ziffern: zuerst immer I, dann dorthin, wohin die Linie ging. Du kannst einen Ton zurücknehmen, solange der letzte noch fehlt; geprüft wird die ganze Linie auf einmal. Liegst du daneben, erklingt sie noch mal, langsamer. So hört, wer Bass spielt: nicht die Akkorde, sondern den Boden unter ihnen.',

  // ── Before a run ──
  prompt:
    'Vier Grundtöne im Bass unter einer gehaltenen Tonika. Tippe sie in der richtigen Reihenfolge nach.',

  // ── The answer is due ──
  question:
    'Tippe die Grundtöne auf der Tonleiter nach, in der richtigen Reihenfolge.',
  ladder: plural({
    one: 'Tippe {n} Grundton nach',
    other: 'Tippe die {n} Grundtöne nach',
  }),
} satisfies Translation<BasslineDrillMessages>)
