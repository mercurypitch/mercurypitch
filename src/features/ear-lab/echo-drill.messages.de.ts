// ============================================================
// Echo, the drill, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EchoDrillMessages } from './echo-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-echo-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · Diktat',
  description:
    'Eine Kadenz legt die Tonart fest, dann erklingt eine kurze Phrase: drei bis sechs Töne. Tippe sie auf der Tonleiter nach, Ton für Ton, in der richtigen Reihenfolge: 1 ist das Zuhause, 1′ das Zuhause eine Oktave höher. Mit der Rücktaste nimmst du einen Ton zurück, solange der letzte noch fehlt; geprüft wird die ganze Phrase auf einmal. Liegst du daneben, erklingt sie noch mal, langsamer. Je höher deine Wertung, desto mehr werden aus Schritten Sprünge.',

  // ── Before a run ──
  prompt:
    'Eine Phrase in einer festen Tonart. Gib sie in der richtigen Reihenfolge wieder.',
  singNote:
    'Sing oder spiel die Phrase in deinem Tempo nach, sobald sie verklungen ist: Die Eingabe zeigt jeden Ton, den das Mikrofon hört, und deine Antwort endet nach einem Moment Stille von selbst oder mit „Fertig“. Gesungene Runden haben eine eigene Wertung; wie schwer die Phrasen sind, richtet sich weiter nach den Runden mit Tippen.',
} satisfies Translation<EchoDrillMessages>)
