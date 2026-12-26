// ============================================================
// Home's words, and what Gravity shares of them, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A degree is a bare number here, so each line gives it its noun: `C’était le
// degré 4.` The two ratings side by side each follow the way the answers were
// given, `sur les touches` and `au micro`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HomeDrillMessages } from './home-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-home-drill.fr', {
  // ── Home, on its "?" sheet ──
  measures: '{faculty} · degré',
  description:
    'Une courte cadence dit à ton oreille où est la maison. Puis tu entends une note. Dis quel degré de la gamme c’est. C’est cette oreille-là qui sert dans la vraie musique\u00a0: pas «\u00a0une sixte majeure\u00a0», mais «\u00a0cette note est le 6, et elle veut descendre vers le 5\u00a0».',

  // ── Before a run ──
  prompt:
    'Une cadence installe la tonalité, puis tu entends une note. Nomme son\u00a0degré.',
  singNote:
    'Au micro, tu réponds seulement à l’oreille (aucune touche à trouver par chance), et la justesse de chaque note est mesurée. L’octave ne compte pas\u00a0: chante ou joue le degré là où c’est confortable.',
  micWaiting: 'En attente du micro…',

  // ── The answer is due, said over the stage ──
  question: 'C’était quel degré\u00a0?',
  sing: 'Chante ou joue le degré que tu as\u00a0entendu…',
  unclear:
    'La note n’était pas nette. Encore une fois, plus fort et plus stable.',
  listening: 'Le micro attend ta note',
  mic: select({
    key: 'La tonalité',
    note: 'La note',
    answer: 'Le micro écoute',
    verdict: 'Suivant',
  }),

  // ── The verdict ──
  rightInTune: 'Oui. Le degré {degree}, pile sur la\u00a0note.',
  rightOff: select({
    sharp: 'Oui. Le degré {degree}, {cents}\u00a0¢ trop\u00a0haut.',
    flat: 'Oui. Le degré {degree}, {cents}\u00a0¢ trop\u00a0bas.',
  }),
  wrong:
    'C’était le degré {degree}. Écoute la note rentrer à\u00a0la\u00a0maison.',
  skipped:
    'Aucune note nette. C’était le degré {degree}. Question non comptée, cote\u00a0inchangée.',

  // ── The room's header: `Compte pour ta cote · à la voix` ──
  answersBy: select({
    mic: 'à\u00a0la\u00a0voix',
    tap: 'sur\u00a0les\u00a0touches',
  }),

  // ── The plate after a run ──
  voiceRating: 'Cote à la voix',
  voiceRatingSet: 'Cote à la voix sur cette sélection',
  markRight: 'Degré {degree}',
  markSkipped: 'Degré {degree} (ne compte pas)',
  markMissed: 'Degré {degree} (ta réponse\u00a0: {pick})',
  skippedCount: plural({
    one: '{n}\u00a0question non comptée (note peu\u00a0nette)',
    many: '{n} de questions non comptées (notes peu\u00a0nettes)',
    other: '{n}\u00a0questions non comptées (notes peu\u00a0nettes)',
  }),
  voiceOff:
    'Quand tu réponds juste, ta voix est en général à {cents}\u00a0¢ de la\u00a0note',
  earWithVoice: 'Ton oreille et ta voix avancent ensemble.',
  earLeads:
    'Ton oreille (sur les touches\u00a0: {ear}) est en avance sur ta voix (au micro\u00a0: {voice}). L’oreille y est\u00a0; maintenant, travaille ta\u00a0voix.',
  voiceLeads:
    'Ta voix (au micro\u00a0: {voice}) est en avance sur ton oreille (sur les touches\u00a0: {ear}). C’est rare, et ça vaut quelques questions de plus sur les touches.',
} satisfies Translation<HomeDrillMessages>)
