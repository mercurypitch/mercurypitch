// ============================================================
// The Desk's page, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// The desk is `la mesa`, a render of its mix `una versión`, and each drill
// `una prueba`, as on the bench. What the desk reads is its own: `lleva sus
// propias lecturas`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DeskViewMessages } from './desk-view.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk-view.es', {
  // ── Under the title ──
  underTitle: 'la mesa de mezclas',

  // ── What Merc says of the source ──
  rendering: 'Preparando la mezcla…',
  renderingAt: 'Preparando la mezcla: {step} · {pct}\u00a0%',
  mixing: 'mezclando las pistas',
  ready: 'Con {source}: tres pruebas, cada una con su lectura.',
  houseLoop: 'el bucle de la casa',
  failed: 'La mesa no ha podido preparar la mezcla.',

  // ── The three drills' tiles ──
  colorTile: 'qué banda está realzada · {reading}',
  weightTile: 'qué versión pesa más · {reading}',
  critiqueTile: 'qué defecto tiene · {rating}',
  unmeasured: 'sin medir',

  // ── Under the tiles, on a wide screen ──
  note: 'Cada pregunta es un fragmento de la mezcla con el cambio que se pone a prueba, hecho al momento en este dispositivo, sin nada grabado de antemano. La mesa lleva sus propias lecturas.',
} satisfies Translation<DeskViewMessages>)
