// ============================================================
// Home, Echo and Bassline in the Wild, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The Column is the glass the seals are marked on: `el cristal`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WildDrillsMessages } from './wild-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-wild-drills.es', {
  measures: '{faculty} · {key}',

  // `el 3`, `el ii`: a grado, as Home on the bench says it (`Era el 3.`).
  inLine: 'el {degree}',

  // ── Home in the Wild ──
  homeDescription:
    'La tonalidad de la propia canción, sacada de la voz. Un acorde la fija y la canción suena hasta una nota que la voz mantiene: di en qué grado cae, del uno al siete. Tras un fallo, vuelve a sonar el final del fragmento. Esta prueba lleva un índice aparte, el del cuaderno de campo, y nunca mueve la marca del cristal.',
  homePrompt: '¿En qué grado cae la voz?',
  homeAnswer: '¿Qué grado de la tonalidad de la canción era?',

  // ── Echo in the Wild ──
  echoDescription:
    'Un acorde fija la tonalidad de la canción y después suena una frase de la propia voz: de tres a seis notas encontradas al analizar la canción. Repítela en la escalera, en orden; 8 cuenta como 1, porque los grados de la canción se nombran dentro de la octava. Tras un fallo, la frase vuelve a sonar. Esta prueba lleva un índice aparte, el del cuaderno de campo, y nunca mueve la marca del cristal.',
  echoPrompt: 'Una frase de la voz de la canción. Repítela en orden.',
  echoSingNote:
    'Cuando la frase haya sonado, cántala o tócala a tu ritmo: la tira muestra cada nota que oye el micrófono, y la respuesta se cierra sola tras un momento de silencio, o con «Hecho». Las rondas cantadas llevan un índice aparte.',

  // ── Bassline in the Wild ──
  basslineDescription:
    'Un acorde fija la tonalidad de la canción y después suenan dos de sus acordes (con el bajo, si la canción tiene las pistas separadas). La primera fundamental se te da; di a qué grado se ha movido. Tras un fallo, los dos vuelven a sonar. Esta prueba lleva un índice aparte, el del cuaderno de campo, y nunca mueve la marca del cristal.',
  basslinePrompt: 'La fundamental se mueve. ¿A qué grado?',
  basslineAnswer: 'La fundamental se ha movido desde {numeral}. ¿A qué grado?',
} satisfies Translation<WildDrillsMessages>)
