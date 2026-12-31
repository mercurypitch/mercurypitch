// ============================================================
// Voice Mirror's start screens, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.9). A `chanteur` is a man, so a famous singer is `une voix
// célèbre`. In the title of that door the verb shines with the last words: it
// would stand alone at the end of the first line. A friend's name never
// follows `de`, which would have to be `d’` before a vowel (section 2).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorStartMessages } from './mirror-start.messages'

export const MESSAGES = registerCatalog('i18n:mirror-start.fr', {
  // ── The doors ──
  headline: select({
    'vocal-range': 'Trouve ta {lit}',
    'voice-type': 'Trouve ton {lit}',
    'singer-match': 'Quelle voix célèbre {lit}',
    'voice-mirror': 'Découvre ta {lit}',
    'free-sing': 'Chante {lit}',
  }),
  lit: select({
    'vocal-range': 'tessiture.',
    'voice-type': 'type de voix.',
    'singer-match': 'a ta tessiture\u00a0?',
    'voice-mirror': 'voix jumelle.',
    'free-sing': 'tout\u00a0simplement.',
  }),
  lede: select({
    'vocal-range':
      'Fais glisser ta voix de ta note la plus grave à la plus aiguë, sans forcer. Le résultat donne d’abord ces deux notes, les demi-tons qui les séparent et, à titre indicatif, ton type de voix. Deux petites étapes de plus mesurent ta précision et ta\u00a0stabilité.',
    'voice-type':
      'Fais glisser ta voix de ta note la plus grave à la plus aiguë, sans forcer. Le résultat montre lequel des six types de voix, de la basse au soprano, ta tessiture recoupe le plus\u00a0: un repère, pas un jugement. Deux petites étapes de plus mesurent ta précision et ta\u00a0stabilité.',
    'singer-match':
      'Fais glisser ta voix de ta note la plus grave à la plus aiguë, puis redescends, sans forcer. Nous mesurons les notes que tu atteins vraiment, situons ta tessiture parmi six types de voix et te présentons une voix célèbre du même type, sur une carte à garder ou à\u00a0partager.',
    'voice-mirror':
      'Trois petites étapes à chanter\u00a0: nous mesurons ta tessiture, te présentons une voix célèbre du même type que la tienne, puis dessinons ton empreinte vocale, que tu peux\u00a0partager.',
    'free-sing':
      'Quarante secondes de ce que tu veux, même ce que tu chantes sous la douche. Pas de notes à atteindre, pas de score\u00a0: nous mesurons la tessiture que tu utilises vraiment, la note où tu reviens toujours et la durée de tes\u00a0phrases.',
  }),
  start: select({
    'vocal-range': 'Mesurer ma tessiture',
    'voice-type': 'Trouver mon type\u00a0de\u00a0voix',
    'singer-match': 'Découvrir qui a ma\u00a0tessiture',
    'voice-mirror': 'Trouver ma voix\u00a0jumelle',
    'free-sing': 'Chanter tout simplement\u00a0·\u00a040\u00a0s',
  }),
  howItWorks: select({
    'vocal-range': 'Comment se passe le test',
    'voice-type': 'Comment se passe le test',
    'singer-match': 'Comment ça marche',
    'voice-mirror': 'Comment ça marche',
    'free-sing': 'Comment ça marche',
  }),
  breakGlass: 'Brise le verre avec ta voix',

  // ── The "i" in the corner ──
  privacy: 'Confidentialité\u00a0: ce que deviennent tes données audio',
  onlyYou: 'Personne d’autre ne t’entend.',
  analyzedHere: 'L’analyse se fait ici même, dans ton\u00a0navigateur.',

  // ── A voiceprint that somebody sent ──
  sentToYou: 'Quelqu’un t’a envoyé ceci',
  twinOf: '{name} a pour voix jumelle {singer}',
  theirTwin: 'Sa voix jumelle\u00a0: {singer}',
  voiceprintOf: '{name} et son empreinte vocale',
  theirVoiceprint: 'Son empreinte vocale',
  octaves: plural({
    one: '{n}\u00a0octave',
    many: '{n}\u00a0d’octaves',
    other: '{n}\u00a0octaves',
  }),
  semitones: plural({
    one: '{n}\u00a0demi-ton',
    many: '{n}\u00a0de demi-tons',
    other: '{n}\u00a0demi-tons',
  }),
  firstStep:
    'Chante quelques notes\u00a0: nous mesurons ta tessiture et te présentons une voix célèbre du même type que la\u00a0tienne.',
  secondStep:
    'Continue environ une minute\u00a0: nous mesurons aussi ta précision et ta stabilité, et la prochaine fois, tu auras un score à\u00a0battre.',
  meetYours: 'Découvrir ma voix',
} satisfies Translation<MirrorStartMessages>)
