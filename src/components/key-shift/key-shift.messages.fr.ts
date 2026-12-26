// ============================================================
// The key a song is sung in, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Find my key is `Trouver ma tonalité`, in « » in a sentence. What suits the
// voice is the song, moved by so many semitones.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KeyShiftMessages } from './key-shift.messages'

export const MESSAGES = registerCatalog('i18n:key-shift.fr', {
  // ── The stepper ──
  key: 'Tonalité',
  lower: 'Baisser la tonalité',
  raise: 'Monter la tonalité',
  toOriginal: 'Revenir à la tonalité d’origine',
  atOriginal: 'Tonalité 0, celle d’origine',
  fromOriginal: 'Tonalité {key}, revenir à celle d’origine',
  stretched:
    'Au-delà de ±4\u00a0demi-tons, l’accompagnement peut sonner artificiel',
  findMyKey: 'Trouver ma tonalité',
  findMyKeyTip: 'Adapter la chanson à ta voix',
  tryKey: 'Essayer {key}',
  tryKeyName: 'Trouver ma tonalité\u00a0: essayer {key}',
  fits: plural({
    one: 'Avec {n}\u00a0demi-ton, la chanson convient à ta voix',
    many: 'Avec {n} de demi-tons, la chanson convient à ta voix',
    other: 'Avec {n}\u00a0demi-tons, la chanson convient à ta voix',
  }),
  fitsLower: plural({
    one: 'Avec {n}\u00a0demi-ton, la chanson convient à ta voix si tu la chantes une octave plus bas que l’original',
    many: 'Avec {n} de demi-tons, la chanson convient à ta voix si tu la chantes une octave plus bas que l’original',
    other:
      'Avec {n}\u00a0demi-tons, la chanson convient à ta voix si tu la chantes une octave plus bas que l’original',
  }),
  fitsHigher: plural({
    one: 'Avec {n}\u00a0demi-ton, la chanson convient à ta voix si tu la chantes une octave plus haut que l’original',
    many: 'Avec {n} de demi-tons, la chanson convient à ta voix si tu la chantes une octave plus haut que l’original',
    other:
      'Avec {n}\u00a0demi-tons, la chanson convient à ta voix si tu la chantes une octave plus haut que l’original',
  }),
  keyName: select({ major: '{note} majeur', minor: '{note} mineur' }),
  unavailable: 'La tonalité ne peut pas être changée pour le\u00a0moment',

  // ── Which is your voice? ──
  voiceTitle: 'Quelle est ta voix\u00a0?',
  voiceHint:
    '«\u00a0Trouver ma tonalité\u00a0» amène la chanson dans ta tessiture. Choisis la voix la plus proche de la\u00a0tienne.',
  voiceFitsOwn:
    'La tonalité d’origine convient déjà à ta voix. Choisis une autre voix pour essayer une autre\u00a0tonalité.',
  voiceFits:
    'La tonalité {key} convient déjà à ta voix. Choisis une autre voix pour essayer une autre\u00a0tonalité.',
  backToOriginal: 'Tonalité d’origine',
  cancel: 'Annuler',

  // ── What Find my key says ──
  finding: 'L’app cherche d’abord la mélodie. Cela prend un\u00a0moment.',
  noMelodyHere:
    '«\u00a0Trouver ma tonalité\u00a0» a besoin de la mélodie de la chanson, et cet appareil ne peut pas la trouver. Règle plutôt la tonalité avec − et\u00a0+.',
  stillLoading:
    'La chanson se charge encore. Quand elle commence, appuie à nouveau sur «\u00a0Trouver ma tonalité\u00a0».',
  noMelody:
    'Aucune mélodie trouvée dans le chant\u00a0: la chanson garde sa\u00a0tonalité.',
  moved: 'La tonalité {key} convient à ta\u00a0voix.',
  alreadyOwn: 'La tonalité d’origine convient déjà à ta\u00a0voix.',
  already: 'La tonalité {key} convient déjà à ta\u00a0voix.',
  keptOwn:
    'La tonalité d’origine convient à ta voix. Comme tu as changé la tonalité entre-temps, ton choix est\u00a0gardé.',
  kept: 'La tonalité {key} convient à ta voix. Comme tu as changé la tonalité entre-temps, ton choix est\u00a0gardé.',
} satisfies Translation<KeyShiftMessages>)
