// ============================================================
// Cadence, the progressions' drill, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CadenceDrillMessages } from './cadence-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-cadence-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · Akkordfolge',
  description:
    'Eine Akkordfolge auf der Gitarre, jedes Mal in einer anderen Tonart: drei oder vier Akkorde, eine der acht Folgen aus dem Gitarrenraum. Benenne sie in römischen Ziffern, auf einem von vier Feldern; die anderen drei werden für jede Frage neu gezogen, also verrät die Auswahl die Antwort nie. Liegst du daneben, erklingt die Folge noch mal, langsamer. Es geht darum, die Folge zu hören und nicht die Akkorde: I-V-vi-IV ist eine Form, bevor es vier Namen sind.',

  // ── Before a run ──
  prompt: 'Eine Akkordfolge auf der Gitarre. Welche war es?',

  // ── The answer is due ──
  question: 'Welche Akkordfolge war das?',
} satisfies Translation<CadenceDrillMessages>)
