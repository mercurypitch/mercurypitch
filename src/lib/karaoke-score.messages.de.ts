// ============================================================
// The Karaoke room's score card, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// What the room keeps has its sound, so a take is an `Aufnahme` in every
// line but the grades, which are the glossary's own.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeScoreMessages } from './karaoke-score.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-score.de', {
  // ── The card ──
  title: 'Karaoke-Ergebnis',
  closeScore: 'Ergebnis schließen',
  verdict: select({
    S: 'Hervorragend',
    A: 'Starker Durchgang',
    B: 'Guter Durchgang',
    C: 'Auf gutem Weg',
    D: 'Übe weiter',
  }),
  noScore: 'Diesmal kein Ergebnis',
  noScoreWhy: select({
    song: 'Das Mikrofon hat mehr vom Song gehört als von dir. Mit Kopfhörern passiert das nicht.',
    little:
      'Das Mikrofon hat dich kaum gehört. Geh näher heran oder sing etwas länger.',
  }),
  accuracy: 'Genauigkeit der Tonhöhe',
  notesHit: 'Töne getroffen',
  inTune: 'Messpunkte sauber',
  deviation: 'mittlere Abweichung',
  preparing: 'Aufnahme wird vorbereitet',
  keep: 'In „Hör dir zu“ behalten',
  keeping: 'Aufnahme wird gespeichert',
  kept: 'In „Hör dir zu“ gespeichert',
  notNow: 'Nicht jetzt',
  close: 'Schließen',

  // ── What became of the replay ──
  // Not `Verlauf`: a course of one's voice says nothing in German, and what
  // is private here is the recordings.
  replayHeading: 'Deine privaten Aufnahmen',
  replayPreparing:
    'Deine private Mikrofonaufnahme wird auf diesem Gerät vorbereitet.',
  replayReady:
    'Die Mikrofonaufnahme ohne Effekte ist bereit. Gespeichert wird sie erst, wenn du sie behältst.',
  replayKeeping:
    'Die Aufnahme wird auf diesem Gerät in „Hör dir zu“ gespeichert.',
  replayKept:
    'In „Hör dir zu“ gespeichert. Der Song selbst wurde nicht mitgespeichert.',
  replayNotKept:
    'Die Aufnahme konnte nicht gespeichert werden. Vorübergehend ist sie aber noch verfügbar.',
  replayNoSpace: 'Auf diesem Gerät ist nicht genug Platz für die Aufnahme.',
  replayUnsupported: select({
    phone:
      'Die Wertung hat geklappt, aber auf diesem Handy gibt es keine Aufnahme zum Anhören.',
    iPad: 'Die Wertung hat geklappt, aber auf diesem iPad gibt es keine Aufnahme zum Anhören.',
    tablet:
      'Die Wertung hat geklappt, aber auf diesem Tablet gibt es keine Aufnahme zum Anhören.',
  }),
  replayNotStarted:
    'Die Mikrofonaufnahme konnte nicht gestartet werden. Gewertet wird trotzdem.',
  replayEmpty:
    'Dein Ergebnis bleibt erhalten, aber es wurde kein Ton aufgenommen. Prüfe das gewählte Mikrofon und versuch es noch mal.',
  replayUnreadable: select({
    phone:
      'Dein Ergebnis bleibt erhalten, aber die Aufnahme konnte auf diesem Handy nicht vorbereitet werden.',
    iPad: 'Dein Ergebnis bleibt erhalten, aber die Aufnahme konnte auf diesem iPad nicht vorbereitet werden.',
    tablet:
      'Dein Ergebnis bleibt erhalten, aber die Aufnahme konnte auf diesem Tablet nicht vorbereitet werden.',
  }),
  takeKept:
    'Die Aufnahme deiner Stimme ist auf diesem Gerät in „Hör dir zu“ gespeichert.',
} satisfies Translation<KaraokeScoreMessages>)
