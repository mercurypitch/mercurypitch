// ============================================================
// The Desk's page, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// The title over `underTitle` is `Mischpult` already, so the line says where it
// stands. The source opens its sentence, before a colon: a song's name takes
// no case there. A tile's line hangs on the drill's name over it: `Tiefbass`,
// then `welche Fassung mehr hat`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DeskViewMessages } from './desk-view.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk-view.de', {
  // ── Under the title ──
  underTitle: 'das Mischpult im Ear Lab',

  // ── What Merc says of the source ──
  rendering: 'Der Mix wird vorbereitet\u00a0…',
  renderingAt: 'Der Mix wird vorbereitet: {step} · {pct}\u00a0%',
  mixing: 'Spuren werden gemischt',
  ready: '{source}: drei Übungen, jede für sich gemessen.',
  houseLoop: 'Der Loop des Hauses',
  failed: 'Das Mischpult konnte den Mix nicht vorbereiten.',

  // ── The three drills' tiles ──
  colorTile: 'welches Band lauter ist · {reading}',
  weightTile: 'welche Fassung mehr hat · {reading}',
  critiqueTile: 'was nicht stimmt · {rating}',
  unmeasured: 'nicht gemessen',

  // ── Under the tiles, on a wide screen ──
  note: 'Jede Frage ist ein Ausschnitt aus dem Mix mit dem Klangfehler, um den es gerade geht, auf diesem Gerät berechnet. Nichts davon ist vorab aufgenommen. Das Mischpult führt eigene Messwerte.',
} satisfies Translation<DeskViewMessages>)
