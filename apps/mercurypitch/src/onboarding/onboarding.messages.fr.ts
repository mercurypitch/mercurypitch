// ============================================================
// The native onboarding, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Merc's lines keep the English order and about its length.
//
//   « aaa », « ouuu »   the vowels Merc sings for 'ahh' and 'ooo', as a
//                       French reader says them
//   un {note}           a note's name is masculine, whichever article the
//                       English takes
//   la, les             the note, or the notes: `Tiens-la.`
//
// The lines beside the melody (BUDGETS) were counted in rows, not only in
// characters: each takes three at most on a phone 360 px wide.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { OnboardingMessages } from './onboarding.messages'

export const MESSAGES = registerCatalog('i18n:onboarding.fr', {
  title: 'Ta première note',
  skip: 'Passer',
  stepOf: 'Étape {step} sur {steps}',

  // ── The first note ──
  hello: 'Salut, moi c’est Merc.',
  startHere: 'Commence ici\u00a0: la salle de chant.',
  ask: 'Chante-moi une note, celle que tu veux.',
  example: 'Exemple',
  hearExample: 'Écouter l’exemple',
  sing: 'Chanter une note',
  listens: 'Merc t’écoute chanter et dessine la hauteur de ta voix à l’écran.',
  opening: 'Ouverture du micro',
  listening: 'Micro actif. Appuie pour arrêter',
  micListening: 'Micro actif',
  stopsItself: 'Le micro s’arrête tout seul. Pas besoin d’appuyer.',
  hold: 'Tiens cette note.',
  holdLonger: 'Tiens-la encore un peu.',
  comeCloser: 'Je n’entends pas bien ta note. Approche un peu.',
  anyNote: 'Peu importe la note. Dis «\u00a0aaa\u00a0» et tiens-la.',
  missed: 'Je n’ai pas entendu de note. Appuie sur le micro et réessaie.',
  // Of a note and of a range, so it agrees with neither.
  gotIt: 'C’est bon',
  findRange: 'Trouver ma tessiture',
  findRangeAgain: 'Remesurer ma tessiture',
  skipped: 'Pas de souci. On va plutôt chanter une phrase.',
  skippedToKeep: 'C’est ici quand tu veux.',
  withoutMic: 'Continuer sans micro',
  micOff: 'Je ne t’entends pas. Le micro est désactivé dans les réglages.',
  micStillOff:
    'Toujours désactivé. Active «\u00a0Micro\u00a0» dans les réglages.',
  micFailed: 'Le micro ne s’est pas ouvert. Une autre app l’utilise peut-être.',
  micStillFailed:
    'Il ne s’ouvre toujours pas. Ferme l’autre app, puis réessaie.',
  voicePromise: select({
    phone: 'Ta voix reste sur ce téléphone.',
    iPad: 'Ta voix reste sur cet iPad.',
    tablet: 'Ta voix reste sur cette tablette.',
  }),
  heard: select({ a: 'C’est un {note}.', an: 'C’est un {note}.' }),
  noteMeaning:
    '{note} est le nom de ta note. Plus une note est aiguë, plus son chiffre est élevé.',

  // ── The range ──
  rangeTitle: 'Ta tessiture',
  rangeOffer: 'Trouve ta tessiture et découvre ton empreinte vocale',
  // `sans forcer`: how a French singing teacher says to go only as far as
  // the voice goes with ease.
  slideDown:
    'Commence près de ta voix parlée. Fais-la glisser vers le bas sans forcer.',
  slideUp: 'Maintenant, fais glisser ta voix vers le haut sans forcer.',
  slideUpDeep:
    'Maintenant, vers le haut. Arrête avant que ta voix s’amincisse ou craque.',
  slideDownNudge:
    'Une note confortable sur «\u00a0ouuu\u00a0», puis fais-la glisser vers le bas.',
  slideUpNudge:
    'La même note sur «\u00a0ouuu\u00a0», puis fais-la glisser vers le haut.',
  listenFirst: 'Écoute d’abord, puis essaie.',
  mercsTurnSing: 'Au tour de Merc. Appuie pour chanter tout de suite',
  unheard:
    'Je n’ai pas pu te suivre. Appuie sur le micro et fais glisser un «\u00a0ouuu\u00a0».',
  narrow:
    'C’est resté près d’une seule note. Appuie sur le micro et va plus loin.',
  seeVoice: 'Voir ma voix',
  rangeLine: 'De {low} à {high}. C’est ta tessiture du jour.',
  rangeMeaning: 'De ta note la plus grave à la plus aiguë\u00a0: {span}.',

  spanUnder: 'moins d’une octave',
  spanWhole: select({
    '1': 'environ une octave',
    '2': 'environ deux octaves',
    '3': 'environ trois octaves',
    '4': 'environ quatre octaves',
    '5': 'environ cinq octaves',
    '6': 'environ six octaves',
    '7': 'environ sept octaves',
    '8': 'environ huit octaves',
    '9': 'environ neuf octaves',
    '10': 'environ dix octaves',
  }),
  spanWholeMany: plural({
    one: 'environ {n} octave',
    many: 'environ {n} d’octaves',
    other: 'environ {n} octaves',
  }),
  spanAndHalf: select({
    '1': 'environ une octave et demie',
    '2': 'environ deux octaves et demie',
    '3': 'environ trois octaves et demie',
    '4': 'environ quatre octaves et demie',
    '5': 'environ cinq octaves et demie',
    '6': 'environ six octaves et demie',
    '7': 'environ sept octaves et demie',
    '8': 'environ huit octaves et demie',
    '9': 'environ neuf octaves et demie',
    '10': 'environ dix octaves et demie',
  }),
  spanAndHalfMany: plural({
    one: 'environ {n} octave et demie',
    many: 'environ {n} d’octaves et demie',
    other: 'environ {n} octaves et demie',
  }),

  // ── The reveal ──
  revealTitle: 'Ta voix',
  // Said of the voice, never of the singer.
  voiceType: select({
    Bass: 'Voix de basse',
    'Bass-baritone': 'Voix de baryton-basse',
    Baritone: 'Voix de baryton',
    Tenor: 'Voix de ténor',
    Alto: 'Voix d’alto',
    'Mezzo-soprano': 'Voix de mezzo-soprano',
    Soprano: 'Voix de soprano',
  }),
  rangeSubline: 'De {low} à {high} · {span}',
  twinLabel: 'Ta voix jumelle',
  // The no-break space keeps the last word from a line of its own.
  twinMeaning: 'Une voix célèbre à la tessiture\u00a0voisine.',
  voiceprint: 'Voilà ton empreinte vocale. Elle évolue avec ta pratique.',
  keepVoiceprint: 'Garder mon empreinte vocale',
  singWithMerc: 'Chanter une phrase avec Merc',
  continue: 'Continuer',
  share: 'Partager',
  shareTitle: 'Mon empreinte vocale',
  shareTwin: 'Ma voix jumelle\u00a0: {twin}',
  shareRange: 'Ma tessiture va de {low} à {high}.',
  linkCopied: 'Lien copié.',
  shareFailed: 'Le menu de partage n’a pas pu s’ouvrir.',

  // ── The sung line ──
  lineTitle: 'Chante une phrase',
  // Of the whole phrase and of the three notes, so without a noun.
  lineAsk: 'Écoute d’abord, puis chante à ton tour.',
  lineAskAgain: 'Encore une fois. Écoute, puis chante à ton tour.',
  lineGo: 'Tu débutes\u00a0? Réécoute plusieurs fois ou essaie trois notes.',
  threeGo: 'Trois notes qui descendent. Réécoute autant que tu veux.',
  lineHow: 'Merc la chante d’abord, puis c’est à toi.',
  singLine: 'Chanter la phrase',
  singBack: 'Chanter à mon tour',
  hearAgain: 'Réécouter',
  threeNotes: 'Trois notes',
  wholeLine: 'Toute la phrase',
  mercsTurn: 'Au tour de Merc',
  humAlong: 'Fredonne avec Merc si tu veux. Cette partie ne compte pas.',
  turnNext: 'Juste après, c’est à toi.',
  yourTurn: 'À toi. Chante après le\u00a0décompte.',
  getReady: 'Prépare-toi',
  getReadyStop: 'Prépare-toi. Appuie pour arrêter',
  lineUnheard:
    'Je n’ai rien entendu. Appuie sur le micro et chante à ton tour.',
  again: 'Encore une fois',
  tryThree: 'Essayer trois notes',
  // The total picks the form, so nothing agrees with `{hit}`.
  lineScore: plural({
    one: 'Notes justes\u00a0: {hit} sur {n}',
    many: 'Notes justes\u00a0: {hit} sur {n}',
    other: 'Notes justes\u00a0: {hit} sur {n}',
  }),

  // `Les trois.` alone could be anything, so the notes are named.
  allClean: select({
    '0': 'Aucune note. Sans faute.',
    '1': 'Une seule note. Sans faute.',
    '2': 'Les deux notes. Sans faute.',
    '3': 'Les trois notes. Sans faute.',
    '4': 'Les quatre notes. Sans faute.',
    '5': 'Les cinq notes. Sans faute.',
    '6': 'Les six notes. Sans faute.',
    '7': 'Les sept notes. Sans faute.',
    '8': 'Les huit notes. Sans faute.',
    '9': 'Les neuf notes. Sans faute.',
    '10': 'Les dix notes. Sans faute.',
  }),
  allCleanMany: plural({
    one: '{n} note. Sans faute.',
    many: '{n} de notes. Sans faute.',
    other: 'Les {n} notes. Sans faute.',
  }),
  nearlyHairFlat: 'Presque toutes. Les autres, un cheveu trop basses.',
  nearlyFlat:
    'Presque toutes. Les autres, trop basses\u00a0: chante-les plus haut.',
  nearlyHairSharp: 'Presque toutes. Les autres, un cheveu trop hautes.',
  nearlySharp:
    'Presque toutes. Les autres, trop hautes\u00a0: chante-les plus bas.',
  nearlyUnsung: 'Presque toutes. Les autres sont passées sans toi.',
  nearlyMixed: 'Presque toutes. Pour les autres, écoute encore une fois.',
  startHighFlat: 'Bon début. Dans l’aigu, monte encore un peu.',
  startFlatLittle: plural({
    one: 'Bon début. Une note un peu basse\u00a0: chante-la plus haut.',
    many: 'Bon début. Des notes un peu basses\u00a0: chante-les plus haut.',
    other: 'Bon début. Des notes un peu basses\u00a0: chante-les plus haut.',
  }),
  startFlat: plural({
    one: 'Bon début. Une note trop basse\u00a0: chante-la plus haut.',
    many: 'Bon début. Des notes trop basses\u00a0: chante-les plus haut.',
    other: 'Bon début. Des notes trop basses\u00a0: chante-les plus haut.',
  }),
  startSharpLittle: plural({
    one: 'Bon début. Une note un peu haute\u00a0: chante-la plus bas.',
    many: 'Bon début. Des notes un peu hautes\u00a0: chante-les plus bas.',
    other: 'Bon début. Des notes un peu hautes\u00a0: chante-les plus bas.',
  }),
  startSharp: plural({
    one: 'Bon début. Une note trop haute\u00a0: chante-la plus bas.',
    many: 'Bon début. Des notes trop hautes\u00a0: chante-les plus bas.',
    other: 'Bon début. Des notes trop hautes\u00a0: chante-les plus bas.',
  }),
  startUnsung: plural({
    one: 'Bon début. Il manque une note\u00a0: chante-les toutes.',
    many: 'Bon début. Il manque des notes\u00a0: chante-les toutes.',
    other: 'Bon début. Il manque des notes\u00a0: chante-les toutes.',
  }),
  startMixed: 'Bon début. Réécoute, puis chante comme moi, note pour note.',
  warmingUp: 'Ta voix s’échauffe encore. Réessaie.',
  warmingUpLine: 'Ta voix s’échauffe encore. Essaie d’abord trois notes.',

  // ── What to do next ──
  nextTitle: 'Chanter juste ne fait pas tout',
  nextSays:
    'Le souffle, le timbre, le rythme et l’émotion comptent aussi. Exercices et chansons font travailler tout ça.',
  doorWarmUp: 'S’échauffer',
  // `en`, not `dans`: how long it takes, not when it starts.
  doorWarmUpLine: plural({
    one: 'Le souffle, le timbre et une note stable, en {n}\u00a0min environ.',
    many: 'Le souffle, le timbre et une note stable, en {n}\u00a0min environ.',
    other: 'Le souffle, le timbre et une note stable, en {n}\u00a0min environ.',
  }),
  doorEar: 'Travailler mon oreille',
  doorEarLine: 'Mieux entendre les notes et le rythme, pour mieux les chanter.',
  doorSong: 'Chanter en karaoké',
  doorSongLine: 'Suis les paroles et vois la hauteur de ta voix en chantant.',
  allRooms: 'Voir toutes les salles',
} satisfies Translation<OnboardingMessages>)
