// ============================================================
// Merc's lines in Long note, in German (de-DE)
// ============================================================
//
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks. The words and
// the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:long-note-merc.de', {
  // ── As the room opens, and after a take is stopped (said aloud) ──
  introBreathe: 'Atme ein, dann halte deinen Ton.',
  introEasy: 'Halte deinen Ton, solange es sich bequem anfühlt.',
  introFills: 'Halte deinen Ton. Das Licht steigt, solange du darauf bleibst.',
  anyEasy: 'Sing einen Ton, der dir bequem liegt. Ich finde ihn.',
  anyFollow: 'Fang auf einem bequemen Ton an. Ich folge dir.',

  // ── While the mic listens for the note ──
  listenReady: 'Sobald du so weit bist. Ich höre zu.',
  listenBreathe: 'Atme ein, dann sing {note}.',

  // ── In the chip while the note is held ──
  lockHold: 'Auf {note}. Halte ihn genau da.',
  lockRight: 'Genau auf {note}.',
  foundHold: 'Ich habe ihn: {note}. Jetzt halte ihn.',
  foundThere: 'Also {note}. Halte ihn genau da.',
  steadyKeep: 'Stabil. Halte ihn genau so.',
  steadyNice: 'Schön stabil.',
  sharpTouch: 'Etwas zu hoch. Geh ein klein wenig tiefer.',
  sharpEase: 'Zu hoch. Geh sanft tiefer.',
  flatTouch: 'Etwas zu tief. Geh ein klein wenig höher.',
  flatLift: 'Zu tief. Geh etwas höher.',
  breakOff: 'Neben dem Ton. Finde {note} wieder.',
  fullKeepGoing: '12 Sekunden, halb voll. Halte bis ganz oben.',
  fullHalfway: 'Die Hälfte hast du. Bleib dran bis ganz oben.',
  topSteady: 'Stabil. Das Licht steigt nach oben.',
  topRising: 'Schön stabil. Das Licht steigt nach oben.',
  topFilling: 'Auf dem Ton. Das Licht steigt nach oben.',
  topStay: 'Immer noch auf dem Ton. Das Licht steigt.',
  topSteadier: 'Bis oben braucht es einen stabileren Ton.',
  topStill: 'Auf dem Ton. Halte ihn stabiler für ganz oben.',
  brimLetGo: 'Voll bis oben. Jetzt kannst du loslassen.',
  brimGo: 'Voll bis zum Rand. Lass los, wann du willst.',

  // ── After the take ──
  bestNote: 'Neuer Bestwert auf {note}!',
  bestLongest: 'Das ist dein bisher längstes {note}.',
  resultAgain: 'Schön gehalten. Noch mal?',
  resultTwelve:
    'Schön gehalten. 12 Sekunden auf dem Ton füllen die Laterne halb.',
  resultLonger:
    'Über 12 Sekunden auf {note}. Halte noch länger, bis das Licht ganz oben ist.',
  resultHoldLonger:
    'Halte {note} länger, dann füllt sich die Laterne bis oben.',
  resultSteadier:
    'Über 12 Sekunden auf {note}. Ein stabilerer Ton füllt die Laterne bis oben.',
  resultStiller: 'Halte {note} stabiler, dann steigt das Licht höher.',
  resultBrimOn: 'Voll bis zum Rand auf {note}.',
  resultTop: 'Du hast die Laterne auf {note} bis oben gefüllt.',
  missedHear:
    'Tippe auf {note} und hör dir den Ton an, dann versuch es noch mal.',
  missedNever:
    'Nicht ganz auf {note}. Hör dir den Ton an, dann versuch es noch mal.',
  againFresh: 'Derselbe Ton, ein neuer Atemzug.',
  againTwo: 'Zweite Runde. Atme erst ein.',

  // ── At rest ──
  sleepWake: 'Sing {note}, um mich zu wecken.',
  sleepAny: 'Sing irgendeinen Ton, um mich zu wecken.',
  restQuiet:
    'Eine Minute lang keine Stimme, deshalb ist das Mikrofon aus. Tippe darauf, um zu singen.',
  restAgain:
    'Nach einer Minute ohne Stimme ist das Mikrofon aus. Tippe darauf, um noch mal anzufangen.',
  leftStopped:
    'Der Ton brach ab, als du die App verlassen hast. Tippe auf das Mikrofon, um noch mal anzufangen.',
} satisfies Translation<LongNoteMercMessages>)
