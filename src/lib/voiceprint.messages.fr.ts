// ============================================================
// A voiceprint: its readings, its picture and its link, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.9). The whole line of changes reads "Depuis le 5 oct., étendue 24 à
// 26 demi-tons · précision semblable": a comma after the day, since a short
// month has its full stop. A type of voice stands behind its noun, `tessiture
// Ténor`: `de` would have to be `d’` before `Alto`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceprintMessages } from './voiceprint.messages'

export const MESSAGES = registerCatalog('i18n:voiceprint.fr', {
  // ── The readings ──
  reading: select({
    range: 'Tessiture',
    accuracy: 'Précision',
    steadiness: 'Stabilité',
  }),
  notes: '{low} à {high}',

  // ── Painted on the picture ──
  spans: plural({
    one: 'Tessiture · {n}\u00a0demi-ton',
    many: 'Tessiture · {n}\u00a0de demi-tons',
    other: 'Tessiture · {n}\u00a0demi-tons',
  }),
  scoreIs: select({
    accuracy: 'Précision {score}',
    steadiness: 'Stabilité {score}',
  }),
  bassBaritone: 'Baryton-basse',
  like: 'comme {singer}',
  yourTwin: 'ta voix jumelle',
  typeRange: 'tessiture {type}',

  // ── What changed since the last time ──
  since: 'Depuis le {date}, {changes}',
  sameAsLast: 'Aujourd’hui, à peu près comme le {date}',
  spanMoved: plural({
    one: 'étendue {before} à {n}\u00a0demi-ton',
    many: 'étendue {before} à {n}\u00a0demi-tons',
    other: 'étendue {before} à {n}\u00a0demi-tons',
  }),
  scoreMoved: select({
    accuracy: 'précision {before} à {now}',
    steadiness: 'stabilité {before} à {now}',
  }),
  similar: select({
    span: 'étendue semblable',
    accuracy: 'précision semblable',
    steadiness: 'stabilité semblable',
  }),

  // ── Sending it ──
  title: 'Mon empreinte vocale',
  mapped: 'Voici ma voix, en image\u00a0: {link}',
  isMyTwin: 'Ma voix jumelle, c’est {singer}\u00a0: {link}',
  linkCopied:
    'Lien copié. Colle-le où tu veux\u00a0: il affiche ta\u00a0carte.',
  twinLinkCopied:
    'Lien copié. Colle-le où tu veux\u00a0: il affiche ta voix\u00a0jumelle.',
  linkNotCopied: 'Ici, le lien n’a pas pu être copié.',
} satisfies Translation<VoiceprintMessages>)
