// ============================================================
// Home's words, and what Gravity shares of them, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// German names a degree by its syllable, as English does, and it stands bare
// in a verdict: `Das war Fa (4).`

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HomeDrillMessages } from './home-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-home-drill.de', {
  // ── Home, on its "?" sheet ──
  measures: '{faculty} · Stufe',
  description:
    'Eine kurze Kadenz sagt deinem Gehör, wo das Zuhause ist. Dann erklingt ein Ton. Nenne seine Stufe in der Tonleiter. Dieses Hören nimmst du in echte Musik mit: nicht „eine große Sexte“, sondern „dieser Ton ist La, und er will hinunter zu Sol“.',

  // ── Before a run ──
  prompt:
    'Eine Kadenz legt die Tonart fest, dann erklingt ein Ton. Nenne seine Stufe.',
  singNote:
    'Mit dem Mikrofon antwortest du allein nach Gehör (keine Felder für Glückstreffer), und die App misst, wie sauber jeder Ton ist. Die Oktave ist egal: Sing oder spiel die Stufe dort, wo es für dich bequem ist.',
  micWaiting: 'Warten auf das Mikrofon\u00a0…',
  useTap: 'Stattdessen mit Tippen antworten',

  // ── The answer is due, said over the stage ──
  question: 'Welche Stufe war das?',
  sing: 'Sing oder spiel die Stufe, die du gehört hast\u00a0…',
  unclear: 'Das war nicht deutlich zu hören. Noch mal, lauter und stabiler.',
  listening: 'Die App wartet auf deinen Ton',
  mic: select({
    key: 'Die Tonart',
    note: 'Der Ton',
    answer: 'Das Mikrofon hört zu',
    verdict: 'Weiter',
  }),

  // ── The verdict ──
  rightInTune: 'Ja. {degree}, genau auf dem Ton.',
  rightOff: select({
    sharp: 'Ja. {degree}, {cents}\u00a0¢ zu hoch.',
    flat: 'Ja. {degree}, {cents}\u00a0¢ zu tief.',
  }),
  wrong: 'Das war {degree}. Hör, wie der Ton nach Hause findet.',
  skipped:
    'Nicht klar zu hören. Das war {degree}. Frage übersprungen, Wertung unverändert.',

  // ── The room's header: `Wertungsrunde · gesungen` ──
  answersBy: select({ mic: 'gesungen', tap: 'mit Tippen' }),

  // ── The plate after a run ──
  voiceRating: 'Wertung der Stimme',
  voiceRatingSet: 'Wertung der Stimme in dieser Auswahl',
  markRight: 'Stufe {degree}',
  markSkipped: 'Stufe {degree} (übersprungen)',
  markMissed: 'Stufe {degree} (deine Antwort: {pick})',
  skippedCount: plural({
    one: '{n} übersprungen (unklar)',
    other: '{n} übersprungen (unklar)',
  }),
  voiceOff:
    'Bei richtigen Antworten liegt deine Stimme meist {cents}\u00a0¢ neben dem Ton',
  earWithVoice: 'Gehör und Stimme kommen gemeinsam voran.',
  earLeads:
    'Dein Gehör (mit Tippen {ear}) ist deiner Stimme (gesungen {voice}) voraus. Das Hören ist da; jetzt übe das Singen.',
  voiceLeads:
    'Deine Stimme (gesungen {voice}) ist deinem Gehör (mit Tippen {ear}) voraus. Das ist selten, und ein paar mehr Runden mit Tippen lohnen sich.',
} satisfies Translation<HomeDrillMessages>)
