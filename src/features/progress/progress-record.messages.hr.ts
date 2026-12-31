// ============================================================
// The Progress record, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
//
// The name of a run may hold a colon of its own ("Izazov: Skok za oktavu"),
// so it stands in quotation marks, behind `krug`.

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressRecordMessages } from './progress-record.messages'

export const MESSAGES = registerCatalog('i18n:progress-record.hr', {
  // ── The moment ──
  momentKind: select({
    'personal-best': 'Novi rekord',
    'voiceprint-growth': 'Otisak glasa',
    'voiceprint-reading': 'Otisak glasa',
    'latest-attempt': 'Zadnji krug',
    milestone: 'Dosegnut cilj',
    consistency: 'Ustrajnost',
    challenge: 'Izazov',
    return: 'Opet si tu',
    empty: 'Prvi rezultat',
  }),
  momentMilestone: '„{name}” je sada dio tvog\u00a0napretka.',
  momentBest: 'Krug „{name}” je novi rekord pod istim\u00a0uvjetima.',
  momentBestUnnamed: 'Ovaj krug je novi rekord pod istim\u00a0uvjetima.',
  momentVoiceMoved: 'Imaš novi otisak\u00a0glasa.',
  momentVoiceSaved: 'Tvoj otisak glasa je\u00a0spremljen.',
  momentVoiceTwin: 'Tvoj glas blizanac: {singer}.',
  momentStreak: plural({
    one: 'Vježbaš {n}\u00a0dan\u00a0zaredom.',
    few: 'Vježbaš {n}\u00a0dana\u00a0zaredom.',
    other: 'Vježbaš {n}\u00a0dana\u00a0zaredom.',
  }),
  momentStreakUncounted: 'Tvoj niz i\u00a0dalje\u00a0traje.',
  momentCompleted: 'Krug „{name}” je\u00a0dovršen.',
  momentCompletedChallenge: 'Izazov je\u00a0dovršen.',
  momentCompletedLatest: 'Tvoj zadnji krug je\u00a0dovršen.',
  // The chip over it says `Opet si tu`.
  momentReturn: 'Vraćaš se\u00a0pjevanju.',
  momentEmpty: 'Tvoj sljedeći trenutak počinje\u00a0ovdje.',
  momentLoaded: 'Iz učitane povijesti',
  momentReason: select({
    milestone:
      'To je zadnje osvojeno priznanje u\u00a0učitanoj\u00a0povijesti.',
    'personal-best':
      'Ovaj rezultat je bolji od ranijeg kruga iste vježbe ili\u00a0pjesme.',
    'voiceprint-growth':
      'Prvi i\u00a0zadnji spremljeni otisak glasa mogu se usporediti, a\u00a0najmanje jedna mjera se promijenila dovoljno da je vidiš\u00a0ovdje.',
    'voiceprint-reading':
      'Zasad je tu samo tvoj otisak glasa, a\u00a0nijedan krug još nije\u00a0zabilježen.',
    consistency: 'Sadašnji niz najjasnije pokazuje tvoju\u00a0ustrajnost.',
    challenge: 'To je zadnji zabilježeni izazov ili pokušaj za\u00a0Legend.',
    'challenge-traced':
      'To je zadnji zabilježeni izazov ili pokušaj za\u00a0Legend, sa spremljenom linijom tvog glasa iz tog\u00a0kruga.',
    return:
      'To je prvi zabilježeni krug nakon pauze od najmanje sedam\u00a0dana.',
    'latest-attempt':
      'Od svega nedavno zabilježenog najviše se ističe tvoj zadnji dovršeni\u00a0krug.',
    empty: 'Dovrši krug s\u00a0rezultatom i\u00a0tvoja povijest\u00a0počinje.',
  }),
  momentBasis: select({
    dates: 'Prema spremljenim datumima\u00a0vježbanja.',
    voiceprint: 'Prema tvom spremljenom otisku\u00a0glasa.',
    practice: 'Prema podacima o\u00a0krugovima koji su ovdje\u00a0dostupni.',
    none: 'Još nema nijednog\u00a0rezultata.',
  }),

  // ── A figure's words ──
  earnedMark: 'Osvojeno priznanje',
  currentScore: 'Sadašnji rezultat',
  previousBest: 'Prethodni rekord',
  difference: 'Razlika',
  latestRange: 'Zadnji izmjereni raspon',
  latestAccuracy: 'Zadnja točnost',
  latestSteadiness: 'Zadnja stabilnost',
  currentStreak: 'Sadašnji niz',
  activeWeeks: 'Aktivni tjedni',
  recordedAttempts: 'Zabilježeni krugovi',
  recordedScore: 'Zabilježeni rezultat',
  practiceKind: 'Vrsta kruga',
  timeAway: 'Pauza',
  recordedOn: 'Zabilježeno',
  activeDays: 'Aktivni dani',
  scoredAttempts: 'Krugovi s\u00a0rezultatom',
  practiceKinds: 'Vrste krugova',
  measuredRange: 'Izmjereni raspon',
  measuredSpan: 'Širina raspona',
  accuracy: 'Točnost',
  steadiness: 'Stabilnost',

  markKind: select({ badge: 'Značka', achievement: 'Postignuće' }),
  days: plural({
    one: '{n}\u00a0dan',
    few: '{n}\u00a0dana',
    other: '{n}\u00a0dana',
  }),
  // On a narrow phone the longer words go under the figure, so nothing holds
  // the two together: "19 polutonova" is wider than its tile.
  semitones: plural({
    one: '{n}\u00a0poluton',
    few: '{n} polutona',
    other: '{n} polutonova',
  }),
  scorePoints: plural({
    one: '{n}\u00a0bod',
    few: '{n} boda',
    other: '{n} bodova',
  }),

  // ── The weeks ──
  weekRange: '{start} do\u00a0{end}',
  weekDays: plural({
    one: '{n}\u00a0aktivan\u00a0dan',
    few: '{n}\u00a0aktivna\u00a0dana',
    other: '{n}\u00a0aktivnih\u00a0dana',
  }),
  weekAttempts: plural({
    one: '{n}\u00a0krug',
    few: '{n}\u00a0kruga',
    other: '{n}\u00a0krugova',
  }),
  // `ovih 7 dana`, because `ovaj tjedan` would be the one that is running,
  // and only one of the thirteen is.
  weekNotLoaded:
    'U\u00a0učitanoj povijesti nema krugova s\u00a0rezultatom za\u00a0ovih 7\u00a0dana.',
  weekQuiet: 'Nema krugova s\u00a0rezultatom u\u00a0ovih 7\u00a0dana.',
  attemptsAcross: '{attempts} u\u00a0{days}.',
  attemptsCounted: plural({
    one: '{n}\u00a0krug s\u00a0rezultatom',
    few: '{n}\u00a0kruga s\u00a0rezultatom',
    other: '{n}\u00a0krugova s\u00a0rezultatom',
  }),
  // Behind `u`, so `one` takes the case.
  daysCounted: plural({
    one: '{n}\u00a0aktivnom\u00a0danu',
    few: '{n}\u00a0aktivna\u00a0dana',
    other: '{n}\u00a0aktivnih\u00a0dana',
  }),

  // ── The rhythm: all thirteen weeks together ──
  rhythmQuiet: 'Ovih 13\u00a0tjedana je još\u00a0prazno.',
  rhythmWeeks: plural({
    one: '{n}\u00a0aktivan tjedan u\u00a0ovom\u00a0razdoblju.',
    few: '{n}\u00a0aktivna tjedna u\u00a0ovom\u00a0razdoblju.',
    other: '{n}\u00a0aktivnih tjedana u\u00a0ovom\u00a0razdoblju.',
  }),
  rhythmBegin:
    'Dovrši krug s\u00a0rezultatom i\u00a0ostavi prvi trag u\u00a0ovom\u00a0razdoblju.',
  rhythmTrace: 'Krugovi s\u00a0rezultatom, tjedan po tjedan',

  // ── A skill thread: one exercise's or one song's scores over time ──
  threadEarlier: '{name} (stari način\u00a0bodovanja)',
  threadSetup: '{kind} · iste\u00a0postavke',
  threadScore: 'Rezultat',
  threadAbove: plural({
    one: 'Zadnji rezultat je za\u00a0{n}\u00a0bod bolji od prethodnog rekorda, pod istim\u00a0uvjetima.',
    few: 'Zadnji rezultat je za\u00a0{n}\u00a0boda bolji od prethodnog rekorda, pod istim\u00a0uvjetima.',
    other:
      'Zadnji rezultat je za\u00a0{n}\u00a0bodova bolji od prethodnog rekorda, pod istim\u00a0uvjetima.',
  }),
  threadAttempts: plural({
    one: '{n}\u00a0krug s\u00a0rezultatom za istu vježbu ili\u00a0pjesmu.',
    few: '{n}\u00a0kruga s\u00a0rezultatom za istu vježbu ili\u00a0pjesmu.',
    other: '{n}\u00a0krugova s\u00a0rezultatom za istu vježbu ili\u00a0pjesmu.',
  }),

  // ── The voice: the latest voiceprint ──
  voiceNoneTitle: 'Ovo poglavlje počinje kad izmjeriš svoj\u00a0glas.',
  voiceNone: 'Nema spremljenog otiska glasa',
  voiceNoneText:
    'Kad spremiš otisak glasa, tvoj izmjereni raspon može stajati uz povijest\u00a0vježbanja.',
  voiceTitle: 'Tvoj zadnji otisak\u00a0glasa.',
  // The singer's name stands after a colon, where nothing has to agree with
  // it.
  voiceTwinTitle: 'Tvoj glas blizanac, prema zadnjem otisku glasa: {singer}.',
  voiceMapped: 'Izmjeren {date}',
  voiceMappedUndated: 'Izmjeren, datum nije poznat',
  voiceText:
    'Ovo poglavlje prikazuje samo zadnje spremljeno mjerenje. Svaka mjera stoji za sebe: ukupnog rezultata za glas\u00a0nema.',

  // ── The practice paths: the kinds of practice there have been ──
  pathAct: select({
    song_completed: 'Otpjevane karaoke\u00a0pjesme',
    playlist_created: 'Izrađene playliste',
    playlist_completed: 'Playliste otpjevane do\u00a0kraja',
    stems_separated: 'Pjesme razdvojene na vokal i\u00a0matricu',
    melody_created: 'Skladane melodije',
    ascent_week_completed: 'Tjedni vježbe\u00a0„Uspon”',
    karaoke_scored: 'Karaoke izvedbe s\u00a0rezultatom',
  }),
  pathDays: plural({
    one: '{n}\u00a0aktivan dan u\u00a0ovih 13\u00a0tjedana',
    few: '{n}\u00a0aktivna dana u\u00a0ovih 13\u00a0tjedana',
    other: '{n}\u00a0aktivnih dana u\u00a0ovih 13\u00a0tjedana',
  }),
  pathOverall: '{count} · ukupno',
  pathAtLeast: 'Najmanje {count} u\u00a0učitanoj povijesti\u00a0računa',
  countPerformances: plural({
    one: '{n}\u00a0otpjevana pjesma',
    few: '{n}\u00a0otpjevane pjesme',
    other: '{n}\u00a0otpjevanih pjesama',
  }),
  countPlaylists: plural({
    one: '{n}\u00a0izrađena playlista',
    few: '{n}\u00a0izrađene playliste',
    other: '{n}\u00a0izrađenih playlista',
  }),
  countPlaylistsCompleted: plural({
    one: '{n}\u00a0playlista otpjevana do\u00a0kraja',
    few: '{n}\u00a0playliste otpjevane do\u00a0kraja',
    other: '{n}\u00a0playlista otpjevanih do\u00a0kraja',
  }),
  countStems: plural({
    one: '{n}\u00a0razdvojena pjesma',
    few: '{n}\u00a0razdvojene pjesme',
    other: '{n}\u00a0razdvojenih pjesama',
  }),
  countMelodies: plural({
    one: '{n}\u00a0skladana melodija',
    few: '{n}\u00a0skladane melodije',
    other: '{n}\u00a0skladanih melodija',
  }),
  countAscentWeeks: plural({
    one: '{n}\u00a0svladan tjedan',
    few: '{n}\u00a0svladana tjedna',
    other: '{n}\u00a0svladanih tjedana',
  }),
  countKaraokeRuns: plural({
    one: '{n}\u00a0izvedba s\u00a0rezultatom',
    few: '{n}\u00a0izvedbe s\u00a0rezultatom',
    other: '{n}\u00a0izvedbi s\u00a0rezultatom',
  }),
  pathsCover: select({
    none: 'U\u00a0ovih 13\u00a0tjedana nema krugova s\u00a0rezultatom, a\u00a0na računu nema zabilježenih aktivnosti.',
    runs: 'Aktivnosti s\u00a0rezultatom obuhvaćaju zadnjih 13\u00a0tjedana.',
    acts: 'Za aktivnosti na računu vidiš ukupne brojeve. U\u00a0ovih 13\u00a0tjedana nema aktivnosti s\u00a0rezultatom.',
    // A part of the history has been read, so the number is the least there
    // are.
    'acts-loaded':
      'Aktivnosti na računu broje se samo iz učitane povijesti, pa ih može biti i\u00a0više. U\u00a0ovih 13\u00a0tjedana nema aktivnosti s\u00a0rezultatom.',
    both: 'Aktivnosti s\u00a0rezultatom obuhvaćaju 13\u00a0tjedana, a\u00a0za one na računu vidiš ukupne\u00a0brojeve.',
    'both-loaded':
      'Aktivnosti s\u00a0rezultatom obuhvaćaju 13\u00a0tjedana. One na računu broje se samo iz učitane povijesti, pa ih može biti i\u00a0više.',
  }),
  pathLastAct: select({
    song_completed:
      'Zadnja aktivnost na računu: otpjevane karaoke\u00a0pjesme.',
    playlist_created: 'Zadnja aktivnost na računu: izrađene\u00a0playliste.',
    playlist_completed:
      'Zadnja aktivnost na računu: playliste otpjevane do\u00a0kraja.',
    stems_separated:
      'Zadnja aktivnost na računu: pjesme razdvojene na vokal i\u00a0matricu.',
    melody_created: 'Zadnja aktivnost na računu: skladane\u00a0melodije.',
    ascent_week_completed:
      'Zadnja aktivnost na računu: tjedni vježbe\u00a0„Uspon”.',
    karaoke_scored:
      'Zadnja aktivnost na računu: karaoke izvedbe s\u00a0rezultatom.',
  }),
  pathLastDay: select({
    practice: 'Zadnjeg aktivnog dana na redu je bilo\u00a0pjevanje.',
    exercise: 'Zadnjeg aktivnog dana na redu su bile\u00a0vježbe.',
    challenge: 'Zadnjeg aktivnog dana na redu su bili\u00a0izazovi.',
    weekly: 'Zadnjeg aktivnog dana na redu je bio pokušaj za\u00a0Legend.',
  }),

  // ── The marks: badges and achievements ──
  tier: select({
    bronze: 'Bronca',
    silver: 'Srebro',
    gold: 'Zlato',
    platinum: 'Platina',
  }),
  mark: select({
    badge: 'Značka',
    bronze: 'Brončana značka',
    silver: 'Srebrna značka',
    gold: 'Zlatna značka',
    platinum: 'Platinasta značka',
    achievement: 'Postignuće',
  }),
  // A neuter that names no thing, so one form serves the two.
  earned: select({ badge: 'Osvojeno', achievement: 'Osvojeno' }),
  earnedOn: select({
    badge: 'Osvojeno {date}',
    achievement: 'Osvojeno {date}',
  }),
  earnedUndated: 'Osvojeno, datum nije poznat',
  goalPoints: plural({
    one: '+{n}\u00a0bod',
    few: '+{n}\u00a0boda',
    other: '+{n}\u00a0bodova',
  }),
  shelf: select({
    beginnings: 'Počeci',
    building: 'Rast',
    mastery: 'Majstorstvo',
  }),
  shelfLine: select({
    beginnings: 'Prvi koraci. Većina ih dolazi već u\u00a0prvom\u00a0tjednu.',
    building: 'U\u00a0stalnom ritmu: gotovo svaki tjedan po\u00a0jedno.',
    mastery: 'Na duge staze: mjeseci, a\u00a0ne\u00a0tjedni.',
  }),
  cabinetNone: 'Zasad se nema što\u00a0osvojiti.',
  cabinetEarned: 'Osvojeno: {badges} i\u00a0{achievements}.',
  cabinetEarnedUnderWay: plural({
    one: 'Osvojeno: {badges} i\u00a0{achievements}, a\u00a0{n}\u00a0je u\u00a0tijeku.',
    few: 'Osvojeno: {badges} i\u00a0{achievements}, a\u00a0{n}\u00a0su u\u00a0tijeku.',
    other:
      'Osvojeno: {badges} i\u00a0{achievements}, a\u00a0{n}\u00a0ih je u\u00a0tijeku.',
  }),
  badgesOf: plural({
    one: '{earned}\u00a0od\u00a0{n}\u00a0značke',
    few: '{earned}\u00a0od\u00a0{n}\u00a0značke',
    other: '{earned}\u00a0od\u00a0{n}\u00a0znački',
  }),
  achievementsOf: plural({
    one: '{earned}\u00a0od\u00a0{n}\u00a0postignuća',
    few: '{earned}\u00a0od\u00a0{n}\u00a0postignuća',
    other: '{earned}\u00a0od\u00a0{n}\u00a0postignuća',
  }),

  // ── The league's card ──
  leagueRankOf: ordinal({ other: '{n}.\u00a0mjesto od\u00a0{size}' }),
  leagueRank: ordinal({ other: '{n}.\u00a0mjesto' }),
  leaguePoints: plural({
    one: '{n}\u00a0bod',
    few: '{n}\u00a0boda',
    other: '{n}\u00a0bodova',
  }),
  leagueStanding: 'Tablica je dostupna',
  leagueZone: select({
    promote: 'Zona promocije',
    demote: 'Zona ispadanja',
    hold: 'Ostaješ u\u00a0ligi',
  }),
  leagueWeek: 'Tjedan od {date}',
  leagueWeekUndated: 'Ovaj tjedan',

  // ── The history: one row a run ──
  historyCount: plural({
    one: '{n}\u00a0nedavni krug s\u00a0rezultatom u\u00a0ovih 13\u00a0tjedana.',
    few: '{n}\u00a0nedavna kruga s\u00a0rezultatom u\u00a0ovih 13\u00a0tjedana.',
    other:
      '{n}\u00a0nedavnih krugova s\u00a0rezultatom u\u00a0ovih 13\u00a0tjedana.',
  }),
  historyAll: 'Sve',
  runScore: 'Rezultat:\u00a0{percent}',
  runAccuracy: 'Točnost:\u00a0{percent}',
  // Of two numbers, so the noun comes first and agrees with neither.
  runNotes: plural({
    one: 'Čisti tonovi:\u00a0{hit}\u00a0od\u00a0{n}',
    few: 'Čisti tonovi:\u00a0{hit}\u00a0od\u00a0{n}',
    other: 'Čisti tonovi:\u00a0{hit}\u00a0od\u00a0{n}',
  }),
  runSeconds: plural({
    one: 'Trajanje:\u00a0{n}\u00a0s',
    few: 'Trajanje:\u00a0{n}\u00a0s',
    other: 'Trajanje:\u00a0{n}\u00a0s',
  }),
  runMinutes: plural({
    one: 'Trajanje:\u00a0{n}\u00a0min',
    few: 'Trajanje:\u00a0{n}\u00a0min',
    other: 'Trajanje:\u00a0{n}\u00a0min',
  }),
  runMinutesSeconds: plural({
    one: 'Trajanje:\u00a0{n}\u00a0min\u00a0{seconds}\u00a0s',
    few: 'Trajanje:\u00a0{n}\u00a0min\u00a0{seconds}\u00a0s',
    other: 'Trajanje:\u00a0{n}\u00a0min\u00a0{seconds}\u00a0s',
  }),
  runBest: 'Rekord pod istim\u00a0uvjetima',
  runUndated: 'Datum nije poznat',
  runScored: 'Krug s\u00a0rezultatom',
  runComparable: 'Krug koji se može\u00a0usporediti',
  runNotComparable:
    'Ovaj stariji krug ne može se usporediti pod istim\u00a0uvjetima',
  runReady: 'Usporediv pod istim\u00a0uvjetima',

  // ── Where the record is kept ──
  accountHistory: 'Povijest na računu',
  onThisDevice: 'Na ovom uređaju',
  accountProgress: 'Napredak na računu',
  coverageUnknown: 'Nije poznato koliko tvog napretka vidiš\u00a0ovdje.',
  coverageEarlier:
    'Izvan učitane povijesti možda ima i\u00a0starijih\u00a0krugova.',

  // ── The period ──
  periodLabel: 'Zadnjih 13\u00a0tjedana',
  periodContext: 'Pjevanje s\u00a0rezultatom',
  periodOption: '13\u00a0tjedana',

  // ── Where a tap leads ──
  open: select({
    singing: 'Otvori sobu Pjevanje',
    exercises: 'Otvori vježbe',
    challenges: 'Otvori izazove',
    karaoke: 'Otvori sobu Karaoke',
    compose: 'Otvori Skladanje',
    ascent: 'Otvori Uspon',
    analysis: 'Otvori analizu glasa',
    leaderboard: 'Otvori tablicu',
  }),
  startExercise: 'Počni vježbati',
  exploreConstellation: 'Istraži zviježđe',
  mapVoiceAgain: 'Ponovo izmjeri moj glas',
  keepWithAccount: 'Prijavi se i\u00a0spremi svoj napredak',
} satisfies Translation<ProgressRecordMessages>)
