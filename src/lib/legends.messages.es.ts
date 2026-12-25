// ============================================================
// The Legends: each one's title and its line, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A title is a line for a poster, by what is sung. A piece has the title Spain
// knows it by (`Noche de paz`), and the others keep their own. A note takes the
// masculine (`el B4`), and what is sung stands in its own language: `«auld»`. A
// hyphen that opens a syllable takes a word joiner behind it, so that `-tance`
// does not break after it, and what follows a title's colon stays on one line.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegendsMessages } from './legends.messages'

export const MESSAGES = registerCatalog('i18n:legends.es', {
  // ── The queue ──
  // The long note, and the longest night of the year, on which it opens.
  'Hold the Night': 'La noche más larga',
  'Hold the Night: line':
    'El primer verso de «Noche de paz», de Gruber (1818). Un pequeño giro de G a A y vuelta, y después un E largo. Mantén ese E estable mientras se apaga, sin quedarte por debajo.',
  'Old Acquaintance': 'Viejas amistades',
  'Old Acquaintance: line':
    'El 25\u00a0de enero es la Noche de Burns, y «Auld Lang Syne» es la canción que la cierra. Sube una cuarta de un salto hasta «auld», mantén el F durante «acquain-», llega al A en «-\u2060tance» y mécete entre G y F hasta «forgot».',
  'The Rebel Bird': 'El pájaro rebelde',
  'The Rebel Bird: line':
    'La habanera de «Carmen» (Bizet, 1875) baja por semitonos de D a A en «L’amour est un oiseau rebelle». Coloca cada semitono en su sitio, en vez de deslizarte por todos. Está escrita una octava por debajo de la partitura, para que llegue casi cualquier voz.',
  'The Pipes Are Calling': 'Llaman las gaitas',
  'The Pipes Are Calling: line':
    '«Danny Boy», con la melodía de «Londonderry Air», a tiempo para San Patricio. Sube hasta un B en el segundo «the pipes» y cae una octava hasta «calling». Que la nota más alta suene llena y la más baja, estable.',

  // ── The rotation before it ──
  'The Impossible Note: Vincerò': 'La nota imposible: Vincerò',
  'The Impossible Note: Vincerò: line':
    'Mantén el B4 de Puccini en «Vincerò», la nota que espera toda la sala. Sube con la melodía y dale de lleno.',
  // As it is sung, and as Spanish says of a work that takes its time.
  'The Long Calm': 'El largo aliento',
  'The Long Calm: line':
    'El «Ave María» de Schubert nace de la quietud. Sube por notas vecinas y mantén estable la más alta: una sola respiración, una línea sin cortes.',
  'The Full Sweep': 'El arco completo',
  'The Full Sweep: line':
    'Sube una octava y vuelve a bajar con una sola vocal. El arco de «Amazing Grace» pide el mismo timbre abajo que arriba.',
  // In one go, on one breath.
  'The Run': 'De un tirón',
  'The Run: line':
    'La bajada de «Greensleeves» por notas vecinas, cantada como una sola línea. Cada paso cae en su propia nota, sin deslizar la voz de una a otra.',
  'The Deep End': 'Hasta el fondo',
  'The Deep End: line':
    'El descenso de «Swing Low», hasta un G3 mantenido. Que la voz siga viva al bajar: suave, sí; con aire, no.',

  // ── Two that no script holds, and that come back on the dev server ──
  'Danny Boy: The Soaring Line': 'Danny Boy: a\u00a0lo\u00a0más\u00a0alto',
  'Danny Boy: The Soaring Line: line':
    'Sube con «Londonderry Air» hasta la cima. Aquí manda la respiración, sea cual sea tu rango.',
  'Amazing Grace: Pure Control': 'Amazing Grace: puro\u00a0control',
  'Amazing Grace: Pure Control: line':
    'No hay melodía más agradecida: canta el primer verso con fluidez y la voz estable.',
} satisfies Translation<LegendsMessages>)
