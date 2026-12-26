// ============================================================
// Merc's lines in the Ear Lab, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A run is `la séance` and what it counts `la question`, whether the drill
// calls it a round or a question. What the day asks is `les exercices`, so one
// left is `un`. A rating is `la cote`, a staircase's turn `un changement de
// sens`, and in small print `une inversion`. Where one answer stood for
// another, `tu as entendu` the other, which blames nobody.
//
// The misses that are none below a level are Span's, whose level is how long a
// phrase was.

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MercLinesMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-merc-lines.fr',
  {
    // ── Merc over the bench ──
    newHere:
      'Première fois\u00a0? Commence par les trois exercices du\u00a0jour.',
    // The name follows a colon, and has no marks: `« Battements » ?` is 119.6
    // px of the bubble's 115.9.
    drillsLeft: select({
      '1': 'Il en reste un\u00a0: {drill}.',
      '2': 'Il en reste deux. Ensuite\u00a0: {drill}\u00a0?',
      '3': 'Trois courts exercices aujourd’hui. D’abord\u00a0: {drill}\u00a0?',
    }),
    doneForToday: 'Fini pour aujourd’hui. Les stations restent ouvertes.',

    // ── The bench's headline before anything is measured ──
    noReadings: 'Aucun résultat pour l’instant.',
    firstThree: 'Les trois exercices du jour donnent les\u00a0premiers.',

    // ── Under the glass ──
    glassEmpty:
      'Une calibration scellée pose une marque sur la colonne\u00a0: ton Mercury\u00a0Index.',
    glassSealed: 'Scellé le {date}',
    glassNotSealed: 'Pas encore scellé',
    glassEstimate:
      'estimation de tes séances\u00a0: {estimate}, sans\u00a0marque',

    // ── The bench's one filled button ──
    startWith: 'Lancer «\u00a0{drill}\u00a0»',
    start: 'Lancer «\u00a0{drill}\u00a0»',
    shortRun: 'courte séance',

    // ── Beside "Today", and on the day's close ──
    benchDays: ordinal({
      one: '{n}er jour à l’établi',
      other: '{n}e jour à l’établi',
    }),

    // ── The Ear Report, where it is offered ──
    earReport: 'Bilan d’écoute',
    reportLine:
      'Les sons que ton oreille confond, et comment chaque aptitude a\u00a0bougé.',

    // ── The kind of run, under the drill's name ──
    mode: select({
      practice: 'Entraînement',
      rated: 'Compte pour ta cote',
      short: 'Courte séance du jour',
      sealed: 'Calibration scellée',
    }),

    // ── The row under the answers ──
    playsOnce: select({
      rated: 'Pour la cote, une seule\u00a0écoute.',
      sealed: 'En calibration, une seule\u00a0écoute.',
    }),
    replaysAfter: 'Réponds d’abord, puis\u00a0réécoute.',

    // ── Compare, after a miss ──
    compare: 'Comparer\u00a0: {answer}, puis ta réponse\u00a0: {pick}',
    compareHint: '«\u00a0Comparer\u00a0» enchaîne les\u00a0deux.',

    // ── Closing a run before its end ──
    endRunAsk: 'Terminer la\u00a0séance\u00a0?',
    endRun: 'Terminer la\u00a0séance',
    keepGoing: 'Continuer',
    turnsIn: select({
      '1': 'Déjà un changement de sens.',
      '2': 'Déjà deux changements de sens.',
      '3': 'Déjà trois changements de sens.',
      '4': 'Déjà quatre changements de sens.',
      '5': 'Déjà cinq changements de sens.',
      '6': 'Déjà six changements de sens.',
      '7': 'Déjà sept changements de sens.',
      '8': 'Déjà huit changements de sens.',
    }),
    turnsInMany: plural({
      one: 'Déjà {n} changement de sens.',
      many: 'Déjà {n} de changements de sens.',
      other: 'Déjà {n} changements de sens.',
    }),
    questionsIn: select({
      '1': 'Déjà une question.',
      '2': 'Déjà deux questions.',
      '3': 'Déjà trois questions.',
      '4': 'Déjà quatre questions.',
      '5': 'Déjà cinq questions.',
      '6': 'Déjà six questions.',
      '7': 'Déjà sept questions.',
      '8': 'Déjà huit questions.',
      '9': 'Déjà neuf questions.',
      '10': 'Déjà dix questions.',
      '11': 'Déjà onze questions.',
      '12': 'Déjà douze questions.',
    }),
    questionsInMany: plural({
      one: 'Déjà {n} question.',
      many: 'Déjà {n} de questions.',
      other: 'Déjà {n} questions.',
    }),
    roundsIn: select({
      '1': 'Déjà une question.',
      '2': 'Déjà deux questions.',
      '3': 'Déjà trois questions.',
      '4': 'Déjà quatre questions.',
      '5': 'Déjà cinq questions.',
      '6': 'Déjà six questions.',
      '7': 'Déjà sept questions.',
      '8': 'Déjà huit questions.',
      '9': 'Déjà neuf questions.',
      '10': 'Déjà dix questions.',
      '11': 'Déjà onze questions.',
      '12': 'Déjà douze questions.',
    }),
    roundsInMany: plural({
      one: 'Déjà {n} question.',
      many: 'Déjà {n} de questions.',
      other: 'Déjà {n} questions.',
    }),
    callsIn: select({
      '1': 'Déjà un rythme.',
      '2': 'Déjà deux rythmes.',
      '3': 'Déjà trois rythmes.',
      '4': 'Déjà quatre rythmes.',
      '5': 'Déjà cinq rythmes.',
      '6': 'Déjà six rythmes.',
      '7': 'Déjà sept rythmes.',
      '8': 'Déjà huit rythmes.',
      '9': 'Déjà neuf rythmes.',
      '10': 'Déjà dix rythmes.',
      '11': 'Déjà onze rythmes.',
      '12': 'Déjà douze rythmes.',
    }),
    callsInMany: plural({
      one: 'Déjà {n} rythme.',
      many: 'Déjà {n} de rythmes.',
      other: 'Déjà {n} rythmes.',
    }),
    chartsIn: select({
      '1': 'Déjà une mesure.',
      '2': 'Déjà deux mesures.',
      '3': 'Déjà trois mesures.',
      '4': 'Déjà quatre mesures.',
      '5': 'Déjà cinq mesures.',
      '6': 'Déjà six mesures.',
      '7': 'Déjà sept mesures.',
      '8': 'Déjà huit mesures.',
      '9': 'Déjà neuf mesures.',
      '10': 'Déjà dix mesures.',
      '11': 'Déjà onze mesures.',
      '12': 'Déjà douze mesures.',
    }),
    chartsInMany: plural({
      one: 'Déjà {n} mesure.',
      many: 'Déjà {n} de mesures.',
      other: 'Déjà {n} mesures.',
    }),
    nothingKept:
      'Rien de cette séance n’est gardé, et «\u00a0Aujourd’hui\u00a0» ne change\u00a0pas.',

    // ── The sound taken away in the middle of a run ──
    soundStopped: 'Le son s’est\u00a0arrêté',
    stopCause: select({
      headphones: 'Casque déconnecté',
      route: 'Le son est passé sur une autre sortie',
      away: 'Mercury Pitch était en arrière-plan',
      interrupted: 'Un autre son a pris sa place',
    }),
    runPaused: 'la séance est en\u00a0pause',
    waiting: select({
      pair: 'Je t’attends. Cette paire reprend depuis le\u00a0début.',
      one: 'Je t’attends. Cette question reprend depuis le\u00a0début.',
      kept: 'Je t’attends. Rien n’est\u00a0perdu.',
    }),
    answersKept: 'Tes réponses jusqu’ici sont\u00a0gardées.',
    onSpeaker:
      '«\u00a0Reprendre\u00a0» fait passer le son par le haut-parleur\u00a0; au casque, le résultat est plus\u00a0fidèle.',

    // ── A calibration, before it starts ──
    calibrationSub:
      'Scellée. Le seul résultat qui pose une marque sur la\u00a0colonne.',
    quietSpot: select({
      pair: 'Trouve un endroit silencieux. Une seule écoute par\u00a0paire.',
      question:
        'Trouve un endroit silencieux. Une seule écoute par\u00a0question.',
    }),
    staircasesHead: 'Trois escaliers, mélangés',
    staircasesLine: 'Environ 50 questions, à peu près trois minutes',
    onceHead: 'Ni aide ni réécoute avant la\u00a0réponse',
    onceLine: select({
      pair: 'Après ta réponse, tu peux réécouter la\u00a0paire.',
      question: 'Après ta réponse, tu peux réécouter la\u00a0question.',
    }),
    headphonesHead: 'Le casque aide',
    headphonesLine:
      'Un petit haut-parleur brouille les écarts les plus\u00a0fins.',
    marksHead: 'Une marque sur la\u00a0colonne',
    marksLine: 'La calibration scelle où tu en es\u00a0maintenant.',
    marksLineFrom:
      'L’estimation de tes séances\u00a0: {estimate}. La calibration scelle où tu en es\u00a0maintenant.',
    stopHead: 'Arrête quand tu veux',
    stopLine:
      'Rien n’est gardé avant la fin. La colonne reste sans\u00a0marque.',
    stopLineAt:
      'Rien n’est gardé avant la fin. La colonne reste à\u00a0{index}.',
    // `Lancer la calibration` is wider than the button.
    notNow: 'Pas maintenant',
    beginCalibration: 'Calibrer',

    // ── On a plate: what the number means ──
    meaning: select({
      home: 'Avec quelle sûreté tu situes une note dans sa\u00a0tonalité.',
      gravity:
        'Avec quelle sûreté tu situes n’importe quelle note sur une\u00a0tonalité.',
      'the-pull': 'Avec quelle sûreté tu sens où une note veut\u00a0aller.',
      cadence:
        'Avec quelle sûreté tu nommes une suite d’accords à\u00a0l’oreille.',
      bassline:
        'Avec quelle sûreté tu suis les fondamentales sous une\u00a0chanson.',
      leap: 'Avec quelle sûreté tu nommes la distance entre deux\u00a0notes.',
      contour:
        'Avec quelle sûreté tu entends dans quel sens va une\u00a0mélodie.',
      echo: 'Avec quelle sûreté tu retiens une phrase et la\u00a0reproduis.',
      stack: 'Avec quelle sûreté tu entends le type d’un\u00a0accord.',
      pulse: 'Avec quelle netteté tu reproduis un\u00a0rythme.',
      chart: 'Avec quelle netteté tu tapes un rythme\u00a0écrit.',
      subdivide: 'Avec quelle sûreté tu entends la\u00a0métrique.',
    }),
    indexMeaning:
      'Ton oreille, dans un nombre qui ne sait pas te\u00a0flatter.',

    // ── A number against the one before ──
    higherIsBetter: 'plus c’est haut, mieux\u00a0c’est',
    firstReadingHere: 'Ton premier résultat ici',
    compared: select({
      same: 'Comme la dernière fois ({reading})',
      finer: 'Plus fin que la dernière fois ({reading})',
      coarser: 'Moins fin que la dernière fois ({reading})',
      more: 'Plus que la dernière fois ({reading})',
      fewer: 'Moins que la dernière fois ({reading})',
    }),
    moved: select({
      up: '{by} de plus (avant\u00a0: {before})',
      down: '{by} de moins (avant\u00a0: {before})',
      same: 'Comme avant, {before}',
    }),
    sealedMoved: select({
      up: '{by} de plus (avant\u00a0: {before}, scellé le {date})',
      down: '{by} de moins (avant\u00a0: {before}, scellé le {date})',
      same: 'Comme avant, {before}, scellé le {date}',
    }),
    firstMark: 'La première marque sur la\u00a0colonne',
    sealedSmallPrint:
      'L’entraînement déplace la ligne pâle. Cette marque reste jusqu’à ta prochaine calibration.',

    // ── A run, counted: `12 questions · 9 justes · sans réécoute` ──
    // An adjective stands after the number, so the form for a million has no
    // `de`.
    named: plural({
      one: '{n} juste',
      many: '{n} justes',
      other: '{n} justes',
    }),
    tapped: plural({
      one: '{n} juste',
      many: '{n} justes',
      other: '{n} justes',
    }),
    sang: plural({
      one: '{n} juste',
      many: '{n} justes',
      other: '{n} justes',
    }),
    tappedBackClean: plural({
      one: '{n} sans faute',
      many: '{n} sans faute',
      other: '{n} sans faute',
    }),
    tappedClean: plural({
      one: '{n} sans faute',
      many: '{n} sans faute',
      other: '{n} sans faute',
    }),
    questions: plural({
      one: '{n} question',
      many: '{n} de questions',
      other: '{n} questions',
    }),
    turns: plural({
      one: '{n} inversion',
      many: '{n} d’inversions',
      other: '{n} inversions',
    }),
    noReplays: 'sans réécoute',
    replays: plural({
      one: '{n} réécoute',
      many: '{n} de réécoutes',
      other: '{n} réécoutes',
    }),
    trackNoReading: 'aucun résultat',

    // ── Where it slipped ──
    missedOnce: '1 à côté, à {level}',
    missesAbove: plural({
      one: '{n} à côté, jamais au-dessus de {level}',
      many: '{n} à côté, jamais au-dessus de {level}',
      other: '{n} à côté, jamais au-dessus de {level}',
    }),
    missesBelow: plural({
      one: '{n} à côté, jamais en dessous de {level}',
      many: '{n} à côté, jamais en dessous de {level}',
      other: '{n} à côté, jamais en dessous de {level}',
    }),
    times: select({
      '1': 'une fois',
      '2': 'deux fois',
      '3': 'trois fois',
      '4': 'quatre fois',
      '5': 'cinq fois',
      '6': 'six fois',
      '7': 'sept fois',
      '8': 'huit fois',
      '9': 'neuf fois',
      '10': 'dix fois',
      '11': 'onze fois',
      '12': 'douze fois',
    }),
    timesMany: plural({
      one: '{n} fois',
      many: '{n} de fois',
      other: '{n} fois',
    }),
    slipped: select({
      '1': '{expected}\u00a0: tu as entendu {answered}, une\u00a0fois.',
      '2': '{expected}\u00a0: tu as entendu {answered}, deux\u00a0fois.',
      '3': '{expected}\u00a0: tu as entendu {answered}, trois\u00a0fois.',
      '4': '{expected}\u00a0: tu as entendu {answered}, quatre\u00a0fois.',
      '5': '{expected}\u00a0: tu as entendu {answered}, cinq\u00a0fois.',
      '6': '{expected}\u00a0: tu as entendu {answered}, six\u00a0fois.',
      '7': '{expected}\u00a0: tu as entendu {answered}, sept\u00a0fois.',
      '8': '{expected}\u00a0: tu as entendu {answered}, huit\u00a0fois.',
      '9': '{expected}\u00a0: tu as entendu {answered}, neuf\u00a0fois.',
      '10': '{expected}\u00a0: tu as entendu {answered}, dix\u00a0fois.',
      '11': '{expected}\u00a0: tu as entendu {answered}, onze\u00a0fois.',
      '12': '{expected}\u00a0: tu as entendu {answered}, douze\u00a0fois.',
    }),
    slippedMany: plural({
      one: '{expected}\u00a0: tu as entendu {answered}, {n}\u00a0fois.',
      many: '{expected}\u00a0: tu as entendu {answered}, {n} de\u00a0fois.',
      other: '{expected}\u00a0: tu as entendu {answered}, {n}\u00a0fois.',
    }),

    // ── Merc, beside a plate ──
    nothingToRead: 'Pas encore de résultat. Recommence quand tu\u00a0veux.',
    read: select({
      first: '{reading}. Un premier\u00a0résultat.',
      steady: '{reading}. Stable.',
      finer: '{reading}. Plus fin que la dernière\u00a0fois.',
      more: '{reading}. C’est plus que la dernière\u00a0fois.',
      worse:
        '{reading}. Une séance, c’est la météo du jour\u00a0; c’est la tendance qui\u00a0compte.',
    }),
    nothingKeptYet: 'Rien n’est gardé. Recommence quand tu\u00a0veux.',
    rated: select({
      up: '{rating}, {by} de\u00a0plus.',
      down: '{rating}, {by} de\u00a0moins. Une cote, ça\u00a0respire.',
      same: '{rating}, stable.',
    }),
    glassMarked: 'La marque est posée\u00a0: {index}.',

    // ── A practice on one slip ──
    practise:
      'Travailler «\u00a0{expected}\u00a0» contre «\u00a0{answered}\u00a0»',
    onlyThese:
      'Cette fois, seulement «\u00a0{first}\u00a0» et «\u00a0{second}\u00a0». Nomme ce que tu\u00a0entends.',
    tally: plural({
      one: '{right} sur {n}.',
      many: '{right} sur {n}.',
      other: '{right} sur {n}.',
    }),
    tallyClean: plural({
      one: '{right} sur {n}. Sans\u00a0faute.',
      many: '{right} sur {n}. Sans\u00a0faute.',
      other: '{right} sur {n}. Sans\u00a0faute.',
    }),
    untouched:
      'Ne compte pas pour la cote de «\u00a0{drill}\u00a0»\u00a0: elle reste à\u00a0{rating}',
    untouchedSet:
      'Ne compte pas pour la cote de «\u00a0{drill}\u00a0» sur cette sélection\u00a0: elle reste à\u00a0{rating}',
    untouchedVoice:
      'Ne compte pas pour ta cote à la voix\u00a0: elle reste à\u00a0{rating}',
    untouchedVoiceSet:
      'Ne compte pas pour ta cote à la voix sur cette sélection\u00a0: elle reste à\u00a0{rating}',
  } satisfies Translation<MercLinesMessages>,
  { sameAsEnglish: ['questions'] },
)
