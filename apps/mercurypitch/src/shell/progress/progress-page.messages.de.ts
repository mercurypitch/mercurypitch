// ============================================================
// The phone's Progress page, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// `{dates}` may end in an abbreviated month, which has a full stop of its
// own: "3. Aug. bis 9. Aug.". So a week's bar puts its dates in parentheses,
// and no sentence ends in one.
//
// The thirteen weeks end with the one that is running, so a week's sheet
// says neither `diese Woche`, which is wrong of twelve of them, nor `jene
// Woche`, which is wrong of the last.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ProgressPageMessages } from './progress-page.messages'

export const MESSAGES = registerCatalog('i18n:progress-page.de', {
  // ── The top of the page ──
  whatCounts: 'Was zählt',
  share: 'Fortschritt teilen',
  period: 'Zeitraum des Fortschritts',

  // ── The moments: the card at the top ──
  moments: 'Momente',
  carousel: 'Karussell',
  slide: 'Karte',
  chooseMoment: 'Moment wählen',
  momentDot: plural({
    one: 'Moment {index} von {n}: {title}',
    other: 'Moment {index} von {n}: {title}',
  }),
  shareMoment: 'Diesen Moment teilen',

  // ── The rhythm: the last weeks, a bar each ──
  rhythm: 'Rhythmus',
  tapAWeek: 'Tippe auf eine Woche',
  weeksTrace: 'Was du geübt hast, Woche für Woche',
  milestonePin: 'Woche mit neuem Meilenstein',

  weekBar: plural({
    one: 'Woche {index} von {n} ({dates}).',
    other: 'Woche {index} von {n} ({dates}).',
  }),
  weekKinds: '{kinds}.',
  weekNoKinds: 'Keine Art von Runde erfasst.',
  weekLoaded: 'Nur aus dem geladenen Verlauf.',
  weekMilestone: 'Meilenstein: {name}.',

  // ── A week, in the sheet its bar opens ──
  weekOf: 'Woche vom {dates}',
  week: plural({
    one: 'Woche {index} von {n}',
    other: 'Woche {index} von {n}',
  }),
  weekDays: plural({ one: 'aktiver Tag', other: 'aktive Tage' }),
  weekAttempts: plural({ one: 'Runde', other: 'Runden' }),
  weekKindsList: 'Arten von Runden an diesen Tagen',
  weekMark: 'Meilenstein: {name}',
  weekRead: 'Diese Daten stammen nur aus dem geladenen Verlauf.',

  // ── The skill threads ──
  threads: 'Entwicklung',
  likeWithLike: 'Nur Vergleichbares',
  threadsNone: 'Noch nichts zum Vergleichen.',
  threadsNoneText:
    'Wiederhole dieselbe Übung, um ein Vorher und ein Nachher zu sehen.',
  threadPoints: '{name}, {measure}',
  threadPoint: '{label}: {value}',

  // ── The voice ──
  voice: 'Deine Stimme',
  notMapped: 'Noch nicht gemessen',
  voiceNone: 'Am Anfang steht ein Stimmabdruck.',
  voiceNoneText:
    'Miss einmal deinen Stimmumfang, dann steht deine Stimme hier neben dem, was du geübt hast.',
  rangeKeys:
    'Gemessener Stimmumfang von {low} bis {high}, auf einer Klaviatur von {from} bis {to}.',
  range: '{low} bis {high}',
  closestVoice: 'Ähnlichste Stimme: {singer}',

  // ── The practice paths ──
  paths: 'Übungswege',
  // Said of a kind of run and of an act of the account: "Playlists erstellt".
  mostRecent: 'Zuletzt gemacht.',

  // ── The milestones: the badges and achievements earned ──
  milestones: 'Meilensteine',
  earnedNotEstimated: 'Erreicht, nicht geschätzt',
  marksUnread:
    'Deine Auszeichnungen sind gerade nicht verfügbar. Stell die Verbindung wieder her, um deine gespeicherten Abzeichen und Erfolge zu laden. Es wurde nichts gelöscht.',
  marksNone:
    'Hier bekommt deine erste Auszeichnung ihren Platz. Meilensteine erscheinen erst, wenn du wirklich erfüllt hast, was sie verlangen.',
  marksShelf: 'Erreichte Meilensteine',

  // ── Every badge and achievement there is, in a sheet ──
  cabinet: 'Abzeichen und Erfolge',
  cabinetUnread:
    'Stell die Verbindung wieder her, um deine Abzeichen und Erfolge zu laden. Es wurde nichts gelöscht.',
  badges: 'Abzeichen',
  achievements: 'Erfolge',
  goalCount: '{name}: {count}',

  // ── The history: one row a run ──
  history: 'Verlauf',
  filterHistory: 'Verlauf filtern',
  historyNone: 'Keine erfasste Runde passt zu diesem Filter.',
  runKind: '{kind}:',

  // ── Before there is a record, and without one ──
  opening: 'Deine Übersicht wird geöffnet.',
  emptyTitle: 'Dein Fortschritt beginnt mit einer Runde.',
  emptyText:
    'Sing eine gewertete Runde zu Ende, dann steht sie hier, nach Wochen geordnet.',
  whatCountsAsProgress: 'Was als Fortschritt zählt',
  failedTitle: 'Dein gespeicherter Fortschritt ist noch genau da, wo er war.',
  failedText: 'Öffne „Fortschritt“ noch mal.',
  tryAgain: 'Noch mal versuchen',
  partTitle: 'Einige neue Daten konnten nicht geladen werden.',
  partText: 'Du siehst den letzten verfügbaren Stand.',
  retry: 'Noch mal',
} satisfies Translation<ProgressPageMessages>)
