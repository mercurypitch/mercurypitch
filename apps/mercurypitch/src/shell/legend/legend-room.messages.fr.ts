// ============================================================
// The Legend room, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Legend and Founder are names, with no article. `Legend` is feminine, as `la
// mélodie`, and where a line speaks of this one Legend it says that noun.
//
// The plural goes by the melody's notes, `{n}`, and not by the lit ones, so no
// word agrees with `{lit}`: the noun stands in front, in the plural, or the chip
// leaves it out (`Classement · 8 sur 9`). In the names for a screen reader the
// count is a sentence of its own, since it has a colon already.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LegendRoomMessages } from './legend-room.messages'

export const MESSAGES = registerCatalog('i18n:legend-room.fr', {
  // ── The door, before it has a Legend to show ──
  loading: 'Chargement de la mélodie Legend',
  failedLead: 'La mélodie Legend n’a pas pu être chargée.',
  failedRest: 'Vérifie ta connexion internet et\u00a0réessaie.',
  tryAgain: 'Réessayer',
  // As the More sheet's row says it (more.messages.fr.ts).
  none: 'Aucune mélodie Legend en\u00a0cours.',

  // ── The Legend that is running ──
  notesOn: plural({
    one: '{n}\u00a0note · {note}',
    many: '{n} de notes · {note}',
    other: '{n}\u00a0notes · {note}',
  }),
  notesFromTo: plural({
    one: '{n}\u00a0note · de {low} à\u00a0{high}',
    many: '{n} de notes · de {low} à\u00a0{high}',
    other: '{n}\u00a0notes · de {low} à\u00a0{high}',
  }),
  poster: 'La mélodie\u00a0: {notes}',
  takesStillCount:
    'Bientôt la clôture\u00a0: les tentatives comptent encore, mais plus pour\u00a0longtemps',
  hearLine: 'Écouter la mélodie',
  stopLine: 'Arrêter la mélodie',
  hearOriginal: 'Écouter l’original',
  range: select({
    above:
      'Cette mélodie est écrite au-dessus de ta tessiture ({voice})\u00a0: un exploit fait pour une autre voix. Chante-la quand même si tu en as envie\u00a0: le score se calcule sur les notes\u00a0écrites.',
    below:
      'Cette mélodie est écrite en dessous de ta tessiture ({voice})\u00a0: un exploit fait pour une autre voix. Chante-la quand même si tu en as envie\u00a0: le score se calcule sur les notes\u00a0écrites.',
  }),

  asksFor: 'à atteindre',
  founderScore: 'Founder',
  yourBest: 'ton record',

  sang: plural({
    one: '{n}\u00a0personne a chanté cette mélodie',
    many: '{n} de personnes ont chanté cette mélodie',
    other: '{n}\u00a0personnes ont chanté cette mélodie',
  }),
  completed: plural({
    one: '{n}\u00a0l’a\u00a0réussie',
    many: '{n}\u00a0l’ont\u00a0réussie',
    other: '{n}\u00a0l’ont\u00a0réussie',
  }),
  counts: '{sang}, {completed}',

  // ── The board ──
  board: 'Classement',
  founder: 'Founder',
  you: 'Toi',
  // The switch by its own words, as the Account screen has it.
  notRanked:
    'Ton record\u00a0: {best}\u00a0%. Tu n’es pas au classement\u00a0: pour y entrer, active «\u00a0Afficher mon nom en public\u00a0» sur la page\u00a0Compte.',
  beatFounder: 'Tu as dépassé Founder\u00a0: ton record est de {best}\u00a0%',
  bestInTop: plural({
    one: 'Ton record\u00a0: {best}\u00a0%, dans les {top}\u00a0% de tête sur {n}\u00a0personne',
    many: 'Ton record\u00a0: {best}\u00a0%, dans les {top}\u00a0% de tête sur {n} de\u00a0personnes',
    other:
      'Ton record\u00a0: {best}\u00a0%, dans les {top}\u00a0% de tête sur {n}\u00a0personnes',
  }),

  // ── The past Legends ──
  // The name takes no plural, so the heading says the noun.
  past: 'Mélodies précédentes',
  closed: 'Terminée',
  closedOn: 'Terminée le\u00a0{date}',
  podium: 'Le podium de «\u00a0{title}\u00a0»',
  nameWithheld: 'Nom masqué',

  // ── The two buttons, and what stands over them ──
  singIt: 'Chanter',
  signInToSing: 'Se connecter pour chanter',
  practice: 'S’entraîner',
  buttonsNote:
    '«\u00a0Chanter\u00a0» inscrit une tentative au classement. Avec «\u00a0S’entraîner\u00a0», rien n’est jamais\u00a0gardé.',
  nowOnBoard:
    'Tu participes au classement. Appuie sur «\u00a0Chanter\u00a0» pour\u00a0commencer.',
  savingLast: 'Envoi de ta dernière tentative',

  // ── The question before a first take for the board ──
  consentTitle: 'Chanter pour le\u00a0classement\u00a0?',
  consentBody:
    'Une tentative pour le classement affiche le nom de ton compte et ton score dans le classement public de cette mélodie Legend, et les garde sur son podium après la clôture. Tu peux désactiver «\u00a0Afficher mon nom en public\u00a0» à tout moment sur la page Compte\u00a0: les anciens podiums masquent alors ton nom, eux\u00a0aussi.',
  consentPractice:
    'Pas envie\u00a0? Chante-la pour t’entraîner\u00a0: rien n’est inscrit au\u00a0classement.',
  consentFailed: 'Ce choix n’a pas pu être enregistré. Réessaie.',
  // The Account screen's switch, word for word.
  consentYes: 'Afficher mon nom en\u00a0public',
  consentNo: 'S’entraîner hors classement',
  consentLater: 'Pas maintenant',

  // ── The take ──
  // The chip has 33 characters drawn, so a take for the board is named by the
  // board alone, beside its opposite, a practice.
  getReady: select({
    ranked: 'Classement · Prépare-\u2060toi',
    practice: 'Entraînement · Prépare-\u2060toi',
  }),
  rankedLit: plural({
    one: 'Classement · {lit}/{n}\u00a0note',
    many: 'Classement · {lit}/{n}\u00a0notes',
    other: 'Classement · {lit}/{n}\u00a0notes',
  }),
  practiceLit: plural({
    one: 'Entraînement · {lit}/{n}\u00a0note',
    many: 'Entraînement · {lit}/{n}\u00a0notes',
    other: 'Entraînement · {lit}/{n}\u00a0notes',
  }),
  lit: plural({
    one: 'Notes justes\u00a0: {lit} sur\u00a0{n}',
    many: 'Notes justes\u00a0: {lit} sur\u00a0{n}',
    other: 'Notes justes\u00a0: {lit} sur\u00a0{n}',
  }),
  stage: '{title}. {lit}',
  stageNoTitle: 'La mélodie Legend. {lit}',
  startsOn:
    'On commence sur\u00a0{note}. Chante chaque note quand elle arrive sur la\u00a0ligne.',
  singEach: 'Chante chaque note quand elle arrive sur la\u00a0ligne.',
  asWritten: 'À la hauteur écrite, pour tout\u00a0le\u00a0monde',
  end: 'Terminer et voir le\u00a0score',
  stop: 'Arrêter',
  micDenied:
    'Le micro est désactivé pour cette app. Autorise-le dans les réglages, puis\u00a0réessaie.',
  back: 'Retour à Legend',

  // ── The result ──
  practiceTake: 'Entraînement',
  state: select({
    practice: 'Hors classement',
    saving: 'Envoi du score',
    posted: 'Score publié',
    failed: 'Score non publié',
  }),
  asks: 'Legend demande {target}\u00a0%.',
  asksReached: 'Legend demande {target}\u00a0%, et tu les as\u00a0atteints.',
  badge: 'Son badge est à\u00a0toi.',
  savingTake: 'Envoi de ta tentative',
  notSignedIn:
    'Connecte-toi pour publier tes scores sur Legend\u00a0: cette tentative n’a pas été\u00a0gardée.',
  notPosted:
    'Ton score n’a pas été publié. Chante la mélodie à nouveau quand tu\u00a0veux.',
  signIn: 'Se connecter',
  practiceStays: 'L’entraînement reste hors\u00a0classement.',

  take: 'Ta tentative. {lit}',
  takeMissed: 'Ta tentative. {lit}. {misses}',
  missedOne: select({
    flat: '{note} manqué, trop\u00a0bas',
    sharp: '{note} manqué, trop\u00a0haut',
    unsung: '{note} non\u00a0chanté',
    unsteady: '{note} manqué, instable',
  }),
  missedTwo: '{first}, {second}',
  missedMany: plural({
    one: '{n}\u00a0note manquée\u00a0: {first}, {second} et {more} de\u00a0plus',
    many: '{n} de notes manquées\u00a0: {first}, {second} et {more} de\u00a0plus',
    other:
      '{n}\u00a0notes manquées\u00a0: {first}, {second} et {more} de\u00a0plus',
  }),
  missedNote: select({
    flat: '{note} trop\u00a0bas',
    sharp: '{note} trop\u00a0haut',
    unsung: '{note} non\u00a0chanté',
    unsteady: '{note} instable',
  }),

  merc: select({
    'beat-founder': 'Ton record passe devant celui de Founder.',
    completed: 'Cette tentative est au\u00a0classement.',
    attempted: 'Au classement. Chaque tentative te fait\u00a0progresser.',
  }),
} satisfies Translation<LegendRoomMessages>)
