// ============================================================
// Span, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A phrase given back whole is `en mémoire`, one that slips `coince`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SpanDrillMessages } from './span-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-span-drill.fr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · mémoire',
  description:
    'Une cadence installe la tonalité, puis tu entends une phrase, avec autant de notes que l’escalier en demande. Reproduis-la dans l’ordre sur la gamme\u00a0; tant que la dernière note manque, tu peux en effacer une. Si tu en retiens deux de suite en entier, la suivante s’allonge d’une note\u00a0; si ça coince, elle raccourcit. Le résultat est le nombre de notes en mémoire\u00a0: la plus longue phrase que ton oreille garde tout entière.',

  // ── Before the first question ──
  prompt: plural({
    one: 'D’abord, une phrase de {n}\u00a0note. Reproduis-\u2060la en entier, et elle s’allonge tant que tu\u00a0suis.',
    many: 'D’abord, une phrase de {n} de\u00a0notes. Reproduis-\u2060la en entier, et elle s’allonge tant que tu\u00a0suis.',
    other:
      'D’abord, une phrase de {n}\u00a0notes. Reproduis-\u2060la en entier, et elle s’allonge tant que tu\u00a0suis.',
  }),
  singNote:
    'Quand la phrase est finie, chante-la ou joue-la à ton rythme\u00a0: ta réponse montre chaque note que le micro entend, et elle se termine toute seule après un moment de silence, ou avec «\u00a0Terminé\u00a0». Une séance chantée est seulement un entraînement, avec un résultat à part, à la voix\u00a0; la calibration se fait toujours sur les touches.',

  // ── The staircase's level ──
  caption: 'Longueur',

  // ── The verdict, said over the stage ──
  held: plural({
    one: 'En mémoire. {n} note\u00a0: {phrase}.',
    many: 'En mémoire. {n} de notes\u00a0: {phrase}.',
    other: 'En mémoire. Les {n} notes\u00a0: {phrase}.',
  }),
  slippedTapped: plural({
    one: 'Ça coince à la note {note}\u00a0sur\u00a0{n}. C’était {phrase}. Ta réponse\u00a0: {answer}.',
    many: 'Ça coince à la note {note}\u00a0sur\u00a0{n}. C’était {phrase}. Ta réponse\u00a0: {answer}.',
    other:
      'Ça coince à la note {note}\u00a0sur\u00a0{n}. C’était {phrase}. Ta réponse\u00a0: {answer}.',
  }),
  slippedSang: plural({
    one: 'Ça coince à la note {note}\u00a0sur\u00a0{n}. C’était {phrase}. Tu as chanté {answer}.',
    many: 'Ça coince à la note {note}\u00a0sur\u00a0{n}. C’était {phrase}. Tu as chanté {answer}.',
    other:
      'Ça coince à la note {note}\u00a0sur\u00a0{n}. C’était {phrase}. Tu as chanté {answer}.',
  }),
  slippedSilent: plural({
    one: 'Ça coince à la note {note}\u00a0sur\u00a0{n}. C’était {phrase}.',
    many: 'Ça coince à la note {note}\u00a0sur\u00a0{n}. C’était {phrase}.',
    other: 'Ça coince à la note {note}\u00a0sur\u00a0{n}. C’était {phrase}.',
  }),
} satisfies Translation<SpanDrillMessages>)
