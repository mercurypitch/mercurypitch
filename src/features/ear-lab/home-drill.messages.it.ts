// ============================================================
// Home, and what Gravity shares of it, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// A degree is its number alone, and a bare number in a sentence would count
// something, so it stands behind its noun: `Era il grado 3`, `Grado ♭7`.
// A sung note is `crescente` or `calante`, a singing teacher's words for the
// way it was off.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HomeDrillMessages } from './home-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-home-drill.it', {
  // ── Home, on its "?" sheet ──
  measures: '{faculty} · grado',
  description:
    'Una breve cadenza dice al tuo orecchio dov’è casa. Poi senti una nota: nomina il suo grado nella scala. È l’orecchio che ti serve nella musica vera: non “una sesta maggiore”, ma “quella nota è il grado\u00a06, e vuole scendere al grado\u00a05”.',

  // ── Before a run ──
  prompt:
    'Una cadenza stabilisce la tonalità, poi senti una nota. Nomina il suo grado.',
  singNote:
    'Al microfono rispondi solo a orecchio (nessun tasto da indovinare per caso), e di ogni nota viene misurata l’intonazione. L’ottava non conta: canta o suona il grado dove ti è\u00a0comodo.',
  micWaiting: 'In attesa del microfono…',

  // ── The answer is due, said over the stage ──
  question: 'Che grado era?',
  sing: 'Canta o suona il grado che hai sentito…',
  unclear: 'Non ho sentito bene. Ancora una volta, più forte e più stabile.',
  listening: 'Il microfono aspetta la tua nota',
  mic: select({
    key: 'La tonalità',
    note: 'La nota',
    answer: 'Il microfono ascolta',
    verdict: 'Avanti',
  }),

  // ── The verdict ──
  rightInTune: 'Sì. Grado\u00a0{degree}, in pieno sulla nota.',
  rightOff: select({
    sharp: 'Sì. Grado\u00a0{degree}, crescente di {cents}\u00a0¢.',
    flat: 'Sì. Grado\u00a0{degree}, calante di {cents}\u00a0¢.',
  }),
  wrong: 'Era il grado\u00a0{degree}. Ascolta la nota che torna a casa.',
  skipped:
    'Non ho sentito una nota netta. Era il grado\u00a0{degree}. Domanda saltata: la valutazione resta com’è.',

  // ── The room's header: `Vale per la valutazione · al microfono` ──
  answersBy: select({
    mic: 'al\u00a0microfono',
    tap: 'con\u00a0i\u00a0tasti',
  }),

  // ── The plate after a run ──
  voiceRating: 'Valutazione al microfono',
  voiceRatingSet: 'Valutazione al microfono su questa selezione',
  markRight: 'Grado\u00a0{degree}',
  markSkipped: 'Grado\u00a0{degree} (domanda saltata)',
  markMissed: 'Grado\u00a0{degree} (la tua risposta: {pick})',
  skippedCount: plural({
    one: '{n}\u00a0domanda saltata (nota poco\u00a0netta)',
    many: '{n}\u00a0di domande saltate (note poco\u00a0nette)',
    other: '{n}\u00a0domande saltate (note poco\u00a0nette)',
  }),
  voiceOff:
    'Nelle risposte giuste, la tua voce è di solito a {cents}\u00a0¢ dalla\u00a0nota',
  earWithVoice: 'Il tuo orecchio e la tua voce vanno di pari passo.',
  earLeads:
    'Il tuo orecchio (con i tasti: {ear}) è più avanti della tua voce (al microfono: {voice}). L’orecchio c’è: ora allena la\u00a0voce.',
  voiceLeads:
    'La tua voce (al microfono: {voice}) è più avanti del tuo orecchio (con i tasti: {ear}). È raro, e merita qualche domanda in più con i\u00a0tasti.',
} satisfies Translation<HomeDrillMessages>)
