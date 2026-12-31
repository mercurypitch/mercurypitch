// ============================================================
// Merc's lines in Harmony, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { HarmonyMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:harmony-merc.fr', {
  // ── As the room opens (said aloud) ──
  introThird: 'Je chante ma phrase. Tu la chantes une tierce plus\u00a0haut.',
  introLamps:
    'Ma phrase s’allume en turquoise. La tienne, en doré, une tierce au-\u2060dessus.',
  introBoth:
    'Je chante ma phrase, puis la tienne. Ensuite, tu la chantes, une tierce au-\u2060dessus.',
  introTogether:
    'Mets un casque. Je chante ma phrase, puis on la chante\u00a0ensemble.',
  introBothTogether:
    'Mets un casque. Je chante ma phrase, puis la tienne. Ensuite, on les chante\u00a0ensemble.',

  // ── Before each line (shown only) ──
  callFirst: 'Ma phrase d’abord. Puis la tienne, une tierce plus\u00a0haut.',
  callBoth: 'Ma phrase, puis la tienne. Ensuite, tu la\u00a0chantes.',
  callBelow: 'Cette fois, chante en dessous de moi, une tierce plus\u00a0bas.',
  callTogether: 'Ma phrase d’abord. Puis chante la tienne avec\u00a0moi.',
  callBothTogether:
    'Ma phrase, puis la tienne. Ensuite, chante-\u2060la avec\u00a0moi.',

  // ── After a line sung in harmony (shown only) ──
  landedHarmony: 'En harmonie. Phrase\u00a0suivante.',
  landedThird: 'Chaque note, une tierce au-\u2060dessus.',
  landedBelow: 'Chaque note, une tierce en\u00a0dessous.',

  // ── After a missed note (shown only): he sings his note, then the
  // harmony's, the third above or below it ──
  missedListen: select({
    above:
      'Pas tout à fait. Écoute\u00a0: {from}, puis {note} au-\u2060dessus.',
    below:
      'Pas tout à fait. Écoute\u00a0: {from}, puis {note} en\u00a0dessous.',
  }),
  // Short of the harmony is too low above his line and too high below it.
  shortOf: select({
    above: 'Pas assez haut. Écoute\u00a0: {from}, puis {note} au-\u2060dessus.',
    below: 'Pas assez bas. Écoute\u00a0: {from}, puis {note} en\u00a0dessous.',
  }),
  overPast: select({
    above: 'Trop haut. Écoute\u00a0: {from}, puis {note} au-\u2060dessus.',
    below: 'Trop bas. Écoute\u00a0: {from}, puis {note} en\u00a0dessous.',
  }),
  silentLine: select({
    above:
      'Je n’ai pas entendu cette note. Écoute\u00a0: {from}, puis {note} au-\u2060dessus.',
    below:
      'Je n’ai pas entendu cette note. Écoute\u00a0: {from}, puis {note} en\u00a0dessous.',
  }),

  // ── At the result (said aloud) ──
  allHarmony:
    'Chaque phrase en harmonie. Quand ça te paraît facile, essaie le niveau\u00a0suivant.',
  allHarmonyLast: 'Chaque phrase en harmonie.',
  mostHarmony:
    'Une bonne séance. Appuie sur une phrase pour l’entendre à deux\u00a0voix.',
  someHarmony: 'Écoute ma note, puis trouve sa tierce avant de\u00a0chanter.',
  noneLearning:
    'Ça vient en quelques séances. Au niveau Initiation, je chante d’abord ta phrase.',
  bestNew: 'Nouveau record à ce\u00a0niveau.',
  silentRun:
    'Cette fois, je n’ai pas entendu de voix. Appuie sur le micro quand tu\u00a0veux.',
} satisfies Translation<HarmonyMercMessages>)
