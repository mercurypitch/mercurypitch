// ============================================================
// Leap, the drill, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// An interval inside a sentence takes its article: `Das war eine Quinte.`,
// `klang für dich wie ein Tritonus`. `Rein` is left out of the fourth and the
// fifth, as a musician leaves it out.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapDrillMessages } from './leap-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-leap-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · Intervall',
  description:
    'Zwei Töne, ein Abstand. Nenne das Intervall. Das ist die Vokabelübung dazu: „Zuhause“ schult das Hören, das du in echte Musik mitnimmst, und „Sprung“ gibt den Abständen darin ihre Namen.',

  // ── Before a run ──
  prompt: 'Zwei Töne. Nenne den Abstand zwischen ihnen.',

  // ── The answer is due ──
  question: 'Welches Intervall war das?',

  // ── An interval in a sentence ──
  inLine: select({
    'leap:m2': 'eine kleine Sekunde',
    'leap:M2': 'eine große Sekunde',
    'leap:m3': 'eine kleine Terz',
    'leap:M3': 'eine große Terz',
    'leap:P4': 'eine Quarte',
    'leap:TT': 'ein Tritonus',
    'leap:P5': 'eine Quinte',
    'leap:m6': 'eine kleine Sexte',
    'leap:M6': 'eine große Sexte',
    'leap:m7': 'eine kleine Septime',
    'leap:M7': 'eine große Septime',
    'leap:P8': 'eine Oktave',
  }),

  // ── After a miss ──
  compareAnswer: select({
    'leap:m2': 'die kleine Sekunde',
    'leap:M2': 'die große Sekunde',
    'leap:m3': 'die kleine Terz',
    'leap:M3': 'die große Terz',
    'leap:P4': 'die Quarte',
    'leap:TT': 'der Tritonus',
    'leap:P5': 'die Quinte',
    'leap:m6': 'die kleine Sexte',
    'leap:M6': 'die große Sexte',
    'leap:m7': 'die kleine Septime',
    'leap:M7': 'die große Septime',
    'leap:P8': 'die Oktave',
  }),
  comparePick: select({
    'leap:m2': 'eine kleine Sekunde',
    'leap:M2': 'eine große Sekunde',
    'leap:m3': 'eine kleine Terz',
    'leap:M3': 'eine große Terz',
    'leap:P4': 'eine Quarte',
    'leap:TT': 'ein Tritonus',
    'leap:P5': 'eine Quinte',
    'leap:m6': 'eine kleine Sexte',
    'leap:M6': 'eine große Sexte',
    'leap:m7': 'eine kleine Septime',
    'leap:M7': 'eine große Septime',
    'leap:P8': 'eine Oktave',
  }),
  wider: select({
    '1': 'Einen Halbton größer als deine Antwort.',
    '2': 'Zwei Halbtöne größer als deine Antwort.',
    '3': 'Drei Halbtöne größer als deine Antwort.',
    '4': 'Vier Halbtöne größer als deine Antwort.',
    '5': 'Fünf Halbtöne größer als deine Antwort.',
    '6': 'Sechs Halbtöne größer als deine Antwort.',
    '7': 'Sieben Halbtöne größer als deine Antwort.',
    '8': 'Acht Halbtöne größer als deine Antwort.',
    '9': 'Neun Halbtöne größer als deine Antwort.',
    '10': 'Zehn Halbtöne größer als deine Antwort.',
    '11': 'Elf Halbtöne größer als deine Antwort.',
  }),
  narrower: select({
    '1': 'Einen Halbton kleiner als deine Antwort.',
    '2': 'Zwei Halbtöne kleiner als deine Antwort.',
    '3': 'Drei Halbtöne kleiner als deine Antwort.',
    '4': 'Vier Halbtöne kleiner als deine Antwort.',
    '5': 'Fünf Halbtöne kleiner als deine Antwort.',
    '6': 'Sechs Halbtöne kleiner als deine Antwort.',
    '7': 'Sieben Halbtöne kleiner als deine Antwort.',
    '8': 'Acht Halbtöne kleiner als deine Antwort.',
    '9': 'Neun Halbtöne kleiner als deine Antwort.',
    '10': 'Zehn Halbtöne kleiner als deine Antwort.',
    '11': 'Elf Halbtöne kleiner als deine Antwort.',
  }),
} satisfies Translation<LeapDrillMessages>)
