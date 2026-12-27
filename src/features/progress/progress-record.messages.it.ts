// ============================================================
// The Progress record, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// The name of a run may hold a colon of its own ("Sfida: Salto d’ottava"), so
// it stands in quotation marks and never after a colon.
//
// A run is a `sessione`, and one that has a score a `sessione con un
// punteggio`. Of two numbers the total picks the plural form, so the noun
// comes first, with a colon.

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressRecordMessages } from './progress-record.messages'

export const MESSAGES = registerCatalog('i18n:progress-record.it', {
  // ── The moment ──
  momentKind: select({
    'personal-best': 'Nuovo record',
    'voiceprint-growth': 'Impronta vocale',
    'voiceprint-reading': 'Impronta vocale',
    'latest-attempt': 'Ultima sessione',
    milestone: 'Traguardo',
    consistency: 'Costanza',
    challenge: 'Sfida',
    return: 'Di nuovo qui',
    empty: 'Primo risultato',
  }),
  momentMilestone: '“{name}” ora fa parte dei tuoi\u00a0progressi.',
  momentBest: 'Nuovo record su “{name}”, a parità di\u00a0condizioni.',
  momentBestUnnamed:
    'Questa sessione batte il tuo record a parità di\u00a0condizioni.',
  momentVoiceMoved: 'La tua impronta vocale ha nuovi\u00a0risultati.',
  momentVoiceSaved: 'La tua impronta vocale è stata\u00a0conservata.',
  momentVoiceTwin: 'La tua voce gemella: {singer}.',
  momentStreak: plural({
    one: 'Hai una serie di {n}\u00a0giorno di\u00a0pratica.',
    many: 'Hai una serie di {n}\u00a0di giorni di\u00a0pratica.',
    other: 'Hai una serie di {n}\u00a0giorni di\u00a0pratica.',
  }),
  momentStreakUncounted: 'La tua serie è ancora in\u00a0corso.',
  momentCompleted: 'Hai completato “{name}”.',
  momentCompletedChallenge: 'Hai completato una\u00a0sfida.',
  momentCompletedLatest: 'Hai completato la tua ultima\u00a0sessione.',
  momentReturn: 'Hai ripreso a\u00a0cantare.',
  momentEmpty: 'Il tuo prossimo momento comincia\u00a0qui.',
  momentLoaded: 'Dalla cronologia caricata',
  momentReason: select({
    milestone:
      'È l’ultimo riconoscimento ottenuto, secondo la cronologia\u00a0caricata.',
    'personal-best':
      'Questo punteggio supera quello di una sessione precedente con lo stesso esercizio o la stessa\u00a0canzone.',
    'voiceprint-growth':
      'La prima e l’ultima impronta vocale si possono confrontare, e almeno una misura è cambiata abbastanza da comparire\u00a0qui.',
    'voiceprint-reading':
      'Per ora l’unico risultato è la tua impronta vocale: nessuna sessione è stata ancora\u00a0contata.',
    consistency:
      'La tua serie in corso è il segno di costanza più\u00a0evidente.',
    challenge:
      'È l’ultima sfida, o l’ultimo tentativo Legend, della tua\u00a0cronologia.',
    'challenge-traced':
      'È l’ultima sfida, o l’ultimo tentativo Legend, della tua cronologia, con la linea che la tua voce ha disegnato quella\u00a0volta.',
    return:
      'È la prima sessione contata dopo una pausa di almeno sette\u00a0giorni.',
    'latest-attempt':
      'Nessun altro momento recente spicca più della tua ultima sessione\u00a0completata.',
    empty:
      'Completa una sessione con un punteggio per iniziare la tua\u00a0cronologia.',
  }),
  momentBasis: select({
    dates: 'In base alle date delle tue\u00a0sessioni.',
    voiceprint: 'In base alla tua impronta\u00a0vocale.',
    practice: 'In base ai dati delle sessioni disponibili\u00a0qui.',
    none: 'Ancora nessun risultato con un\u00a0punteggio.',
  }),

  // ── A figure's words ──
  earnedMark: 'Riconoscimento ottenuto',
  currentScore: 'Punteggio attuale',
  previousBest: 'Record precedente',
  difference: 'Differenza',
  latestRange: 'Ultima estensione misurata',
  latestAccuracy: 'Ultima precisione',
  latestSteadiness: 'Ultima stabilità',
  currentStreak: 'Serie in corso',
  activeWeeks: 'Settimane attive',
  recordedAttempts: 'Sessioni contate',
  recordedScore: 'Punteggio conservato',
  practiceKind: 'Tipo di sessione',
  timeAway: 'Pausa',
  recordedOn: 'Data della sessione',
  activeDays: 'Giorni attivi',
  scoredAttempts: 'Sessioni con un\u00a0punteggio',
  practiceKinds: 'Tipi di sessione',
  measuredRange: 'Estensione misurata',
  measuredSpan: 'Ampiezza misurata',
  accuracy: 'Precisione',
  steadiness: 'Stabilità',

  markKind: select({ badge: 'Badge', achievement: 'Obiettivo' }),
  days: plural({
    one: '{n}\u00a0giorno',
    many: '{n}\u00a0di giorni',
    other: '{n}\u00a0giorni',
  }),
  // A tile's one line has 14 characters, so the form for a million leaves
  // its `di` out here. On the narrowest phone the word goes under the figure,
  // so nothing holds the two together.
  semitones: plural({
    one: '{n}\u00a0semitono',
    many: '{n} semitoni',
    other: '{n} semitoni',
  }),
  scorePoints: plural({
    one: '{n}\u00a0punto',
    many: '{n}\u00a0di punti',
    other: '{n}\u00a0punti',
  }),

  // ── The weeks ──
  weekRange: '{start}\u00a0- {end}',
  weekDays: plural({
    one: '{n}\u00a0giorno\u00a0attivo',
    many: '{n}\u00a0di giorni attivi',
    other: '{n}\u00a0giorni\u00a0attivi',
  }),
  weekAttempts: plural({
    one: '{n}\u00a0sessione',
    many: '{n}\u00a0di sessioni',
    other: '{n}\u00a0sessioni',
  }),
  // `questi 7 giorni`, because `questa settimana` would be the one that is
  // running, and only one of the thirteen is.
  weekNotLoaded:
    'Nella cronologia caricata non c’è nessuna sessione con un punteggio in questi 7\u00a0giorni.',
  weekQuiet: 'Nessuna sessione con un punteggio in questi 7\u00a0giorni.',
  // `in`, never `su`, which would make a score of it (`un punteggio su 2`).
  attemptsAcross: '{attempts} in {days}.',
  attemptsCounted: plural({
    one: '{n}\u00a0sessione con un punteggio',
    many: '{n}\u00a0di sessioni con un punteggio',
    other: '{n}\u00a0sessioni con un punteggio',
  }),
  daysCounted: plural({
    one: '{n}\u00a0giorno\u00a0attivo',
    many: '{n}\u00a0di giorni attivi',
    other: '{n}\u00a0giorni\u00a0attivi',
  }),

  // ── The rhythm: all thirteen weeks together ──
  rhythmQuiet: 'Queste 13\u00a0settimane sono ancora\u00a0vuote.',
  rhythmWeeks: plural({
    one: '{n}\u00a0settimana attiva su\u00a013.',
    many: '{n}\u00a0di settimane attive su\u00a013.',
    other: '{n}\u00a0settimane attive su\u00a013.',
  }),
  rhythmBegin:
    'Completa una sessione con un punteggio per lasciare il primo segno in questo\u00a0periodo.',
  rhythmTrace: 'Sessioni con un punteggio, settimana per settimana',

  // ── A skill thread: one exercise's or one song's scores over time ──
  threadEarlier: '{name} (vecchio calcolo del\u00a0punteggio)',
  threadSetup: '{kind} · stesse\u00a0impostazioni',
  threadScore: 'Punteggio',
  threadAbove: plural({
    one: 'L’ultimo punteggio supera il record precedente di {n}\u00a0punto, a parità di\u00a0condizioni.',
    many: 'L’ultimo punteggio supera il record precedente di {n}\u00a0di punti, a parità di\u00a0condizioni.',
    other:
      'L’ultimo punteggio supera il record precedente di {n}\u00a0punti, a parità di\u00a0condizioni.',
  }),
  threadAttempts: plural({
    one: '{n}\u00a0sessione con un punteggio per lo stesso esercizio o la stessa\u00a0canzone.',
    many: '{n}\u00a0di sessioni con un punteggio per lo stesso esercizio o la stessa\u00a0canzone.',
    other:
      '{n}\u00a0sessioni con un punteggio per lo stesso esercizio o la stessa\u00a0canzone.',
  }),

  // ── The voice: the latest voiceprint ──
  voiceNoneTitle: 'Misura la tua voce per cominciare questo\u00a0capitolo.',
  voiceNone: 'Nessuna impronta vocale',
  voiceNoneText:
    'Con un risultato di Voice\u00a0Mirror, estensione, precisione e stabilità possono comparire accanto alla tua\u00a0cronologia.',
  voiceTitle: 'La tua ultima impronta vocale\u00a0misurata.',
  // The singer's name stands after a colon, where nothing before it changes
  // with its first letter.
  voiceTwinTitle:
    'La tua voce gemella, secondo l’ultima impronta vocale: {singer}.',
  voiceMapped: 'Misurata: {date}',
  voiceMappedUndated: 'Misurata in data sconosciuta',
  voiceText:
    'Questo capitolo mostra solo l’ultimo risultato conservato. Ogni misura resta a sé: non c’è un punteggio complessivo della\u00a0voce.',

  // ── The practice paths: the kinds of practice there have been ──
  pathAct: select({
    song_completed: 'Canzoni cantate al\u00a0karaoke',
    playlist_created: 'Playlist create',
    playlist_completed: 'Playlist cantate fino alla\u00a0fine',
    stems_separated: 'Canzoni separate in voce e\u00a0base',
    melody_created: 'Melodie create',
    ascent_week_completed: 'Settimane di “Ascesa”',
    karaoke_scored: 'Sessioni di karaoke con un\u00a0punteggio',
  }),
  pathDays: plural({
    one: '{n}\u00a0giorno attivo in queste 13\u00a0settimane',
    many: '{n}\u00a0di giorni attivi in queste 13\u00a0settimane',
    other: '{n}\u00a0giorni attivi in queste 13\u00a0settimane',
  }),
  pathOverall: '{count} · in\u00a0totale',
  pathAtLeast: 'Almeno {count} nella cronologia caricata dell’account',
  countPerformances: plural({
    one: '{n}\u00a0canzone cantata',
    many: '{n}\u00a0di canzoni cantate',
    other: '{n}\u00a0canzoni cantate',
  }),
  countPlaylists: plural({
    one: '{n}\u00a0playlist creata',
    many: '{n}\u00a0di playlist create',
    other: '{n}\u00a0playlist create',
  }),
  countPlaylistsCompleted: plural({
    one: '{n}\u00a0playlist cantata fino alla\u00a0fine',
    many: '{n}\u00a0di playlist cantate fino alla\u00a0fine',
    other: '{n}\u00a0playlist cantate fino alla\u00a0fine',
  }),
  countStems: plural({
    one: '{n}\u00a0canzone separata in voce e\u00a0base',
    many: '{n}\u00a0di canzoni separate in voce e\u00a0base',
    other: '{n}\u00a0canzoni separate in voce e\u00a0base',
  }),
  countMelodies: plural({
    one: '{n}\u00a0melodia creata',
    many: '{n}\u00a0di melodie create',
    other: '{n}\u00a0melodie create',
  }),
  countAscentWeeks: plural({
    one: '{n}\u00a0settimana superata',
    many: '{n}\u00a0di settimane superate',
    other: '{n}\u00a0settimane superate',
  }),
  countKaraokeRuns: plural({
    one: '{n}\u00a0sessione con un punteggio',
    many: '{n}\u00a0di sessioni con un punteggio',
    other: '{n}\u00a0sessioni con un punteggio',
  }),
  pathsCover: select({
    none: 'Nessuna sessione con un punteggio in queste 13\u00a0settimane, e nessuna attività dell’account da\u00a0mostrare.',
    runs: 'Le attività con un punteggio riguardano le ultime 13\u00a0settimane.',
    acts: 'Per le attività dell’account vedi il totale. Nessuna attività con un punteggio in queste 13\u00a0settimane.',
    'acts-loaded':
      'Per le attività dell’account vedi il minimo trovato nella cronologia caricata. Nessuna attività con un punteggio in queste 13\u00a0settimane.',
    both: 'Le attività con un punteggio riguardano 13\u00a0settimane. Per quelle dell’account vedi il\u00a0totale.',
    'both-loaded':
      'Le attività con un punteggio riguardano 13\u00a0settimane. Per quelle dell’account vedi il minimo trovato nella cronologia\u00a0caricata.',
  }),
  pathLastAct: select({
    song_completed:
      'Ultima attività dell’account: canzoni cantate al\u00a0karaoke.',
    playlist_created: 'Ultima attività dell’account: playlist\u00a0create.',
    playlist_completed:
      'Ultima attività dell’account: playlist cantate fino alla\u00a0fine.',
    stems_separated:
      'Ultima attività dell’account: canzoni separate in voce e\u00a0base.',
    melody_created: 'Ultima attività dell’account: melodie\u00a0create.',
    ascent_week_completed:
      'Ultima attività dell’account: settimane di\u00a0“Ascesa”.',
    karaoke_scored:
      'Ultima attività dell’account: sessioni di karaoke con un\u00a0punteggio.',
  }),
  pathLastDay: select({
    practice: 'Hai cantato nel tuo ultimo giorno\u00a0attivo.',
    exercise: 'Hai fatto esercizi nel tuo ultimo giorno\u00a0attivo.',
    challenge: 'Hai affrontato sfide nel tuo ultimo giorno\u00a0attivo.',
    weekly: 'Hai fatto un tentativo Legend nel tuo ultimo giorno\u00a0attivo.',
  }),

  // ── The marks: badges and achievements ──
  tier: select({
    bronze: 'Bronzo',
    silver: 'Argento',
    gold: 'Oro',
    platinum: 'Platino',
  }),
  mark: select({
    badge: 'Badge',
    bronze: 'Badge di bronzo',
    silver: 'Badge d’argento',
    gold: 'Badge d’oro',
    platinum: 'Badge di platino',
    achievement: 'Obiettivo',
  }),
  // Both nouns are masculine, so one form serves the two.
  earned: select({ badge: 'Ottenuto', achievement: 'Raggiunto' }),
  earnedOn: select({
    badge: 'Ottenuto: {date}',
    achievement: 'Raggiunto: {date}',
  }),
  earnedUndated: 'Ottenuto, data non disponibile',
  // The sign of a unit, so the three forms are one.
  goalPoints: plural({
    one: '+{n}\u00a0pt',
    many: '+{n}\u00a0pt',
    other: '+{n}\u00a0pt',
  }),
  shelf: select({
    beginnings: 'Esordi',
    building: 'Crescita',
    mastery: 'Maestria',
  }),
  shelfLine: select({
    beginnings:
      'Prime volte. La maggior parte arriva nella tua prima\u00a0settimana.',
    building:
      'A ritmo costante: dovrebbe arrivarne uno quasi ogni\u00a0settimana.',
    mastery: 'Sulla lunga distanza: mesi, non\u00a0settimane.',
  }),
  cabinetNone: 'Non c’è ancora niente da\u00a0ottenere.',
  cabinetEarned: '{badges}. {achievements}.',
  cabinetEarnedUnderWay: plural({
    one: '{badges}. {achievements}, {n}\u00a0in\u00a0corso.',
    many: '{badges}. {achievements}, {n}\u00a0in\u00a0corso.',
    other: '{badges}. {achievements}, {n}\u00a0in\u00a0corso.',
  }),
  badgesOf: plural({
    one: 'Badge ottenuti: {earned}\u00a0su\u00a0{n}',
    many: 'Badge ottenuti: {earned}\u00a0su\u00a0{n}',
    other: 'Badge ottenuti: {earned}\u00a0su\u00a0{n}',
  }),
  achievementsOf: plural({
    one: 'Obiettivi raggiunti: {earned}\u00a0su\u00a0{n}',
    many: 'Obiettivi raggiunti: {earned}\u00a0su\u00a0{n}',
    other: 'Obiettivi raggiunti: {earned}\u00a0su\u00a0{n}',
  }),

  // ── The league's card ──
  leagueRankOf: ordinal({
    many: '{n}º\u00a0posto su\u00a0{size}',
    other: '{n}º\u00a0posto su\u00a0{size}',
  }),
  leagueRank: ordinal({ many: '{n}º\u00a0posto', other: '{n}º\u00a0posto' }),
  leaguePoints: plural({
    one: '{n}\u00a0punto',
    many: '{n}\u00a0di punti',
    other: '{n}\u00a0punti',
  }),
  leagueStanding: 'Classifica disponibile',
  leagueZone: select({
    promote: 'Zona\u00a0promozione',
    demote: 'Zona\u00a0retrocessione',
    hold: 'Resti sul tuo\u00a0gradino',
  }),
  leagueWeek: 'Inizio settimana: {date}',
  leagueWeekUndated: 'Settimana in corso',

  // ── The history: one row a run ──
  historyCount: plural({
    one: '{n}\u00a0sessione recente con un punteggio in queste 13\u00a0settimane.',
    many: '{n}\u00a0di sessioni recenti con un punteggio in queste 13\u00a0settimane.',
    other:
      '{n}\u00a0sessioni recenti con un punteggio in queste 13\u00a0settimane.',
  }),
  historyAll: 'Tutte',
  runScore: 'Punteggio:\u00a0{percent}',
  runAccuracy: 'Precisione:\u00a0{percent}',
  runNotes: plural({
    one: 'Note intonate:\u00a0{hit}\u00a0su\u00a0{n}',
    many: 'Note intonate:\u00a0{hit}\u00a0su\u00a0{n}',
    other: 'Note intonate:\u00a0{hit}\u00a0su\u00a0{n}',
  }),
  runSeconds: plural({
    one: '{n}\u00a0s\u00a0misurato',
    many: '{n}\u00a0s\u00a0misurati',
    other: '{n}\u00a0s\u00a0misurati',
  }),
  runMinutes: plural({
    one: '{n}\u00a0min\u00a0misurato',
    many: '{n}\u00a0min\u00a0misurati',
    other: '{n}\u00a0min\u00a0misurati',
  }),
  runMinutesSeconds: plural({
    one: '{n}\u00a0min\u00a0{seconds}\u00a0s\u00a0misurati',
    many: '{n}\u00a0min\u00a0{seconds}\u00a0s\u00a0misurati',
    other: '{n}\u00a0min\u00a0{seconds}\u00a0s\u00a0misurati',
  }),
  runBest: 'Record a parità di\u00a0condizioni',
  runUndated: 'Data non disponibile',
  runScored: 'Sessione con un punteggio',
  runComparable: 'Sessione confrontabile',
  runNotComparable:
    'Questa vecchia sessione non si può confrontare a parità di\u00a0condizioni',
  runReady: 'Confrontabile a parità di\u00a0condizioni',

  // ── Where the record is kept ──
  accountHistory: 'Cronologia dell’account',
  onThisDevice: 'Su questo dispositivo',
  accountProgress: 'Progressi dell’account',
  coverageUnknown:
    'Non si sa quanta parte dei tuoi progressi compare\u00a0qui.',
  coverageEarlier:
    'Possono esserci sessioni precedenti, fuori dalla cronologia\u00a0caricata.',

  // ── The period ──
  periodLabel: 'Ultime 13\u00a0settimane',
  periodContext: 'Sessioni di canto con un\u00a0punteggio',
  periodOption: '13\u00a0settimane',

  // ── Where a tap leads ──
  open: select({
    singing: 'Apri Canto',
    exercises: 'Apri Esercizi',
    challenges: 'Apri Sfide',
    karaoke: 'Apri Karaoke',
    compose: 'Apri Composizione',
    ascent: 'Apri Ascesa',
    analysis: 'Apri Analisi',
    leaderboard: 'Apri Classifica',
  }),
  startExercise: 'Inizia un esercizio',
  exploreConstellation: 'Esplora la costellazione',
  mapVoiceAgain: 'Misura di nuovo la mia voce',
  keepWithAccount: 'Conserva i miei progressi con un\u00a0account',
} satisfies Translation<ProgressRecordMessages>)
