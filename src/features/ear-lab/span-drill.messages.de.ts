// ============================================================
// Span, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A phrase given back whole `sitzt`, one that slips `weicht ab`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SpanDrillMessages } from './span-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-span-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · Merkspanne',
  description:
    'Eine Kadenz legt die Tonart fest, dann erklingt eine Phrase mit so vielen Tönen, wie die Treppe gerade vorgibt. Tippe sie auf der Tonleiter nach, in der richtigen Reihenfolge; die Rücktaste nimmt einen Ton zurück. Sitzt die ganze Phrase, wird sie um einen Ton länger; weicht sie ab, wird sie kürzer. Der Messwert zählt behaltene Töne: die längste Phrase, die dein Gehör ganz behält.',

  // ── Before the first question ──
  prompt: plural({
    one: 'Zum Start eine Phrase aus {n} Ton. Gib sie ganz wieder, und sie wächst, solange du mithältst.',
    other:
      'Zum Start eine Phrase aus {n} Tönen. Gib sie ganz wieder, und sie wächst, solange du mithältst.',
  }),
  singNote:
    'Sing oder spiel die Phrase in deinem Tempo nach, sobald sie verklungen ist: Die Eingabe zeigt jeden Ton, den das Mikrofon hört, und deine Antwort endet nach einem Moment Stille von selbst oder mit „Fertig“. Eine gesungene Runde ist nur zum Üben und hat einen eigenen Messwert, den der Stimme; bei der Kalibrierung antwortest du immer mit Tippen.',

  // ── The staircase's level ──
  caption: 'Länge',

  // ── The verdict, said over the stage ──
  held: plural({
    one: 'Sitzt. {n} Ton: {phrase}. Die Phrase wird länger.',
    other: 'Sitzt. Alle {n} Töne: {phrase}. Die Phrase wird länger.',
  }),
  slippedTapped: plural({
    one: 'Weicht bei Ton {note} von {n} ab. Es war {phrase}, deine Antwort war {answer}. Die Phrase wird kürzer.',
    other:
      'Weicht bei Ton {note} von {n} ab. Es war {phrase}, deine Antwort war {answer}. Die Phrase wird kürzer.',
  }),
  slippedSang: plural({
    one: 'Weicht bei Ton {note} von {n} ab. Es war {phrase}, gesungen hast du {answer}. Die Phrase wird kürzer.',
    other:
      'Weicht bei Ton {note} von {n} ab. Es war {phrase}, gesungen hast du {answer}. Die Phrase wird kürzer.',
  }),
  slippedSilent: plural({
    one: 'Weicht bei Ton {note} von {n} ab. Es war {phrase}. Die Phrase wird kürzer.',
    other:
      'Weicht bei Ton {note} von {n} ab. Es war {phrase}. Die Phrase wird kürzer.',
  }),
} satisfies Translation<SpanDrillMessages>)
