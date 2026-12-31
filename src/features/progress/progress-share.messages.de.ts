// ============================================================
// Sharing a moment, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// The words under a figure are captions, so they start with a capital.
// `Früherer Bestwert` is what the page's own tile says, where `Früherer
// vergleichbarer Bestwert` would need a third line.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressShareMessages } from './progress-share.messages'

export const MESSAGES = registerCatalog('i18n:progress-share.de', {
  // ── The sheet, from the top ──
  studio: 'Fortschritt teilen',
  title: 'Gib einem Moment eine Form, die bleibt.',
  close: '„Fortschritt teilen“ schließen',
  intro:
    'Aus den echten Daten deiner Übersicht entsteht eine Karte von Mercury Pitch. Prüfe jede Angabe darauf, bevor etwas dieses Gerät verlässt.',
  preview: 'Vorschau der Karte',
  previewDrawing: 'Deine Karte wird aufgedeckt\u00a0…',
  previewFailed:
    'Die Vorschau der Karte konnte nicht vorbereitet werden. An deinen gespeicherten Runden hat sich nichts geändert.',
  previewAgain: 'Vorschau noch mal laden',
  previewSize: 'Genaue Vorschau des PNG · {width} × {height}',

  // ── The shape ──
  frames: 'Format wählen',
  frame: select({ feed: 'Beitrag', story: 'Story', square: 'Quadrat' }),
  frameUse: select({
    feed: 'Empfohlen',
    story: 'Vollbild',
    square: 'Passt überall',
  }),

  // ── What the card says ──
  evidence: 'Unveränderliche Daten',
  includes: 'Was auf der Karte steht',
  review: 'Zum Prüfen',
  period: 'Zeitraum',
  trace: 'Tonhöhenlinie',

  // ── The singer's name ──
  handle: 'Meinen Benutzernamen hinzufügen',
  handleOff:
    'Er erscheint erst auf der Karte, wenn du das einschaltest. Dein Name bleibt privat.',
  handleField: 'Benutzername auf der Karte',
  handleExample: '@deinname',

  // ── The foot of the sheet ──
  delivery:
    'Es öffnet sich das Teilen-Menü, wenn es verfügbar ist. Sonst wird ein PNG gespeichert.',
  generating: 'Die Karte wird in voller Auflösung erstellt\u00a0…',
  notNow: 'Nicht jetzt',
  send: select({
    ready: 'Erstellen und teilen',
    generating: 'Karte wird erstellt\u00a0…',
    shared: 'Noch mal teilen',
    downloaded: 'Noch mal herunterladen',
    dismissed: 'Noch mal versuchen',
    failed: 'Noch mal versuchen',
  }),

  // ── The card's figures ──
  score: 'Ergebnis',
  challengeScore: 'Ergebnis der Challenge',
  returnScore: 'Ergebnis nach der Pause',
  pitchAccuracy: 'Genauigkeit der Tonhöhe',
  notesHit: 'Töne getroffen',
  practiceSource: 'Art der Runde',
  milestone: 'Erreichter Meilenstein',
  badgeTier: 'Stufe des Abzeichens',
  tier: select({
    bronze: 'Bronze',
    silver: 'Silber',
    gold: 'Gold',
    platinum: 'Platin',
  }),
  best: 'Neuer vergleichbarer Bestwert',
  previousBest: 'Früherer Bestwert',
  pointsOver: plural({
    one: 'Punkt über dem früheren Bestwert',
    other: 'Punkte über dem früheren Bestwert',
  }),
  rangeChange: 'Veränderung des Stimmumfangs',
  accuracyChange: 'Veränderung der Genauigkeit',
  steadinessChange: 'Veränderung der Stabilität',
  semitones: plural({ one: '{n}\u00a0HT', other: '{n}\u00a0HT' }),
  points: plural({ one: '{n}\u00a0Pkt.', other: '{n}\u00a0Pkt.' }),
  voiceprints: plural({
    one: 'Gemessener Stimmabdruck',
    other: 'Gemessene Stimmabdrücke',
  }),
  range: 'Gemessener Stimmumfang',
  accuracy: 'Genauigkeit',
  steadiness: 'Stabilität',
  streakDays: plural({
    one: 'Tag der aktuellen Serie',
    other: 'Tage der aktuellen Serie',
  }),
  weekAttempts: plural({
    one: 'Runde in den letzten 7\u00a0Tagen',
    other: 'Runden in den letzten 7\u00a0Tagen',
  }),
  longestStreak: plural({
    one: 'Tag der längsten erfassten Serie',
    other: 'Tage der längsten erfassten Serie',
  }),
  longestLoaded: plural({
    one: 'Tag, längste Serie in letzter Zeit',
    other: 'Tage, längste Serie in letzter Zeit',
  }),
  daysAway: plural({
    one: 'Tag zwischen zwei Runden',
    other: 'Tage zwischen zwei Runden',
  }),
  league: 'Liga',
  leagueRank: 'Platz in dieser Woche',
  leaguePoints: plural({
    one: 'Punkt in der Liga',
    other: 'Punkte in der Liga',
  }),

  // ── The caption and the date ──
  contour: select({
    weekly: 'Beste gespeicherte Tonhöhenlinie für diesen Versuch bei Legend',
    challenge: 'Beste gespeicherte Tonhöhenlinie für diese Challenge',
  }),
  dates: '{first} bis {latest}',
} satisfies Translation<ProgressShareMessages>)
