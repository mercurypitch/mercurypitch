// ============================================================
// Merc's lines in Harmony, in German (de-DE)
// ============================================================
//
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks. The words and
// the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { HarmonyMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:harmony-merc.de', {
  // ── As the room opens (said aloud) ──
  introThird: 'Ich singe meine Phrase. Du singst sie eine Terz höher.',
  introLamps:
    'Meine Phrase leuchtet türkis. Deine leuchtet golden, eine Terz darüber.',
  introBoth:
    'Ich singe meine Phrase, dann deine. Dann singst du deine, eine Terz darüber.',
  introTogether:
    'Kopfhörer auf. Ich singe meine Phrase, dann singen wir sie im Duett.',
  introBothTogether:
    'Kopfhörer auf. Ich singe meine Phrase, dann deine. Dann singen wir beide im Duett.',

  // ── Before each line (shown only) ──
  callFirst: 'Zuerst meine Phrase. Dann deine, eine Terz höher.',
  callBoth: 'Meine Phrase, dann deine. Dann singst du sie.',
  callBelow:
    'Diesmal singst du unter mir. Deine Phrase liegt eine Terz tiefer.',
  callTogether: 'Zuerst meine Phrase. Dann sing deine mit mir.',
  callBothTogether: 'Meine Phrase, dann deine. Dann sing deine mit mir.',

  // ── After a line sung in harmony (shown only) ──
  landedHarmony: 'Zweistimmig. Nächste Phrase.',
  landedThird: 'Jeder Ton eine Terz darüber.',
  landedBelow: 'Jeder Ton eine Terz darunter.',

  // ── After a missed note (shown only): he sings his note, then the
  // harmony's, the third above or below it ──
  missedListen: select({
    above: 'Nicht ganz. Hör zu: {from}, dann {note} darüber.',
    below: 'Nicht ganz. Hör zu: {from}, dann {note} darunter.',
  }),
  shortOf: select({
    above: 'Nicht weit genug. Hör zu: {from}, dann {note} darüber.',
    below: 'Nicht weit genug. Hör zu: {from}, dann {note} darunter.',
  }),
  overPast: select({
    above: 'Zu weit. Hör zu: {from}, dann {note} darüber.',
    below: 'Zu weit. Hör zu: {from}, dann {note} darunter.',
  }),
  silentLine: select({
    above:
      'Den Ton habe ich nicht gehört. Hör zu: {from}, dann {note} darüber.',
    below:
      'Den Ton habe ich nicht gehört. Hör zu: {from}, dann {note} darunter.',
  }),

  // ── At the result (said aloud) ──
  allHarmony:
    'Jede Phrase zweistimmig. Wenn es dir leichtfällt, probier das nächste Level.',
  allHarmonyLast: 'Jede Phrase zweistimmig.',
  mostHarmony:
    'Eine gute Runde. Tippe auf eine Phrase, um sie zweistimmig zu hören.',
  someHarmony: 'Hör meinen Ton, dann finde die Terz dazu, bevor du singst.',
  noneLearning:
    'Das braucht ein paar Runden. Auf dem Level „Einstieg“ singe ich dir deine Phrase vor.',
  bestNew: 'Ein neuer Bestwert auf diesem Level.',
  silentRun:
    'Diesmal habe ich keine Stimme gehört. Tippe auf das Mikrofon, sobald du so weit bist.',
} satisfies Translation<HarmonyMercMessages>)
