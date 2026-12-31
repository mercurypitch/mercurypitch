// ============================================================
// The Ear Quiz's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A round is a `manche`, the quiz in a sentence is `le quiz`, and a piano step
// is `un demi-ton`, said once as `d’une touche de piano à la suivante`.
//
// The five ears are things and animals, because French has a man's word and a
// woman's for whoever plays the drums or leads a band. `Un accordeur` is the
// thing that shows a note as much as the person who tunes a piano.
//
// A line about another ear never opens with a verb that could be read as an
// order: `Entend` and `Retient` cannot be.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarQuizMessages } from './ear-quiz.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-quiz.fr',
  {
    brand: 'MercuryPitch',
    name: 'Ear Quiz',

    // ── The start ──
    title: 'Tu as l’oreille fine\u00a0?',
    lede: '26\u00a0sons brefs, une question sur chacun. Découvre si tu as l’oreille d’un accordeur, d’un métronome ou d’un merle\u00a0moqueur.',
    start: 'Commencer le quiz',
    practical:
      'Mets le son, de préférence au casque. Environ 3\u00a0minutes, gratuit, sans\u00a0compte.',
    soundless:
      'Ce navigateur ne peut pas lire les sons du quiz. Essaie avec un\u00a0autre.',
    getsHarder:
      'Ça se corse jusqu’à ce que tu répondes à côté. Personne n’y\u00a0coupe.',
    // The half is a fraction here, like the parts that follow it on the drawing:
    // `La moitié d’un demi-ton` takes 188 px of 160.
    apart: select({ whole: 'Un demi-ton', half: '1/2 de demi-ton' }),
    apartBy: plural({
      one: '1/{n} de demi-ton',
      many: '1/{n} de demi-ton',
      other: '1/{n} de demi-ton',
    }),
    roundsTitle: 'Trois manches',
    roundName: select({
      tones: 'Deux sons',
      clicks: 'Six clics',
      tune: 'Une mélodie, deux fois',
    }),
    roundAsks: select({
      tones: 'Lequel est le plus aigu\u00a0?',
      clicks: 'Lequel est décalé\u00a0?',
      tune: 'Quelle note a changé\u00a0?',
    }),

    // ── The start, from somebody's link ──
    challengeTitle: 'Tu as l’oreille plus fine\u00a0?',
    challengeLede:
      'Voici l’oreille de la personne qui t’a envoyé le lien. Joue les trois mêmes manches\u00a0: qui en gagne le plus l’emporte.',
    challengeStart: 'Relever le défi',

    // ── A round ──
    // `Manche 2 sur 3` runs past its place in the head of a round.
    roundOf: 'Manche {n}/3',
    questionOf: 'Question {n} sur {all}',
    leave: 'Quitter le quiz',
    ready: select({
      tones: 'Deux sons. Appuie sur le plus\u00a0aigu.',
      clicks:
        'Six clics. Un des quatre derniers est en avance ou en\u00a0retard.',
      tune: 'Une mélodie, puis la même avec une note\u00a0changée.',
    }),
    tuneFirst: 'Voici la mélodie.',
    tuneSecond: 'La revoici, avec une note\u00a0changée.',
    ask: select({
      tones: 'Quel son est le plus\u00a0aigu\u00a0?',
      clicks: 'Lequel des quatre derniers est\u00a0décalé\u00a0?',
      tune: 'Quelle note a changé\u00a0?',
    }),
    first: 'Le premier',
    second: 'Le second',
    clickPad: 'Clic {n}',
    notePad: 'Note {n}',
    yourPick: 'Ton choix',
    theAnswer: 'La solution',
    hearAgain: 'Réécouter',
    held: 'Aucun son ne sort. Appuie sur «\u00a0Réécouter\u00a0».',

    rightTone: select({ first: 'Oui, le premier.', second: 'Oui, le second.' }),
    wrongTone: select({
      first: 'C’était le premier.',
      second: 'C’était le second.',
    }),
    rightClick: 'Oui, le clic {n}.',
    wrongClick: 'C’était le clic {n}.',
    rightNote: 'Oui, la note {n}.',
    wrongNote: 'C’était la note {n}.',
    higherBy: select({
      exact: 'D’un demi-ton\u00a0: d’une touche de piano à la\u00a0suivante.',
      one: 'D’environ un demi-ton.',
      two: 'D’environ deux demi-tons.',
      // No `environ`: with it this line takes two rows at 360 px, and under a
      // first miss the bubble then pushes the drawing down.
      half: 'De la moitié d’un demi-ton.',
    }),
    higherByPart: plural({
      one: 'D’environ 1/{n} de demi-ton.',
      many: 'D’environ 1/{n} de demi-ton.',
      other: 'D’environ 1/{n} de demi-ton.',
    }),
    clickCame: select({
      early: 'Il était en avance de {ms}\u00a0ms.',
      late: 'Il était en retard de {ms}\u00a0ms.',
    }),
    noteWent: select({ up: 'Elle est montée.', down: 'Elle est descendue.' }),
    streak: '{n} d’affilée',
    firstMiss: 'Ça arrive à tout le monde.',

    // ── A reading ──
    readingName: select({
      tones: 'Hauteur des sons',
      clicks: 'Rythme',
      tune: 'Mélodies',
    }),
    cents: plural({
      one: '{n}\u00a0cent',
      many: '{n}\u00a0de\u00a0cents',
      other: '{n}\u00a0cents',
    }),
    ms: '{n}\u00a0ms',
    notes: plural({
      one: '{n}\u00a0note',
      many: '{n}\u00a0de\u00a0notes',
      other: '{n}\u00a0notes',
    }),
    noTune: 'Moins de 3\u00a0notes',
    noTuneOf: 'moins de 3\u00a0notes',
    about: 'Environ {value}',
    orMore: '{value} ou plus',
    band: select({
      tones:
        'Probablement entre {low} et {high}. Un\u00a0demi-\u2060ton, d’une touche de piano à la suivante, fait 100\u00a0cents.',
      clicks:
        'Probablement entre {low} et {high}. Au\u00a0cinéma, une image dure 42\u00a0ms.',
    }),
    bandOrMore: select({
      tones:
        'Probablement {low} ou plus. Un\u00a0demi-\u2060ton, d’une touche de piano à la suivante, fait 100\u00a0cents.',
      clicks:
        'Probablement {low} ou plus. Au\u00a0cinéma, une image dure 42\u00a0ms.',
    }),
    easy: select({ tones: 'Gros écart', clicks: 'Gros décalage' }),
    hard: select({ tones: 'Écart infime', clicks: 'Décalage infime' }),
    pitchYou: plural({
      one: 'Tu entends la différence dès\u00a01/{n} de demi-ton',
      many: 'Tu entends la différence dès\u00a01/{n} de demi-ton',
      other: 'Tu entends la différence dès\u00a01/{n} de demi-ton',
    }),
    pitchThey: plural({
      one: 'Entend la différence dès\u00a01/{n} de demi-ton',
      many: 'Entend la différence dès\u00a01/{n} de demi-ton',
      other: 'Entend la différence dès\u00a01/{n} de demi-ton',
    }),
    pitchWideYou: select({
      half: 'Tu entends la différence dès la moitié d’un demi-ton',
      whole: 'Tu entends la différence à\u00a0partir d’environ un demi-ton',
      wider: 'Tu entends la différence au-\u2060delà d’un demi-ton',
    }),
    pitchWideThey: select({
      half: 'Entend la différence dès la moitié d’un demi-ton',
      whole: 'Entend la différence à\u00a0partir d’environ un demi-ton',
      wider: 'Entend la différence au-\u2060delà d’un demi-ton',
    }),
    timingYou: plural({
      one: 'Tu entends le décalage dès\u00a0{n}\u00a0millième de seconde',
      many: 'Tu entends le décalage dès\u00a0{n}\u00a0de\u00a0millièmes de seconde',
      other: 'Tu entends le décalage dès\u00a0{n}\u00a0millièmes de seconde',
    }),
    timingThey: plural({
      one: 'Entend le décalage dès\u00a0{n}\u00a0millième de seconde',
      many: 'Entend le décalage dès\u00a0{n}\u00a0de\u00a0millièmes de seconde',
      other: 'Entend le décalage dès\u00a0{n}\u00a0millièmes de seconde',
    }),
    timingFarYou: 'Tu entends quand un clic est très décalé',
    timingFarThey: 'Entend quand un clic est très décalé',
    tuneYou: 'Tu retiens une mélodie aussi\u00a0longue que {song}',
    tuneThey: 'Retient une mélodie aussi\u00a0longue que {song}',
    noTuneYou: 'Une mélodie de trois\u00a0notes t’échappe encore',
    noTuneThey: 'Une mélodie de trois\u00a0notes lui échappe encore',
    song: select({
      '3': '«\u00a0Fais dodo\u00a0»',
      '4': '«\u00a0Frère Jacques\u00a0»',
      '5': '«\u00a0Ainsi font, font, font\u00a0»',
      '6': '«\u00a0Au clair de la lune\u00a0»',
      '7': '«\u00a0Ah\u00a0! vous dirai-je, maman\u00a0»',
      '8': '«\u00a0En passant par la Lorraine\u00a0»',
      '9': '«\u00a0Il était un petit navire\u00a0»',
    }),
    you: 'Toi\u00a0: {value}',
    them: 'Adversaire\u00a0: {value}',
    roundWon: select({
      you: 'Manche gagnée',
      them: 'Manche perdue',
      even: 'Égalité',
    }),

    // ── Between rounds ──
    nextUp: select({
      clicks:
        'Maintenant, six clics. Un des quatre derniers est en avance ou en\u00a0retard.',
      tune: 'Dernière manche. Tu entends une mélodie deux fois, et la seconde fois, une note a\u00a0changé.',
    }),
    startRound: 'Commencer la manche {n}',

    // ── The result ──
    earName: select({
      tuner: 'Tu as l’oreille\nd’un accordeur',
      drummer: 'Tu as l’oreille\nd’un métronome',
      mockingbird: 'Tu as l’oreille\nd’un merle',
      bandleader: 'Tu as l’oreille\nd’un orchestre',
      cat: 'Tu as l’oreille\nd’un chat',
    }),
    cardName: select({
      tuner: 'L’oreille d’un accordeur',
      drummer: 'L’oreille d’un métronome',
      mockingbird: 'L’oreille d’un merle',
      bandleader: 'L’oreille d’un orchestre',
      cat: 'L’oreille d’un chat',
    }),
    earWhy: select({
      tuner:
        'Ta meilleure manche\u00a0: la hauteur des sons. Une seule corde désaccordée, et\u00a0tu\u00a0l’entends.',
      drummer:
        'Ta meilleure manche\u00a0: le rythme. Dès que le groupe accélère, tu l’entends.',
      mockingbird:
        'Ta meilleure manche\u00a0: les mélodies. Une seule écoute, et tu as le refrain en tête.',
      bandleader:
        'Hauteur des sons, rythme, mélodies\u00a0: tout est au même niveau. Tu entends tous les instruments à\u00a0la\u00a0fois.',
      cat: 'Les trois manches se sont vite corsées. Les chats aussi entendent tout, et n’en font qu’à leur tête.',
    }),
    match: select({
      win: 'Tu gagnes {you}\u00a0à\u00a0{them}.',
      lose: 'Ton adversaire gagne {them}\u00a0à\u00a0{you}.',
      draw: 'Égalité, {you}\u00a0à\u00a0{them}.',
    }),
    rematch: 'C’était serré. La revanche pourrait tourner autrement.',
    cardAlt: 'Ta carte, avec tes trois résultats.',
    share: 'Partager',
    copyLink: 'Copier le lien',
    linkDoes: 'Qui ouvre ton lien joue contre ton oreille.',
    linkCopied: 'Lien copié. Envoie-le à quelqu’un qui a de l’oreille.',
    linkFailed: 'Ce navigateur n’a pas voulu copier le lien. Le voici\u00a0:',
    playAgain: 'Rejouer',
    shareTitle: 'Mon oreille',
    shareTones: plural({
      one: 'J’entends un écart de 1/{n} de demi-ton entre deux sons. Tu as l’oreille plus fine que moi\u00a0? {link}',
      many: 'J’entends un écart de 1/{n} de demi-ton entre deux sons. Tu as l’oreille plus fine que moi\u00a0? {link}',
      other:
        'J’entends un écart de 1/{n} de demi-ton entre deux sons. Tu as l’oreille plus fine que moi\u00a0? {link}',
    }),
    shareClicks: plural({
      one: 'J’entends quand un clic est décalé de {n}\u00a0millième de seconde. Tu as l’oreille plus fine que moi\u00a0? {link}',
      many: 'J’entends quand un clic est décalé de {n}\u00a0de\u00a0millièmes de seconde. Tu as l’oreille plus fine que moi\u00a0? {link}',
      other:
        'J’entends quand un clic est décalé de {n}\u00a0millièmes de seconde. Tu as l’oreille plus fine que moi\u00a0? {link}',
    }),
    shareTune: plural({
      one: 'J’ai repéré la note changée dans une mélodie de {n}\u00a0note. Tu as l’oreille plus fine que moi\u00a0? {link}',
      many: 'J’ai repéré la note changée dans une mélodie de {n}\u00a0de\u00a0notes. Tu as l’oreille plus fine que moi\u00a0? {link}',
      other:
        'J’ai repéré la note changée dans une mélodie de {n}\u00a0notes. Tu as l’oreille plus fine que moi\u00a0? {link}',
    }),
    shareCat:
      'J’ai l’oreille d’un chat\u00a0: elle entend tout et n’en fait qu’à sa tête. Tu as l’oreille plus fine que moi\u00a0? {link}',

    // ── The way into the app ──
    labTitle: select({
      tones: 'La hauteur des sons t’a\u00a0donné le\u00a0plus\u00a0de\u00a0mal',
      clicks: 'Le rythme t’a\u00a0donné le\u00a0plus\u00a0de\u00a0mal',
      tune: 'Les mélodies t’ont\u00a0donné le\u00a0plus\u00a0de\u00a0mal',
    }),
    labStart: select({
      tones: 'Commence par la hauteur des\u00a0sons',
      clicks: 'Commence par le rythme',
      tune: 'Commence par les mélodies',
    }),
    labBody: select({
      tones:
        'L’Ear Lab pose la même question, par séances d’environ une minute, et garde chaque résultat. Gratuit, sans\u00a0compte.',
      clicks:
        'L’Ear Lab reprend les six clics, par séances d’environ une minute, et garde chaque résultat. Gratuit, sans\u00a0compte.',
      tune: 'L’Ear Lab te joue des mélodies à reproduire note après note, par séances d’environ une minute, et garde chaque résultat. Gratuit, sans\u00a0compte.',
    }),
    openDrill: select({
      tones: 'Comparer deux sons',
      clicks: 'Travailler le rythme',
      tune: 'Travailler les mélodies',
    }),
    openLab: 'Voir tout l’Ear Lab',

    // ── The card ──
    cardBrand: 'MercuryPitch Ear Quiz',
    cardWhy: select({
      tuner: 'Entend la moindre corde désaccordée.',
      drummer: 'Entend tout de suite si le groupe accélère.',
      mockingbird: 'A le refrain en tête dès la première écoute.',
      bandleader: 'Entend tous les instruments à la fois.',
      cat: 'Entend tout et n’en fait qu’à sa tête.',
    }),
    cardWon: 'Défi remporté, {you} à {them}',
    cardAsk: 'Et la tienne\u00a0?',
  } satisfies Translation<EarQuizMessages>,
  { sameAsEnglish: ['brand', 'name', 'notePad', 'cardBrand'] },
)
