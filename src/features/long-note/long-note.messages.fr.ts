// ============================================================
// Long note, in French (fr-FR): the room, its picker and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteMessages } from './long-note.messages'

export const MESSAGES = registerCatalog('i18n:long-note.fr', {
  // ── The mic, by its name to a screen reader ──
  startAny: 'Commencer\u00a0: chante une note confortable',
  startHold: 'Commencer\u00a0: tiens un {note}',
  holdListening: 'Le micro écoute. Appuie pour terminer',

  // ── The note: its tag on the stage and the picker ──
  hear: 'Écouter {note}',
  hearAfterDemo: 'Tu pourras entendre {note} après la\u00a0démo.',
  hearAfterTake:
    'Tu pourras entendre {note} après la prise\u00a0: le micro\u00a0écoute.',
  noteToHold: 'La note à tenir',
  noteLower: 'Une note plus bas',
  noteHigher: 'Une note plus haut',
  anyEasy: 'Une note confortable',

  // ── The result ──
  steadiness: 'Stabilité {steadiness}',
  pickAnother: 'Choisir une autre\u00a0note',

  // ── What a screen reader hears at the result, from the room's one live region ──
  secondsSaid: plural({
    one: '{n}\u00a0seconde.',
    many: '{n}\u00a0de secondes.',
    other: '{n}\u00a0secondes.',
  }),
  steadinessSaid: 'Stabilité {steadiness}.',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Avec plus de marge autour de la note. Un tremblement ou un vibrato naturel n’empêche pas la lanterne de se remplir jusqu’en\u00a0haut.',
  levelSinger:
    'Avec un léger vibrato, la lanterne se remplit jusqu’en haut. S’il est plus large, le haut ne se remplit qu’en\u00a0partie.',
  levelProfessional:
    'Moins de marge autour de la note. Seule une note presque sans vibrato remplit la lanterne jusqu’en\u00a0haut.',
} satisfies Translation<LongNoteMessages>)
