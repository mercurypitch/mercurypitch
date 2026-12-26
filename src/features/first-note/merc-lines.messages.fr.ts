// ============================================================
// Merc's lines in First note, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:first-note-merc.fr', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introStop:
    'Je lance une chanson et j’arrête le groupe à l’entrée du chant. Chante sa première\u00a0note.',
  introEntry:
    'Quand le groupe s’arrête, entre sur la première note, dans l’octave de ton choix. La ligne apparaît\u00a0ensuite.',
  introLine:
    'Quand le groupe s’arrête, chante la première note. La ligne te montre où elle\u00a0est.',

  // ── After an entry (shown only) ──
  onStraight: 'Pile dessus. Voilà le chant qui entre, avec\u00a0toi.',
  onEar: 'Ton entrée est sur la note. Écoute le chant te\u00a0rejoindre.',
  foundThere: 'La voilà. Maintenant, le chant entre avec\u00a0toi.',
  foundStart: 'Trouvée. Écoute comment la phrase\u00a0commence.',
  missedWas:
    'C’était un\u00a0{note}. Écoute la note, puis l’entrée du\u00a0chant.',
  missedListen:
    'Pas cette fois. C’était un\u00a0{note}. Écoute le chant entrer\u00a0dessus.',
  silentSing:
    'Je n’ai rien entendu. Quand le groupe s’arrête, chante. C’était un\u00a0{note}.',
  songFailed:
    'La chanson n’a pas pu démarrer. Appuie sur le micro pour\u00a0réessayer.',

  // ── At the result (said aloud) ──
  allOn: 'Chaque entrée sur la note. Tu entends où une chanson\u00a0t’attend.',
  mostBar:
    'Une bonne séance. La dernière mesure du groupe donne souvent la note du\u00a0chant.',
  someHum: 'Fredonne avec le groupe, puis entre là où il\u00a0s’arrête.',
  noneLearning:
    'Entrer sur une note, ça se travaille. Au niveau Initiation, la ligne est là dès le\u00a0début.',
  bestNew: 'Nouveau record à ce\u00a0niveau.',
  silentRun:
    'Cette fois, je n’ai pas entendu de voix. Appuie sur le micro quand tu\u00a0veux.',
} satisfies Translation<FirstNoteMercMessages>)
