// ============================================================
// Sharing a moment, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// The words under a figure begin with a small letter, as in English: they
// carry on from the number over them ("82 %", "score du défi").

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressShareMessages } from './progress-share.messages'

export const MESSAGES = registerCatalog(
  'i18n:progress-share.fr',
  {
    // ── The sheet, from the top ──
    studio: 'Partage de tes progrès',
    title: 'Fais durer ce\u00a0moment.',
    close: 'Fermer le partage de tes progrès',
    intro:
      'Les vraies données de tes séances deviennent une carte Mercury Pitch. Vérifie tout ce qu’elle montre avant qu’elle ne quitte cet\u00a0appareil.',
    preview: 'Aperçu de la carte',
    previewDrawing: 'Ta carte se dévoile…',
    previewFailed:
      'L’aperçu de la carte n’a pas pu être préparé. Les séances gardées n’ont pas\u00a0changé.',
    previewAgain: 'Recharger l’aperçu',
    previewSize: 'Aperçu exact du PNG · {width}\u00a0×\u00a0{height}',

    // ── The shape ──
    frames: 'Choisis un format',
    frame: select({
      feed: 'Publication',
      story: 'Story',
      square: 'Carré',
    }),
    frameUse: select({
      feed: 'Notre conseil',
      story: 'Plein écran',
      square: 'Va partout',
    }),

    // ── What the card says ──
    evidence: 'Données non modifiables',
    includes: 'Ce que montre la carte',
    review: 'À vérifier',
    period: 'Période',
    trace: 'Ta courbe',

    // ── The singer's name ──
    handle: 'Ajouter mon pseudo',
    handleOff:
      'Il n’apparaît sur la carte que si tu l’actives. Ton nom reste\u00a0privé.',
    handleField: 'Pseudo affiché sur la carte',
    handleExample: '@tonpseudo',

    // ── The foot of the sheet ──
    delivery:
      'Le menu de partage s’ouvre s’il est disponible. Sinon, la carte est enregistrée en\u00a0PNG.',
    generating: 'Création de la carte en pleine résolution…',
    // `Pas maintenant` is wider than its button.
    notNow: 'Plus tard',
    send: select({
      ready: 'Créer et partager',
      generating: 'Création de la carte…',
      shared: 'Partager à nouveau',
      downloaded: 'Télécharger à nouveau',
      dismissed: 'Réessayer',
      failed: 'Réessayer',
    }),

    // ── The card's figures ──
    score: 'score',
    challengeScore: 'score du défi',
    returnScore: 'score au retour',
    pitchAccuracy: 'justesse',
    notesHit: 'notes justes',
    practiceSource: 'type de séance',
    milestone: 'palier atteint',
    badgeTier: 'niveau du badge',
    tier: select({
      bronze: 'Bronze',
      silver: 'Argent',
      gold: 'Or',
      platinum: 'Platine',
    }),
    best: 'nouveau record',
    previousBest: 'ancien record',
    pointsOver: plural({
      one: 'point de plus que l’ancien record',
      many: 'de points de plus qu’avant',
      other: 'points de plus que l’ancien record',
    }),
    rangeChange: 'évolution de la tessiture',
    accuracyChange: 'évolution de la précision',
    steadinessChange: 'évolution de la stabilité',
    // Signs of a unit, so the three forms are one.
    semitones: plural({
      one: '{n}\u00a0dt',
      many: '{n}\u00a0dt',
      other: '{n}\u00a0dt',
    }),
    points: plural({
      one: '{n}\u00a0pt',
      many: '{n}\u00a0pts',
      other: '{n}\u00a0pts',
    }),
    voiceprints: plural({
      one: 'empreinte vocale mesurée',
      many: 'd’empreintes vocales mesurées',
      other: 'empreintes vocales mesurées',
    }),
    range: 'tessiture mesurée',
    accuracy: 'précision',
    steadiness: 'stabilité',
    streakDays: plural({
      one: 'jour dans la série en cours',
      many: 'de jours dans la série en cours',
      other: 'jours dans la série en cours',
    }),
    weekAttempts: plural({
      one: 'séance sur les 7\u00a0derniers jours',
      many: 'de séances sur les 7\u00a0derniers jours',
      other: 'séances sur les 7\u00a0derniers jours',
    }),
    longestStreak: plural({
      one: 'jour dans la plus longue série',
      many: 'de jours dans la plus longue série',
      other: 'jours dans la plus longue série',
    }),
    longestLoaded: plural({
      one: 'jour, plus longue série récente',
      many: 'de jours, plus longue série récente',
      other: 'jours, plus longue série récente',
    }),
    daysAway: plural({
      one: 'jour entre deux séances',
      many: 'de jours entre deux séances',
      other: 'jours entre deux séances',
    }),
    league: 'ligue',
    leagueRank: 'place de la semaine',
    leaguePoints: plural({
      one: 'point dans la ligue',
      many: 'de points dans la ligue',
      other: 'points dans la ligue',
    }),

    // ── The caption and the date ──
    contour: select({
      weekly: 'Meilleure courbe gardée pour cette mélodie Legend',
      challenge: 'Meilleure courbe gardée pour ce défi',
    }),
    dates: 'Du {first} au {latest}',
  } satisfies Translation<ProgressShareMessages>,
  { sameAsEnglish: ['score'] },
)
