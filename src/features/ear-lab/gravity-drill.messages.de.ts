// ============================================================
// Gravity's own words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The question is about a tone, so its counts are masculine (`welcher der
// zwölf`), and two of them are `die beiden`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GravityDrillMessages } from './gravity-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-gravity-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · chromatisch',
  description:
    'Eine Kadenz legt die Tonart fest, dann erklingt ein Ton (einer von allen zwölf, nicht nur aus der Tonleiter). Nenne ihn: die sieben der Tonleiter mit ihrer Zahl, die anderen danach, wohin sie streben (♭2, ♭3, ♯4, ♭6, ♭7). Antworten mit Tippen ergeben die Wertung für „Kraftfeld“, und mit blindem Raten liegst du dabei in einer von zwölf Fragen richtig; gesungene oder gespielte Antworten haben eine eigene Wertung und ändern nie, wie schwer die Fragen sind.',

  // ── Before a run ──
  prompt: 'Eine Kadenz, dann ein Ton (einer von allen zwölf). Welcher?',
  promptOf: 'Eine Kadenz, dann ein Ton ({list}). Welcher?',

  // ── The answer is due ──
  question: 'Welcher der zwölf war das?',
  questionOf: select({
    '2': 'Welcher der beiden war das?',
    '3': 'Welcher der drei war das?',
    '4': 'Welcher der vier war das?',
    '5': 'Welcher der fünf war das?',
    '6': 'Welcher der sechs war das?',
    '7': 'Welcher der sieben war das?',
    '8': 'Welcher der acht war das?',
    '9': 'Welcher der neun war das?',
    '10': 'Welcher der zehn war das?',
    '11': 'Welcher der elf war das?',
  }),
  questionOfMany: plural({
    one: 'Welcher der {n} war das?',
    other: 'Welcher der {n} war das?',
  }),
} satisfies Translation<GravityDrillMessages>)
