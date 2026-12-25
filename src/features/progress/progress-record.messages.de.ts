// ============================================================
// The Progress record, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// The name of a run may hold a colon of its own ("Übung: Langer Ton"), so
// it stands in quotation marks and never after a colon. A short date ends in
// a full stop ("3. Aug."), so no sentence ends in one.
//
// `daysCounted` and `achievementsOf` are written in the dative, which is
// what the sentences that hold them need: "an 3 aktiven Tagen", "2 von 59
// Erfolgen".

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressRecordMessages } from './progress-record.messages'

export const MESSAGES = registerCatalog('i18n:progress-record.de', {
  // ── The moment ──
  momentKind: select({
    'personal-best': 'Bestwert',
    'voiceprint-growth': 'Stimmabdruck',
    'voiceprint-reading': 'Stimmabdruck',
    'latest-attempt': 'Zuletzt geübt',
    milestone: 'Meilenstein',
    consistency: 'Beständigkeit',
    challenge: 'Challenge',
    return: 'Rückkehr',
    empty: 'Erster Messwert',
  }),
  momentMilestone: '„{name}“ gehört jetzt zu deiner Übersicht.',
  momentBest: 'Neuer Bestwert bei „{name}“ im direkten Vergleich.',
  momentBestUnnamed: 'Neuer Bestwert in dieser Runde im direkten Vergleich.',
  momentVoiceMoved: 'Dein Stimmabdruck hat neue Messwerte.',
  momentVoiceSaved: 'Dein Stimmabdruck ist gespeichert.',
  momentVoiceTwin: 'Dein Stimmumfang ist wie der von {singer}.',
  momentStreak: plural({
    one: 'Du hast an {n} Tag geübt.',
    other: 'Du hast {n} Tage in Folge geübt.',
  }),
  momentStreakUncounted: 'Dein Rhythmus beim Üben hält an.',
  momentCompleted: 'Du hast eine Runde „{name}“ beendet.',
  momentCompletedChallenge: 'Du hast eine Challenge zu Ende gesungen.',
  momentCompletedLatest: 'Du hast deine neueste Runde beendet.',
  momentReturn: 'Du hast wieder zum Üben gefunden.',
  momentEmpty: 'Hier beginnt dein nächster Moment.',
  momentLoaded: 'Aus der geladenen Übersicht',
  momentReason: select({
    milestone:
      'Das ist die zuletzt erhaltene Auszeichnung in der geladenen Übersicht.',
    'personal-best':
      'Dieses Ergebnis ist besser als das einer früheren Runde mit derselben Übung oder demselben Song.',
    'voiceprint-growth':
      'Dein erster und dein neuester gespeicherter Stimmabdruck lassen sich vergleichen, und mindestens ein Messwert hat sich genug verändert, um hier zu erscheinen.',
    'voiceprint-reading':
      'Dein gespeicherter Stimmabdruck ist bisher die einzige Messung, und es ist noch keine Runde erfasst.',
    consistency:
      'Deine aktuelle Serie ist das deutlichste Zeichen von Beständigkeit.',
    challenge:
      'Das ist die zuletzt erfasste Challenge oder der zuletzt erfasste Legend-Versuch.',
    'challenge-traced':
      'Das ist die zuletzt erfasste Challenge oder der zuletzt erfasste Legend-Versuch, mit der dabei gespeicherten Tonhöhenlinie.',
    return:
      'Das ist die erste erfasste Runde nach einer Pause von mindestens sieben Tagen.',
    'latest-attempt':
      'Kein anderer Moment der letzten Zeit war stärker als deine neueste Runde.',
    empty: 'Sing eine gewertete Runde zu Ende, um deine Übersicht zu beginnen.',
  }),
  momentBasis: select({
    dates: 'Beruht auf den gespeicherten Tagen, an denen du geübt hast.',
    voiceprint: 'Beruht auf deinem gespeicherten Stimmabdruck.',
    practice: 'Beruht auf den Daten, die hier zu deinen Runden vorliegen.',
    none: 'Noch kein gewertetes Ergebnis.',
  }),

  // ── A figure's words ──
  earnedMark: 'Erhaltene Auszeichnung',
  currentScore: 'Aktuelles Ergebnis',
  // `Früherer vergleichbarer Bestwert` takes three lines, and the moment it
  // stands in says `im direkten Vergleich`.
  previousBest: 'Früherer Bestwert',
  difference: 'Unterschied',
  latestRange: 'Zuletzt gemessener Stimmumfang',
  latestAccuracy: 'Genauigkeit zuletzt',
  latestSteadiness: 'Stabilität zuletzt',
  currentStreak: 'Aktuelle Serie',
  activeWeeks: 'Aktive Wochen',
  recordedAttempts: 'Erfasste Runden',
  recordedScore: 'Erfasstes Ergebnis',
  practiceKind: 'Art der Runde',
  timeAway: 'Pause',
  recordedOn: 'Erfasst',
  activeDays: 'Aktive Tage',
  scoredAttempts: 'Gewertete Runden',
  practiceKinds: 'Arten von Runden',
  measuredRange: 'Gemessener Stimmumfang',
  measuredSpan: 'Gemessene Spanne',
  accuracy: 'Genauigkeit',
  steadiness: 'Stabilität',

  markKind: select({ badge: 'Abzeichen', achievement: 'Erfolg' }),
  days: plural({ one: '{n} Tag', other: '{n} Tage' }),
  semitones: plural({ one: '{n} Halbton', other: '{n} Halbtöne' }),
  scorePoints: plural({ one: '{n} Punkt', other: '{n} Punkte' }),

  // ── The weeks ──
  weekRange: '{start} bis {end}',
  weekDays: plural({ one: '{n} aktiver Tag', other: '{n} aktive Tage' }),
  weekAttempts: plural({ one: '{n} Runde', other: '{n} Runden' }),
  // `an diesen Tagen`, because `diese Woche` would be the one that is running,
  // and one of the thirteen is.
  weekNotLoaded:
    'Im geladenen Verlauf steht zu diesen Tagen keine gewertete Runde.',
  weekQuiet: 'An diesen Tagen wurde keine gewertete Runde erfasst.',
  attemptsAcross: '{attempts} an {days}.',
  attemptsCounted: plural({
    one: '{n} gewertete Runde',
    other: '{n} gewertete Runden',
  }),
  daysCounted: plural({
    one: '{n} aktiven Tag',
    other: '{n} aktiven Tagen',
  }),

  // ── The rhythm: all thirteen weeks together ──
  rhythmQuiet: 'Die letzten 13 Wochen sind noch leer.',
  rhythmWeeks: plural({
    one: '{n} von 13 Wochen aktiv.',
    other: '{n} von 13 Wochen aktiv.',
  }),
  rhythmBegin:
    'Beende eine gewertete Runde, um in diesem Zeitraum die erste Spur zu hinterlassen.',
  rhythmTrace: 'Gewertete Runden pro Woche',

  // ── A skill thread: one exercise's or one song's scores over time ──
  threadEarlier: '{name} (früheres Wertungssystem)',
  threadSetup: '{kind} · gleiche Einstellungen',
  threadScore: 'Ergebnis',
  threadAbove: plural({
    one: 'Das neueste Ergebnis liegt {n} Punkt über dem früheren vergleichbaren Bestwert.',
    other:
      'Das neueste Ergebnis liegt {n} Punkte über dem früheren vergleichbaren Bestwert.',
  }),
  threadAttempts: plural({
    one: 'Für dieselbe Übung oder denselben Song wurde {n} gewertete Runde erfasst.',
    other:
      'Für dieselbe Übung oder denselben Song wurden {n} gewertete Runden erfasst.',
  }),

  // ── The voice: the latest voiceprint ──
  voiceNoneTitle: 'Miss deine Stimme, um dieses Kapitel zu beginnen.',
  voiceNone: 'Kein Stimmabdruck gespeichert',
  voiceNoneText:
    'Mit einer gespeicherten Messung aus Voice Mirror können hier Stimmumfang, Genauigkeit und Stabilität neben deinem Verlauf stehen.',
  voiceTitle: 'Dein zuletzt gemessener Stimmabdruck.',
  voiceTwinTitle:
    'Dein neuester Stimmabdruck überschneidet sich mit dem Stimmumfang von {singer}.',
  voiceMapped: 'Gemessen am {date}',
  voiceMappedUndated: 'Datum der Messung unbekannt',
  voiceText:
    'Dieses Kapitel zeigt nur die neueste gespeicherte Messung. Jeder Messwert steht für sich: Ein Gesamtergebnis für die Stimme gibt es nicht.',

  // ── The practice paths: the kinds of practice there have been ──
  // The noun first, as `pathLastAct` ends in the same words.
  pathAct: select({
    song_completed: 'Karaoke-Auftritte',
    playlist_created: 'Playlists erstellt',
    playlist_completed: 'Playlists durchgesungen',
    stems_separated: 'Songs getrennt',
    melody_created: 'Melodien erstellt',
    ascent_week_completed: 'Wochen „Anstieg“',
    karaoke_scored: 'Karaoke-Runden gewertet',
  }),
  pathDays: plural({
    one: '{n} aktiver Tag in diesen 13 Wochen',
    other: '{n} aktive Tage in diesen 13 Wochen',
  }),
  pathOverall: '{count} · insgesamt erfasst',
  pathAtLeast: 'Mindestens {count} im geladenen Verlauf deines Kontos',
  countPerformances: plural({
    one: '{n} erfasster Auftritt',
    other: '{n} erfasste Auftritte',
  }),
  countPlaylists: plural({
    one: '{n} erstellte Playlist',
    other: '{n} erstellte Playlists',
  }),
  countPlaylistsCompleted: plural({
    one: '{n} durchgesungene Playlist',
    other: '{n} durchgesungene Playlists',
  }),
  // Songs, not separations: `Trennungen` alone are couples'.
  countStems: plural({
    one: '{n} getrennter Song',
    other: '{n} getrennte Songs',
  }),
  countMelodies: plural({
    one: '{n} erstellte Melodie',
    other: '{n} erstellte Melodien',
  }),
  countAscentWeeks: plural({
    one: '{n} geschaffte Woche',
    other: '{n} geschaffte Wochen',
  }),
  countKaraokeRuns: plural({
    one: '{n} gewertete Runde',
    other: '{n} gewertete Runden',
  }),
  pathsCover: select({
    none: 'In diesen 13 Wochen gibt es keine gewertete Runde, und auch im Konto ist kein Vorgang erfasst.',
    runs: 'Die gewerteten Übungswege umfassen die letzten 13 Wochen.',
    acts: 'Von den Vorgängen im Konto steht hier die Summe; einen gewerteten Übungsweg gibt es in diesen 13 Wochen nicht.',
    'acts-loaded':
      'Von den Vorgängen im Konto steht hier die Mindestzahl aus dem geladenen Verlauf; einen gewerteten Übungsweg gibt es in diesen 13 Wochen nicht.',
    both: 'Die gewerteten Übungswege umfassen 13 Wochen; von den Vorgängen im Konto steht hier die Summe.',
    'both-loaded':
      'Die gewerteten Übungswege umfassen 13 Wochen; von den Vorgängen im Konto steht hier die Mindestzahl aus dem geladenen Verlauf.',
  }),
  pathLastAct: select({
    song_completed: 'Zuletzt in deinem Konto: Karaoke-Auftritte.',
    playlist_created: 'Zuletzt in deinem Konto: Playlists erstellt.',
    playlist_completed: 'Zuletzt in deinem Konto: Playlists durchgesungen.',
    stems_separated: 'Zuletzt in deinem Konto: Songs getrennt.',
    melody_created: 'Zuletzt in deinem Konto: Melodien erstellt.',
    ascent_week_completed: 'Zuletzt in deinem Konto: Wochen „Anstieg“.',
    karaoke_scored: 'Zuletzt in deinem Konto: Karaoke-Runden gewertet.',
  }),
  pathLastDay: select({
    practice: 'An deinem letzten aktiven Tag hast du gesungen.',
    exercise: 'An deinem letzten aktiven Tag hast du Übungen gemacht.',
    challenge: 'An deinem letzten aktiven Tag waren Challenges dabei.',
    weekly: 'An deinem letzten aktiven Tag war ein Versuch bei Legend dabei.',
  }),

  // ── The marks: badges and achievements ──
  tier: select({
    bronze: 'Bronze',
    silver: 'Silber',
    gold: 'Gold',
    platinum: 'Platin',
  }),
  mark: select({
    badge: 'Abzeichen',
    bronze: 'Abzeichen in Bronze',
    silver: 'Abzeichen in Silber',
    gold: 'Abzeichen in Gold',
    platinum: 'Abzeichen in Platin',
    achievement: 'Erfolg',
  }),
  earned: select({ badge: 'Erhalten', achievement: 'Erhalten' }),
  earnedOn: select({
    badge: 'Erhalten am {date}',
    achievement: 'Erhalten am {date}',
  }),
  earnedUndated: 'Erhalten, Datum nicht verfügbar',
  goalPoints: plural({ one: '+{n}\u00a0Pkt.', other: '+{n}\u00a0Pkt.' }),
  shelf: select({
    beginnings: 'Erste Schritte',
    building: 'Auf dem Weg',
    mastery: 'Könnerschaft',
  }),
  shelfLine: select({
    beginnings:
      'Lauter erste Male. Die meisten davon fallen in deine erste Woche.',
    building:
      'Der Wochenrhythmus: In den meisten Wochen sollte hier ein Erfolg dazukommen.',
    mastery: 'Der lange Weg. Monate, nicht Wochen.',
  }),
  cabinetNone: 'Es sind noch keine Abzeichen und Erfolge festgelegt.',
  cabinetEarned: '{badges} und {achievements} erhalten.',
  cabinetEarnedUnderWay: plural({
    one: '{badges} und {achievements} erhalten, {n} angefangen.',
    other: '{badges} und {achievements} erhalten, {n} angefangen.',
  }),
  badgesOf: plural({
    one: '{earned} von {n} Abzeichen',
    other: '{earned} von {n} Abzeichen',
  }),
  achievementsOf: plural({
    one: '{earned} von {n} Erfolg',
    other: '{earned} von {n} Erfolgen',
  }),

  // ── The league's card ──
  leagueRankOf: ordinal({ other: 'Platz {n} von {size}' }),
  leagueRank: ordinal({ other: 'Platz {n}' }),
  leaguePoints: plural({ one: '{n} Punkt', other: '{n} Punkte' }),
  leagueStanding: 'Stand verfügbar',
  leagueZone: select({
    promote: 'Aufstiegszone',
    demote: 'Abstiegszone',
    hold: 'Mittelfeld',
  }),
  leagueWeek: 'Woche vom {date}',
  leagueWeekUndated: 'Aktuelle Woche',

  // ── The history: one row a run ──
  historyCount: plural({
    one: 'Aus diesen 13 Wochen ist {n} gewertete Runde verfügbar.',
    other: 'Aus diesen 13 Wochen sind {n} gewertete Runden verfügbar.',
  }),
  historyAll: 'Alle',
  runScore: 'Ergebnis {percent}',
  runAccuracy: 'Genauigkeit {percent}',
  runNotes: plural({
    one: '{hit}\u00a0von\u00a0{n}\u00a0Ton',
    other: '{hit}\u00a0von\u00a0{n}\u00a0Tönen',
  }),
  runSeconds: plural({
    one: '{n}\u00a0s gemessen',
    other: '{n}\u00a0s gemessen',
  }),
  runMinutes: plural({
    one: '{n}\u00a0min gemessen',
    other: '{n}\u00a0min gemessen',
  }),
  runMinutesSeconds: plural({
    one: '{n}\u00a0min {seconds}\u00a0s gemessen',
    other: '{n}\u00a0min {seconds}\u00a0s gemessen',
  }),
  runBest: 'Vergleichbarer Bestwert',
  runUndated: 'Datum nicht verfügbar',
  runScored: 'Gewertete Runde',
  runComparable: 'Runde mit vergleichbaren Daten',
  runNotComparable: 'Diese ältere Runde lässt sich nicht direkt vergleichen',
  runReady: 'Bereit für den direkten Vergleich',

  // ── Where the record is kept ──
  accountHistory: 'Verlauf deines Kontos',
  onThisDevice: 'Auf diesem Gerät',
  accountProgress: 'Fortschritt in deinem Konto',
  coverageUnknown:
    'Es ist nicht bekannt, welcher Teil deines Fortschritts hier steht.',
  coverageEarlier:
    'Außerhalb des geladenen Verlaufs kann es ältere Einträge geben.',

  // ── The period ──
  periodLabel: 'Letzte 13 Wochen',
  periodContext: 'Gewertetes Singen',
  periodOption: '13 Wochen',

  // ── Where a tap leads ──
  open: select({
    singing: 'Singen öffnen',
    exercises: 'Übungen öffnen',
    challenges: 'Challenges öffnen',
    karaoke: 'Karaoke öffnen',
    compose: 'Komponieren öffnen',
    ascent: 'Anstieg öffnen',
    analysis: 'Analyse öffnen',
    leaderboard: 'Bestenliste öffnen',
  }),
  startExercise: 'Übung starten',
  exploreConstellation: 'Sternbild erkunden',
  mapVoiceAgain: 'Meine Stimme neu messen',
  keepWithAccount: 'Fortschritt in einem Konto speichern',
} satisfies Translation<ProgressRecordMessages>)
