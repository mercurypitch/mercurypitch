// ============================================================
// Echo, the drill, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EchoDrillMessages } from './echo-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-echo-drill.es', {
  // ── On its "?" sheet ──
  measures: '{faculty} · dictado',
  description:
    'Una cadencia fija la tonalidad y después suena una frase corta, de tres a seis notas. Repítela en la escalera, nota a nota y en orden: 1 es casa, y 1′, la casa de arriba. Con la tecla Retroceso quitas una nota antes de dar la última; la frase se evalúa entera. Tras un fallo vuelve a sonar, más despacio. A medida que sube tu índice, las frases pasan de notas vecinas a saltos.',

  // ── Before a run ──
  prompt: 'Una frase en una tonalidad ya fijada. Repítela en orden.',
  singNote:
    'Cuando la frase haya sonado, cántala o tócala a tu ritmo: la tira muestra cada nota que oye el micrófono, y la respuesta se cierra sola tras un momento de silencio, o con «Hecho». Las rondas cantadas llevan un índice aparte; las frases conservan la dificultad que les han dado las rondas en pantalla.',
} satisfies Translation<EchoDrillMessages>)
