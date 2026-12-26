// ============================================================
// The desk's three drills: Color, Weight and Critique, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// A boost and a shelf are both `l’accentuation`: a band made louder, or
// everything under 120 Hz. A band is a `bande de fréquences` where it is first
// named, since `la bande` alone is a gang.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DeskDrillsMessages } from './desk-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk-drills.fr', {
  // ── On each drill's "?" sheet ──
  measures: '{faculty} · table de mixage',

  // ── Color: which band was boosted? ──
  colorDescription:
    'Tu entends un extrait du mix où une bande de fréquences, large d’une octave, est accentuée (six bandes, de 125\u00a0Hz à 4\u00a0kHz). Dis laquelle. L’accentuation diminue tant que tu réponds juste et augmente quand tu réponds à côté\u00a0; le résultat est la plus petite accentuation que tu situes encore. C’est seulement de l’entraînement\u00a0: la table de mixage a ses propres résultats, qui ne font jamais bouger la colonne.',
  colorPrompt: 'Une bande est accentuée. Laquelle\u00a0?',
  colorQuestion: 'Quelle bande était accentuée\u00a0?',
  colorPadsName: 'Quelle bande\u00a0?',
  colorCaption: 'Accentuation',
  colorRight: 'Oui. La bande de {band}, à +{level}.',
  colorWrong: 'C’était la bande de {band}, à +{level}.',
  colorWidens: 'L’accentuation augmente.',
  colorTold: '{band} ({word})',
  colorLift: '+{level} · {word}',

  // ── Weight: which render was heavier? ──
  weightDescription:
    'Deux fois le même extrait du mix\u00a0; dans une version, tout ce qui est sous 120\u00a0Hz est accentué, et les deux sonnent aussi fort l’une que l’autre. Dis laquelle a le plus de graves. L’accentuation diminue tant que tu réponds juste et augmente quand tu réponds à côté\u00a0; le résultat est la plus petite accentuation que tu entends encore. C’est seulement de l’entraînement\u00a0: la table de mixage a ses propres résultats, qui ne font jamais bouger la colonne.',
  weightPrompt: 'Deux versions. Laquelle a le plus de\u00a0graves\u00a0?',
  weightQuestion: 'Quelle version avait le plus de\u00a0graves\u00a0?',
  weightPadsName: 'Laquelle avait le plus de\u00a0graves\u00a0?',
  weightPad: select({ first: 'La première', second: 'La seconde' }),
  // 60 px from one to the other: without the article the two stay apart.
  weightStrip: select({ first: 'Première', second: 'Seconde' }),
  weightCaption: 'Accentuation',
  weightRight: select({
    first:
      'Oui. La première avait le plus de graves\u00a0: +{level} sous\u00a0120\u00a0Hz.',
    second:
      'Oui. La seconde avait le plus de graves\u00a0: +{level} sous\u00a0120\u00a0Hz.',
  }),
  weightWrong: select({
    first: 'C’était la première\u00a0: +{level} sous 120\u00a0Hz.',
    second: 'C’était la seconde\u00a0: +{level} sous 120\u00a0Hz.',
  }),
  weightWidens: 'L’accentuation augmente.',
  weightTold: select({
    first: 'La première (graves relevés)',
    second: 'La seconde (graves relevés)',
  }),

  // ── Critique: what is wrong with the mix? ──
  critiqueDescription:
    'Un extrait du mix avec un défaut\u00a0: un son boueux autour de 250\u00a0Hz, un son de carton autour de 500, un son agressif à 3\u00a0kHz, des sifflantes à partir de 8\u00a0kHz, un compresseur qui pompe ou une stéréo trop étroite. Nomme le défaut. Si tu réponds à côté, tu réentends l’extrait. Cet exercice a une cote à part, celle de la table de mixage\u00a0; elle ne fait jamais bouger la colonne.',
  critiquePrompt: 'Ce mix a un défaut. Lequel\u00a0?',
  critiqueQuestion: 'Nomme le défaut.',
} satisfies Translation<DeskDrillsMessages>)
