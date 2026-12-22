// ============================================================
// The desk's three drills: Color, Weight and Critique, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A boost and a shelf are both `realce`: a band made louder, or everything
// under 120 Hz. It grows smaller and larger as the other staircases do: `se
// reduce`, `aumenta`. A render is `versión`, so the pads say `La primera` and
// `La segunda`. The Column is the mark of the glass, `la marca del cristal`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DeskDrillsMessages } from './desk-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk-drills.es', {
  // ── On each drill's "?" sheet ──
  measures: '{faculty} · la mesa',

  // ── Color: which band was boosted? ──
  colorDescription:
    'Suena un fragmento de la mezcla con una banda realzada, de una octava de ancho (son seis, de 125\u00a0Hz a 4\u00a0kHz). Di cuál es. El realce se reduce mientras aciertas y aumenta tras un fallo; la lectura es el menor realce que aún sitúas. Es solo práctica: la mesa lleva sus propias lecturas y nunca mueve la marca del cristal.',
  colorPrompt: 'Hay una banda realzada. ¿Cuál?',
  colorQuestion: '¿Qué banda estaba realzada?',
  colorPadsName: '¿Qué banda?',
  colorCaption: 'Realce',
  colorRight: 'Sí. La banda de {band}, {level} más. El realce se reduce.',
  colorWrong: 'Era la de {band}, {level} más. El realce aumenta.',
  colorTold: '{band} ({word})',
  colorLift: '+{level} · {word}',

  // ── Weight: which render was heavier? ──
  weightDescription:
    'El mismo fragmento de la mezcla, dos veces; en una hay un realce de todo lo que suena por debajo de 120\u00a0Hz, y las dos suenan igual de fuerte. Di cuál pesa más. El realce se reduce mientras aciertas y aumenta tras un fallo; la lectura es el menor realce que aún oyes. Es solo práctica: la mesa lleva sus propias lecturas y nunca mueve la marca del cristal.',
  weightPrompt: 'Dos versiones. ¿Cuál pesa más?',
  weightQuestion: '¿Cuál tenía más peso en los graves?',
  weightPadsName: '¿Cuál pesaba más?',
  weightPad: select({ first: 'La primera', second: 'La segunda' }),
  // 60 px from one to the other: without the article the two stay apart.
  weightStrip: select({ first: 'Primera', second: 'Segunda' }),
  weightCaption: 'Realce',
  weightRight: select({
    first:
      'Sí. La primera pesaba más: +{level} por debajo de 120\u00a0Hz. El realce se reduce.',
    second:
      'Sí. La segunda pesaba más: +{level} por debajo de 120\u00a0Hz. El realce se reduce.',
  }),
  weightWrong: select({
    first:
      'Era la primera: +{level} por debajo de 120\u00a0Hz. El realce aumenta.',
    second:
      'Era la segunda: +{level} por debajo de 120\u00a0Hz. El realce aumenta.',
  }),
  weightTold: select({
    first: 'La primera (con realce)',
    second: 'La segunda (con realce)',
  }),

  // ── Critique: what is wrong with the mix? ──
  critiqueDescription:
    'Un fragmento de la mezcla con un defecto: barro en torno a 250\u00a0Hz, sonido a caja en torno a 500, aspereza en 3\u00a0kHz, sibilancia desde 8\u00a0kHz, un compresor que bombea o el estéreo estrechado. Di cuál es. Tras un fallo vuelve a sonar. Esta prueba lleva un índice aparte, el de la mesa, y nunca mueve la marca del cristal.',
  critiquePrompt: 'A esta mezcla le pasa algo. ¿Qué?',
  critiqueQuestion: '¿Qué le pasa a la mezcla?',
} satisfies Translation<DeskDrillsMessages>)
