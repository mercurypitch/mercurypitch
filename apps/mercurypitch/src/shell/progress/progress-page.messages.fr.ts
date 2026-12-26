// ============================================================
// The phone's Progress page, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// The dates of a week begin with a capital ("Du 3 août au 9 août") and may end
// in a full stop ("Du 26 oct. au 1er nov."), so they stand first in what a
// screen reader says and never last.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ProgressPageMessages } from './progress-page.messages'

export const MESSAGES = registerCatalog(
  'i18n:progress-page.fr',
  {
    // ── The top of the page ──
    whatCounts: 'Ce qui compte',
    share: 'Partager mes progrès',
    period: 'Période affichée',

    // ── The moments: the card at the top ──
    moments: 'Moments',
    carousel: 'carrousel',
    slide: 'carte',
    chooseMoment: 'Choisir un moment',
    momentDot: plural({
      one: 'Moment {index} sur {n}\u00a0: {title}',
      many: 'Moment {index} sur {n}\u00a0: {title}',
      other: 'Moment {index} sur {n}\u00a0: {title}',
    }),
    shareMoment: 'Partager ce moment',

    // ── The rhythm: the last weeks, a bar each ──
    // `Rythme` alone is a station of the Ear Lab.
    rhythm: 'Ton rythme',
    tapAWeek: 'Appuie sur une semaine',
    weeksTrace: 'Tes séances, semaine par semaine',
    milestonePin: 'Semaine avec un palier\u00a0atteint',

    weekBar: plural({
      one: '{dates}, semaine {index} sur {n}.',
      many: '{dates}, semaine {index} sur {n}.',
      other: '{dates}, semaine {index} sur {n}.',
    }),
    weekKinds: '{kinds}.',
    weekNoKinds: 'Aucun type de séance dans l’historique.',
    weekLoaded: 'D’après l’historique chargé seulement.',
    weekMilestone: 'Palier atteint\u00a0: {name}.',

    // ── A week, in the sheet its bar opens ──
    weekOf: '{dates}, la semaine en détail',
    week: plural({
      one: 'Semaine {index} sur\u00a0{n}',
      many: 'Semaine {index} sur\u00a0{n}',
      other: 'Semaine {index} sur\u00a0{n}',
    }),
    weekDays: plural({
      one: 'jour actif',
      many: 'de jours actifs',
      other: 'jours actifs',
    }),
    weekAttempts: plural({
      one: 'séance',
      many: 'de séances',
      other: 'séances',
    }),
    weekKindsList: 'Types de séances sur ces 7\u00a0jours',
    weekMark: 'Palier atteint\u00a0: {name}',
    weekRead: 'Ces données viennent seulement de l’historique\u00a0chargé.',

    // ── The skill threads ──
    threads: 'Évolution',
    likeWithLike: 'À conditions égales',
    threadsNone: 'Rien à comparer pour l’instant.',
    threadsNoneText:
      'Refais le même exercice pour voir un avant et un\u00a0après.',
    threadPoints: '{name}, {measure}',
    threadPoint: '{label}\u00a0: {value}',

    // ── The voice ──
    voice: 'Ta voix',
    notMapped: 'Pas encore mesurée',
    voiceNone: 'Tout commence par une empreinte vocale.',
    voiceNoneText:
      'Mesure ta tessiture une fois, et ta voix prend place à côté de tes\u00a0séances.',
    rangeKeys:
      'Tessiture mesurée\u00a0: de {low} à {high}, sur un clavier de {from} à {to}.',
    range: 'De {low} à {high}',
    closestVoice: 'Voix la plus proche\u00a0: {singer}',

    // ── The practice paths ──
    paths: 'Tes activités',
    mostRecent: 'Dernière activité.',

    // ── The milestones: the badges and achievements earned ──
    milestones: 'Paliers',
    earnedNotEstimated: 'Atteints, pas estimés',
    marksUnread:
      'Tes distinctions sont indisponibles. Rétablis la connexion pour charger tes badges et tes succès. Rien n’a été\u00a0supprimé.',
    marksNone:
      'Ta première distinction prendra place ici. Un palier apparaît seulement quand sa condition est vraiment\u00a0remplie.',
    marksShelf: 'Paliers atteints',

    // ── Every badge and achievement there is, in a sheet ──
    cabinet: 'Badges et succès',
    cabinetUnread:
      'Rétablis la connexion pour charger tes badges et tes succès. Rien n’a été\u00a0supprimé.',
    badges: 'Badges',
    achievements: 'Succès',
    goalCount: '{name}\u00a0: {count}',

    // ── The history: one row a run ──
    history: 'Historique',
    filterHistory: 'Filtrer l’historique',
    historyNone: 'Aucune séance ne correspond à ce\u00a0filtre.',
    runKind: '{kind}\u00a0:',

    // ── Before there is a record, and without one ──
    opening: 'Chargement de tes progrès.',
    emptyTitle: 'Tes progrès commencent par une séance.',
    emptyText:
      'Termine une séance avec un score, et elle prend place ici, semaine après\u00a0semaine.',
    whatCountsAsProgress: 'Voir ce qui compte',
    failedTitle: 'Tes progrès sont toujours là.',
    failedText: 'Essaie de rouvrir la page\u00a0Progrès.',
    tryAgain: 'Réessayer',
    partTitle: 'Certaines données récentes n’ont pas pu être\u00a0chargées.',
    partText: 'Tu vois les dernières données\u00a0disponibles.',
    retry: 'Réessayer',
  } satisfies Translation<ProgressPageMessages>,
  { sameAsEnglish: ['moments', 'badges'] },
)
