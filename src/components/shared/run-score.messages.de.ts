// ============================================================
// A finished run's score, in German (de-DE): Piano and Guitar
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { RunScoreMessages } from './run-score.messages'

export const MESSAGES = registerCatalog('i18n:run-score.de', {
  name: 'Ergebnis der Runde',
  complete: 'Fertig',
  // `getroffen` for the pun on pitch: a note is hit in German too. The 3D
  // view's card has the same five (guitar-3d.messages.de.ts).
  grade: select({
    perfect: 'Perfekt getroffen!',
    excellent: 'Ausgezeichnet!',
    good: 'Gut!',
    okay: 'Ganz okay!',
    practice: 'Übe weiter!',
  }),
  facts: plural({
    one: '{n} Note · Längste Combo: {combo}',
    other: '{n} Noten · Längste Combo: {combo}',
  }),
} satisfies Translation<RunScoreMessages>)
