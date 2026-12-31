// ============================================================
// Merc's lines in Leap, in German (de-DE)
// ============================================================
//
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks. The words and
// the rules are the glossary's (docs/i18n/glossary-de.md). Every size a
// leap has is feminine (`die Quinte`), so its article never changes.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:leap-merc.de', {
  // ── As the room opens (said aloud) ──
  introLedges:
    'Ich singe einen Ton und nenne einen Sprung. Sing meinen Ton, dann spring auf den anderen Felsvorsprung.',
  introLantern:
    'Jeder Ton ist ein Felsvorsprung. Sing meinen, dann spring: Die Laterne leuchtet, wenn du da bist.',
  introMatch:
    'Ich singe bei jedem Sprung beide Töne vor. Dann sing sie mir nach.',

  // ── As he calls a leap (shown only) ──
  callSong: '{leap}: Mit diesem Sprung beginnt „{song}“. Hier ist mein Ton.',
  callMatch: '{leap}: So beginnt „{song}“. Beide Töne, dann du.',
  callPlain: '{leap}. Hier ist mein Ton.',

  // ── After a leap landed (shown only) ──
  landedOn: '{note} getroffen.',
  landedLeap: 'Das war die {size}. Nächster Sprung.',
  songOpens: 'Das ist die {size}, mit der „{song}“ beginnt.',
  songLanded: 'Getroffen. „{song}“ beginnt mit diesem Sprung.',

  // ── After a missed leap (shown only): he sings his note, then the
  // target, up or down from it ──
  missedListen: select({
    up: 'Nicht ganz. Hör zu: von {from} hinauf zu {note}.',
    down: 'Nicht ganz. Hör zu: von {from} hinab zu {note}.',
  }),
  shortOf: select({
    up: 'Nicht weit genug. Hör zu: von {from} hinauf zu {note}.',
    down: 'Nicht weit genug. Hör zu: von {from} hinab zu {note}.',
  }),
  overPast: select({
    up: 'Zu weit. Hör zu: von {from} hinauf zu {note}.',
    down: 'Zu weit. Hör zu: von {from} hinab zu {note}.',
  }),
  silentLeap: select({
    up: 'Ich habe dich nicht gehört. Sing meinen Ton, dann spring. Hör zu: von {from} hinauf zu {note}.',
    down: 'Ich habe dich nicht gehört. Sing meinen Ton, dann spring. Hör zu: von {from} hinab zu {note}.',
  }),

  // ── At the result (said aloud) ──
  allLanded:
    'Jeder Sprung getroffen. Wenn es dir leichtfällt, probier das nächste Level.',
  allLandedLast: 'Jeder Sprung getroffen.',
  mostLanded:
    'Eine gute Runde. Tippe unten auf einen Sprung, um ihn noch mal zu hören.',
  someLanded: 'Hör bei jedem Sprung den Song dazu im Kopf, bevor du springst.',
  noneLearning:
    'Sprünge brauchen ein paar Runden. Auf dem Level „Einstieg“ singe ich beide Töne vor, du singst sie nach.',
  bestNew: 'Ein neuer Bestwert auf diesem Level.',
  silentRun:
    'Diesmal habe ich keine Stimme gehört. Tippe auf das Mikrofon, sobald du so weit bist.',
} satisfies Translation<LeapMercMessages>)
