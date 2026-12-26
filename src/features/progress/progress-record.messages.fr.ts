// ============================================================
// The Progress record, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// The name of a run may hold a colon of its own ("Exercice : Note tenue"), so
// it stands in quotation marks and never after a colon. A short date may end in
// a full stop ("5 déc."), so no sentence ends in one.
//
// A run is a `séance`, and one that has a score a `séance avec un score`. No
// adjective follows that word, where it would describe the score. Of two
// numbers the total picks the plural form, so the noun comes first, with a
// colon.

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressRecordMessages } from './progress-record.messages'

export const MESSAGES = registerCatalog(
  'i18n:progress-record.fr',
  {
    // ── The moment ──
    momentKind: select({
      'personal-best': 'Nouveau record',
      'voiceprint-growth': 'Empreinte vocale',
      'voiceprint-reading': 'Empreinte vocale',
      'latest-attempt': 'Dernière séance',
      milestone: 'Palier atteint',
      consistency: 'Régularité',
      challenge: 'Défi',
      return: 'De retour',
      empty: 'Premier résultat',
    }),
    momentMilestone:
      '«\u00a0{name}\u00a0» fait maintenant partie de tes\u00a0progrès.',
    momentBest: 'Nouveau record à conditions égales pour «\u00a0{name}\u00a0».',
    momentBestUnnamed: 'Cette séance bat ton record à conditions égales.',
    momentVoiceMoved: 'Ton empreinte vocale a de nouveaux résultats.',
    momentVoiceSaved: 'Ton empreinte vocale est gardée.',
    momentVoiceTwin: 'Ta voix jumelle\u00a0: {singer}.',
    momentStreak: plural({
      one: 'Ta série\u00a0: {n}\u00a0jour d’entraînement.',
      many: 'Ta série\u00a0: {n} de jours d’entraînement d’affilée.',
      other: 'Ta série\u00a0: {n}\u00a0jours d’entraînement d’affilée.',
    }),
    momentStreakUncounted: 'Tu gardes ton rythme d’entraînement.',
    momentCompleted: 'Tu as terminé «\u00a0{name}\u00a0».',
    momentCompletedChallenge: 'Tu as terminé un défi.',
    momentCompletedLatest: 'Tu as terminé ta dernière séance.',
    momentReturn: 'Tu as retrouvé le chemin du chant.',
    momentEmpty: 'Ton prochain moment commence ici.',
    momentLoaded: 'D’après l’historique chargé',
    momentReason: select({
      milestone:
        'C’est la dernière distinction obtenue, d’après l’historique\u00a0chargé.',
      'personal-best':
        'Ce score bat celui d’une séance précédente, pour le même exercice ou la même\u00a0chanson.',
      'voiceprint-growth':
        'Ta première et ta dernière empreinte vocale peuvent se comparer, et au moins une mesure a assez changé pour s’afficher\u00a0ici.',
      'voiceprint-reading':
        'Ton empreinte vocale est le seul résultat pour l’instant\u00a0: aucune séance n’est encore\u00a0comptée.',
      consistency:
        'Ta série en cours est le signe de régularité le plus\u00a0net.',
      challenge:
        'C’est le dernier défi ou la dernière tentative Legend de ton\u00a0historique.',
      'challenge-traced':
        'C’est le dernier défi ou la dernière tentative Legend de ton historique, avec la courbe de ta voix gardée ce\u00a0jour-\u2060là.',
      return:
        'C’est la première séance comptée après une pause d’au moins sept\u00a0jours.',
      'latest-attempt':
        'Aucun autre moment récent ne ressort plus nettement que ta dernière\u00a0séance.',
      empty:
        'Termine une séance avec un score pour commencer ton\u00a0historique.',
    }),
    momentBasis: select({
      dates: 'D’après les dates de tes séances.',
      voiceprint: 'D’après ton empreinte vocale.',
      practice: 'D’après les données de séance disponibles\u00a0ici.',
      none: 'Pas encore de résultat avec un\u00a0score.',
    }),

    // ── A figure's words ──
    earnedMark: 'Distinction obtenue',
    currentScore: 'Score actuel',
    previousBest: 'Ancien record',
    difference: 'Écart',
    latestRange: 'Dernière tessiture mesurée',
    latestAccuracy: 'Dernière précision',
    latestSteadiness: 'Dernière stabilité',
    currentStreak: 'Série en cours',
    activeWeeks: 'Semaines actives',
    recordedAttempts: 'Séances comptées',
    recordedScore: 'Score gardé',
    practiceKind: 'Type de séance',
    timeAway: 'Pause',
    recordedOn: 'Date de la séance',
    activeDays: 'Jours actifs',
    scoredAttempts: 'Séances avec un\u00a0score',
    practiceKinds: 'Types de séances',
    measuredRange: 'Tessiture mesurée',
    measuredSpan: 'Étendue mesurée',
    accuracy: 'Précision',
    steadiness: 'Stabilité',

    markKind: select({ badge: 'Badge', achievement: 'Succès' }),
    days: plural({ one: '{n} jour', many: '{n} de jours', other: '{n} jours' }),
    // A tile's one line has 14 characters, and 12, so the form for a million
    // leaves its `de` out here and in the next.
    semitones: plural({
      one: '{n} demi-\u2060ton',
      many: '{n} demi-\u2060tons',
      other: '{n} demi-\u2060tons',
    }),
    scorePoints: plural({
      one: '{n} point',
      many: '{n} points',
      other: '{n} points',
    }),

    // ── The weeks ──
    weekRange: 'Du {start} au {end}',
    weekDays: plural({
      one: '{n}\u00a0jour\u00a0actif',
      many: '{n} de jours actifs',
      other: '{n}\u00a0jours\u00a0actifs',
    }),
    weekAttempts: plural({
      one: '{n}\u00a0séance',
      many: '{n} de séances',
      other: '{n}\u00a0séances',
    }),
    // `ces 7 jours`, because `cette semaine` would be the one that is running,
    // and one of the thirteen is.
    weekNotLoaded:
      'L’historique chargé ne montre aucune séance avec un score sur ces 7\u00a0jours.',
    weekQuiet: 'Aucune séance avec un score sur ces 7\u00a0jours.',
    attemptsAcross: '{attempts} sur {days}.',
    attemptsCounted: plural({
      one: '{n}\u00a0séance avec un score',
      many: '{n} de séances avec un score',
      other: '{n}\u00a0séances avec un score',
    }),
    daysCounted: plural({
      one: '{n}\u00a0jour\u00a0actif',
      many: '{n} de jours actifs',
      other: '{n}\u00a0jours\u00a0actifs',
    }),

    // ── The rhythm: all thirteen weeks together ──
    rhythmQuiet: 'Ces 13\u00a0semaines sont encore\u00a0vides.',
    rhythmWeeks: plural({
      one: '{n}\u00a0semaine active sur\u00a013.',
      many: '{n} de semaines actives sur\u00a013.',
      other: '{n}\u00a0semaines actives sur\u00a013.',
    }),
    rhythmBegin:
      'Termine une séance avec un score pour laisser une première trace sur cette\u00a0période.',
    rhythmTrace: 'Séances avec un score, semaine par semaine',

    // ── A skill thread: one exercise's or one song's scores over time ──
    threadEarlier: '{name} (ancien calcul du\u00a0score)',
    threadSetup: '{kind} · mêmes\u00a0réglages',
    threadScore: 'Score',
    threadAbove: plural({
      one: 'Le dernier score dépasse de {n}\u00a0point l’ancien record, à conditions\u00a0égales.',
      many: 'Le dernier score dépasse de {n} de points l’ancien record, à conditions\u00a0égales.',
      other:
        'Le dernier score dépasse de {n}\u00a0points l’ancien record, à conditions\u00a0égales.',
    }),
    threadAttempts: plural({
      one: '{n}\u00a0séance avec un score pour le même exercice ou la même\u00a0chanson.',
      many: '{n} de séances avec un score pour le même exercice ou la même\u00a0chanson.',
      other:
        '{n}\u00a0séances avec un score pour le même exercice ou la même\u00a0chanson.',
    }),

    // ── The voice: the latest voiceprint ──
    voiceNoneTitle: 'Mesure ta voix pour commencer ce chapitre.',
    voiceNone: 'Aucune empreinte vocale',
    voiceNoneText:
      'Avec un résultat de Voice\u00a0Mirror, ta tessiture, ta précision et ta stabilité peuvent s’afficher à côté de ton\u00a0historique.',
    voiceTitle: 'Ta dernière empreinte vocale mesurée.',
    // The singer's name stands after a colon, where nothing before it changes
    // with its first letter.
    voiceTwinTitle:
      'Ta dernière empreinte vocale recoupe une autre tessiture\u00a0: {singer}.',
    voiceMapped: 'Mesurée le {date}',
    voiceMappedUndated: 'Mesurée à une date inconnue',
    voiceText:
      'Ce chapitre montre seulement ton dernier résultat. Chaque mesure reste à part\u00a0: il n’y a pas de score global de la\u00a0voix.',

    // ── The practice paths: the kinds of practice there have been ──
    pathAct: select({
      song_completed: 'Chansons chantées en karaoké',
      playlist_created: 'Playlists créées',
      playlist_completed: 'Playlists chantées jusqu’au\u00a0bout',
      stems_separated: 'Chansons séparées',
      melody_created: 'Mélodies créées',
      ascent_week_completed: 'Semaines d’«\u00a0Ascension\u00a0»',
      karaoke_scored: 'Séances de karaoké avec un\u00a0score',
    }),
    pathDays: plural({
      one: '{n}\u00a0jour actif sur ces 13\u00a0semaines',
      many: '{n} de jours actifs sur ces 13\u00a0semaines',
      other: '{n}\u00a0jours actifs sur ces 13\u00a0semaines',
    }),
    pathOverall: '{count} · au\u00a0total',
    pathAtLeast: 'Au moins {count} dans l’historique chargé du\u00a0compte',
    countPerformances: plural({
      one: '{n}\u00a0chanson chantée',
      many: '{n} de chansons chantées',
      other: '{n}\u00a0chansons chantées',
    }),
    countPlaylists: plural({
      one: '{n}\u00a0playlist créée',
      many: '{n} de playlists créées',
      other: '{n}\u00a0playlists créées',
    }),
    countPlaylistsCompleted: plural({
      one: '{n}\u00a0playlist chantée jusqu’au\u00a0bout',
      many: '{n} de playlists chantées jusqu’au\u00a0bout',
      other: '{n}\u00a0playlists chantées jusqu’au\u00a0bout',
    }),
    countStems: plural({
      one: '{n}\u00a0chanson séparée',
      many: '{n} de chansons séparées',
      other: '{n}\u00a0chansons séparées',
    }),
    countMelodies: plural({
      one: '{n}\u00a0mélodie créée',
      many: '{n} de mélodies créées',
      other: '{n}\u00a0mélodies créées',
    }),
    countAscentWeeks: plural({
      one: '{n}\u00a0semaine réussie',
      many: '{n} de semaines réussies',
      other: '{n}\u00a0semaines réussies',
    }),
    countKaraokeRuns: plural({
      one: '{n}\u00a0séance avec un score',
      many: '{n} de séances avec un score',
      other: '{n}\u00a0séances avec un score',
    }),
    pathsCover: select({
      none: 'Aucune séance avec un score sur ces 13\u00a0semaines, et aucune activité du compte à\u00a0montrer.',
      runs: 'Les activités avec un score portent sur les 13\u00a0dernières\u00a0semaines.',
      acts: 'Les activités du compte sont des totaux\u00a0; aucune activité avec un score sur ces 13\u00a0semaines.',
      'acts-loaded':
        'Les activités du compte donnent un minimum, d’après l’historique chargé\u00a0; aucune activité avec un score sur ces 13\u00a0semaines.',
      both: 'Les activités avec un score portent sur 13\u00a0semaines\u00a0; les activités du compte sont des\u00a0totaux.',
      'both-loaded':
        'Les activités avec un score portent sur 13\u00a0semaines\u00a0; les activités du compte donnent un minimum, d’après l’historique\u00a0chargé.',
    }),
    pathLastAct: select({
      song_completed:
        'Dernière activité du compte\u00a0: chansons chantées en\u00a0karaoké.',
      playlist_created:
        'Dernière activité du compte\u00a0: playlists\u00a0créées.',
      playlist_completed:
        'Dernière activité du compte\u00a0: playlists chantées jusqu’au\u00a0bout.',
      stems_separated:
        'Dernière activité du compte\u00a0: chansons\u00a0séparées.',
      melody_created:
        'Dernière activité du compte\u00a0: mélodies\u00a0créées.',
      ascent_week_completed:
        'Dernière activité du compte\u00a0: semaines\u00a0d’«\u00a0Ascension\u00a0».',
      karaoke_scored:
        'Dernière activité du compte\u00a0: séances de karaoké avec un\u00a0score.',
    }),
    pathLastDay: select({
      practice: 'Il y a eu du chant lors de ton dernier jour\u00a0actif.',
      exercise: 'Il y a eu des exercices lors de ton dernier jour\u00a0actif.',
      challenge: 'Il y a eu des défis lors de ton dernier jour\u00a0actif.',
      weekly:
        'Il y a eu une tentative Legend lors de ton dernier jour\u00a0actif.',
    }),

    // ── The marks: badges and achievements ──
    tier: select({
      bronze: 'Bronze',
      silver: 'Argent',
      gold: 'Or',
      platinum: 'Platine',
    }),
    mark: select({
      badge: 'Badge',
      bronze: 'Badge de bronze',
      silver: 'Badge d’argent',
      gold: 'Badge d’or',
      platinum: 'Badge de platine',
      achievement: 'Succès',
    }),
    // Both words are masculine, so one form serves the two.
    earned: select({ badge: 'Obtenu', achievement: 'Obtenu' }),
    earnedOn: select({
      badge: 'Obtenu le {date}',
      achievement: 'Obtenu le {date}',
    }),
    earnedUndated: 'Obtenu, date indisponible',
    goalPoints: plural({
      one: '+{n}\u00a0pt',
      many: '+{n}\u00a0pts',
      other: '+{n}\u00a0pts',
    }),
    shelf: select({
      beginnings: 'Débuts',
      building: 'En chemin',
      mastery: 'Maîtrise',
    }),
    shelfLine: select({
      beginnings:
        'Des premières fois. La plupart arrivent dès ta première\u00a0semaine.',
      building:
        'Le rythme s’installe\u00a0: un de ces succès devrait tomber presque chaque\u00a0semaine.',
      mastery: 'Un travail de longue haleine. Des mois, pas des\u00a0semaines.',
    }),
    cabinetNone: 'Il n’y a encore rien à\u00a0obtenir.',
    cabinetEarned: '{badges}. {achievements}.',
    cabinetEarnedUnderWay: plural({
      one: '{badges}. {achievements}, {n}\u00a0en\u00a0cours.',
      many: '{badges}. {achievements}, {n}\u00a0en\u00a0cours.',
      other: '{badges}. {achievements}, {n}\u00a0en\u00a0cours.',
    }),
    badgesOf: plural({
      one: 'Badges obtenus\u00a0: {earned}\u00a0sur\u00a0{n}',
      many: 'Badges obtenus\u00a0: {earned}\u00a0sur\u00a0{n}',
      other: 'Badges obtenus\u00a0: {earned}\u00a0sur\u00a0{n}',
    }),
    achievementsOf: plural({
      one: 'Succès obtenus\u00a0: {earned}\u00a0sur\u00a0{n}',
      many: 'Succès obtenus\u00a0: {earned}\u00a0sur\u00a0{n}',
      other: 'Succès obtenus\u00a0: {earned}\u00a0sur\u00a0{n}',
    }),

    // ── The league's card ──
    leagueRankOf: ordinal({
      one: '{n}re\u00a0place sur\u00a0{size}',
      other: '{n}e\u00a0place sur\u00a0{size}',
    }),
    leagueRank: ordinal({ one: '{n}re\u00a0place', other: '{n}e\u00a0place' }),
    leaguePoints: plural({
      one: '{n}\u00a0point',
      many: '{n} de points',
      other: '{n}\u00a0points',
    }),
    leagueStanding: 'Classement disponible',
    leagueZone: select({
      promote: 'Zone de\u00a0promotion',
      demote: 'Zone de\u00a0relégation',
      hold: 'Zone de\u00a0maintien',
    }),
    leagueWeek: 'Semaine du {date}',
    leagueWeekUndated: 'Semaine en cours',

    // ── The history: one row a run ──
    historyCount: plural({
      one: '{n}\u00a0séance récente avec un score sur ces 13\u00a0semaines.',
      many: '{n} de séances récentes avec un score sur ces 13\u00a0semaines.',
      other:
        '{n}\u00a0séances récentes avec un score sur ces 13\u00a0semaines.',
    }),
    historyAll: 'Tout',
    runScore: 'Score\u00a0:\u00a0{percent}',
    runAccuracy: 'Précision\u00a0:\u00a0{percent}',
    runNotes: plural({
      one: 'Notes réussies\u00a0:\u00a0{hit}\u00a0sur\u00a0{n}',
      many: 'Notes réussies\u00a0:\u00a0{hit}\u00a0sur\u00a0{n}',
      other: 'Notes réussies\u00a0:\u00a0{hit}\u00a0sur\u00a0{n}',
    }),
    runSeconds: plural({
      one: '{n}\u00a0s mesurée',
      many: '{n}\u00a0s mesurées',
      other: '{n}\u00a0s mesurées',
    }),
    runMinutes: plural({
      one: '{n}\u00a0min mesurée',
      many: '{n}\u00a0min mesurées',
      other: '{n}\u00a0min mesurées',
    }),
    runMinutesSeconds: plural({
      one: '{n}\u00a0min\u00a0{seconds}\u00a0s mesurées',
      many: '{n}\u00a0min\u00a0{seconds}\u00a0s mesurées',
      other: '{n}\u00a0min\u00a0{seconds}\u00a0s mesurées',
    }),
    runBest: 'Record à conditions\u00a0égales',
    runUndated: 'Date indisponible',
    runScored: 'Séance avec un score',
    runComparable: 'Séance comparable',
    runNotComparable:
      'Cette séance plus ancienne ne peut pas se comparer à conditions\u00a0égales',
    runReady: 'Comparable à conditions\u00a0égales',

    // ── Where the record is kept ──
    accountHistory: 'Historique du compte',
    onThisDevice: 'Sur cet appareil',
    accountProgress: 'Progrès du compte',
    coverageUnknown:
      'Impossible de savoir quelle part de tes progrès s’affiche\u00a0ici.',
    coverageEarlier:
      'Des séances plus anciennes peuvent exister en dehors de l’historique\u00a0chargé.',

    // ── The period ──
    periodLabel: 'Sur 13\u00a0semaines',
    periodContext: 'Séances de chant avec un\u00a0score',
    periodOption: '13\u00a0semaines',

    // ── Where a tap leads ──
    open: select({
      singing: 'Ouvrir Chant',
      exercises: 'Ouvrir Exercices',
      challenges: 'Ouvrir Défis',
      karaoke: 'Ouvrir Karaoke',
      compose: 'Ouvrir Composition',
      ascent: 'Ouvrir Ascension',
      analysis: 'Ouvrir Analyse',
      leaderboard: 'Ouvrir Classement',
    }),
    startExercise: 'Commencer un exercice',
    exploreConstellation: 'Explorer la constellation',
    mapVoiceAgain: 'Remesurer ma voix',
    keepWithAccount: 'Garder mes progrès avec un\u00a0compte',
  } satisfies Translation<ProgressRecordMessages>,
  { sameAsEnglish: ['scorePoints', 'threadScore'] },
)
