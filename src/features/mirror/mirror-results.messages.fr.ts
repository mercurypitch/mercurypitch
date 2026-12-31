// ============================================================
// Voice Mirror's results, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.9). Of two numbers in a line the noun goes first, `Notes justes :
// 3 sur 5` (section 6). What a held note does is said of the note, `descendue`
// or `montée`, and what somebody likes to sing of the voice: neither tells of
// a man or a woman. `légende` is the word for a caption, and would read as a
// famous singer's or a map's, so the picture has `texte`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorResultsMessages } from './mirror-results.messages'

export const MESSAGES = registerCatalog(
  'i18n:mirror-results.fr',
  {
    // ── The two scores ──
    lamp: select({
      bullseye: '{note}\u00a0: pile sur la note',
      hit: '{note}\u00a0: sur la note',
      close: '{note}\u00a0: presque',
      miss: '{note}\u00a0: à côté',
      'no-voice': '{note}\u00a0: aucune note entendue',
    }),
    hits: plural({
      one: 'Notes justes, à un tiers de demi-ton près\u00a0: {hits}\u00a0sur\u00a0{n}.',
      many: 'Notes justes, à un tiers de demi-ton près\u00a0: {hits}\u00a0sur\u00a0{n}.',
      other:
        'Notes justes, à un tiers de demi-ton près\u00a0: {hits}\u00a0sur\u00a0{n}.',
    }),
    baseline: 'Ça se travaille, et c’est un vrai point de\u00a0départ.',
    scoop:
      'Tu prends les notes par en dessous, pendant environ {ms}\u00a0ms. Essaie d’arriver directement\u00a0dessus.',
    onset:
      'Entrée nette\u00a0: tu es sur la note en {ms}\u00a0ms\u00a0environ.',
    driftFlat: plural({
      one: 'Ta note tenue est descendue d’environ {drift}\u00a0¢ par seconde, avec un tremblement de ±{n}\u00a0¢.',
      many: 'Ta note tenue est descendue d’environ {drift}\u00a0¢ par seconde, avec un tremblement de ±{n}\u00a0¢.',
      other:
        'Ta note tenue est descendue d’environ {drift}\u00a0¢ par seconde, avec un tremblement de ±{n}\u00a0¢.',
    }),
    driftSharp: plural({
      one: 'Ta note tenue est montée d’environ {drift}\u00a0¢ par seconde, avec un tremblement de ±{n}\u00a0¢.',
      many: 'Ta note tenue est montée d’environ {drift}\u00a0¢ par seconde, avec un tremblement de ±{n}\u00a0¢.',
      other:
        'Ta note tenue est montée d’environ {drift}\u00a0¢ par seconde, avec un tremblement de ±{n}\u00a0¢.',
    }),
    vibratoIs: plural({
      one: 'Vibrato\u00a0: {rate}\u00a0Hz, ±{n}\u00a0cent. C’est un atout, et il ne fait pas baisser ton\u00a0score.',
      many: 'Vibrato\u00a0: {rate}\u00a0Hz, ±{n}\u00a0de\u00a0cents. C’est un atout, et il ne fait pas baisser ton\u00a0score.',
      other:
        'Vibrato\u00a0: {rate}\u00a0Hz, ±{n}\u00a0cents. C’est un atout, et il ne fait pas baisser ton\u00a0score.',
    }),
    noRange:
      'Cette fois, ta tessiture n’a pas pu être mesurée. Le plus souvent, un endroit plus silencieux\u00a0suffit.',

    // ── The picture, and the voice twin on its back ──
    voiceprintSays: 'Ton empreinte vocale\u00a0: {readings}',
    semitones: plural({
      one: '{n}\u00a0demi-ton',
      many: '{n}\u00a0demi-tons',
      other: '{n}\u00a0demi-tons',
    }),
    score: select({
      accuracy: 'précision {score}',
      steadiness: 'stabilité {score}',
    }),
    voiceprint: 'Ton empreinte vocale',
    reveal: 'Dévoiler ma voix jumelle',
    showVoiceprint: 'Afficher mon empreinte vocale',
    tapToMeet: 'appuie pour découvrir ta voix\u00a0jumelle',
    flipBack: 'appuie pour revenir à ton empreinte\u00a0vocale',
    typeAndTwin: '{type} · comme {singer}',
    onlyAHint:
      'Un rapprochement ludique. Le type de voix et la voix jumelle ne dépendent pas que de la tessiture\u00a0: ce n’est qu’un\u00a0repère.',

    // ── The range test's own answer ──
    rangeResult: 'Résultat du test',
    yourRange: 'Ta tessiture vocale\u00a0: {notes}',
    closest: 'type le plus proche\u00a0:\u00a0{type}',
    rangeNote:
      'Le type de voix est un simple repère, pas un jugement\u00a0: les notes où ta voix est à l’aise et son timbre comptent aussi. Ta précision et ta stabilité t’attendent plus bas sur la\u00a0page.',

    // ── The buttons ──
    share: 'Partager ma\u00a0carte',
    shareHint: 'Partager la carte de mon empreinte vocale, sans portrait',
    shareTwin: 'Avec ma voix\u00a0jumelle',
    shareTwinHint:
      'Partager la carte avec le portrait de ma voix jumelle derrière les données',
    copyLink: 'Copier le lien',
    copyLinkHint: 'Copier un lien qui ouvre cette empreinte vocale',
    openApp: 'Ouvrir MercuryPitch',
    options: 'Options',
    startOver: 'Recommencer',
    saved:
      'Ton empreinte vocale est gardée sur cet appareil. Reviens quand tu veux pour voir ce qui a\u00a0changé.',

    // ── The options of the picture ──
    optionsTitle: 'Options de la carte',
    closeOptions: 'Fermer les options de la carte',
    trace: 'Courbe de la voix',
    traceHint: 'Le trajet de ta voix, dessiné sur la\u00a0carte.',
    story: 'Format story',
    storyHint:
      'Une carte haute, en 9:16, pour les stories, au lieu du\u00a0carré.',
    twinTrace: 'Courbe sur le portrait',
    twinTraceHint: 'Sans elle, le visage de ta voix jumelle reste\u00a0dégagé.',
    twinData: 'Données sur le portrait',
    twinDataHint:
      'La tessiture, la précision et la stabilité, à la place du\u00a0texte.',
    copyCard: 'Copier l’image de la carte',

    // ── Free Sing ──
    freeSing: 'Chant libre',
    inUse: 'tessiture\u00a0utilisée',
    livesAround:
      'Ta voix tourne autour de {note} · zone\u00a0confortable\u00a0: {notes}',
    breath: 'Souffle',
    style: 'Style',
    vibrato: 'Vibrato',
    phrases: plural({
      one: '{n}\u00a0phrase\u00a0: {median}\u00a0s en général, {longest}\u00a0s au\u00a0plus.',
      many: '{n}\u00a0de phrases\u00a0: {median}\u00a0s en général, {longest}\u00a0s au\u00a0plus.',
      other:
        '{n}\u00a0phrases\u00a0: {median}\u00a0s en général, {longest}\u00a0s au\u00a0plus.',
    }),
    breathSays: select({
      solid: 'Ton souffle te porte\u00a0bien.',
      building: 'C’est une base pour développer ton\u00a0souffle.',
    }),
    styleSays: select({
      mover:
        'Ta voix aime bouger\u00a0: la mélodie monte et descend\u00a0beaucoup.',
      sustainer:
        'Ta voix aime s’installer\u00a0: les notes tenues sont son\u00a0terrain.',
      both: 'Chez toi, notes tenues et mouvement\u00a0s’équilibrent.',
    }),
    vibratoFree: plural({
      one: '{rate}\u00a0Hz, ±{n}\u00a0cent sur ta note la plus longue. C’est un atout à\u00a0garder.',
      many: '{rate}\u00a0Hz, ±{n}\u00a0de\u00a0cents sur ta note la plus longue. C’est un atout à\u00a0garder.',
      other:
        '{rate}\u00a0Hz, ±{n}\u00a0cents sur ta note la plus longue. C’est un atout à\u00a0garder.',
    }),
    shareMine: 'Partager mon empreinte\u00a0vocale',
    copy: 'Copier',
    copyHint: 'Copier l’image de l’empreinte vocale dans le presse-papiers',
    singAgain: 'Chanter à nouveau',
    notEnough: 'Le micro n’a pas capté assez\u00a0de\u00a0son',
    quieterRoom:
      'Le plus souvent, un endroit plus silencieux ou une voix un peu plus forte\u00a0suffit.',
  } satisfies Translation<MirrorResultsMessages>,
  { sameAsEnglish: ['options', 'style', 'vibrato'] },
)
