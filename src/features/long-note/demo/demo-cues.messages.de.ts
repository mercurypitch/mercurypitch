// ============================================================
// The Long note demo's tooltips, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:long-note-demo.de', {
  // ── The tooltips, in the order they come ──
  lineYours: 'Diese Linie ist dein Ton: {note}.',
  lineNote: 'Diese Linie ist der Ton: {note}.',
  stops: 'Neben der Linie füllt sich die Laterne nicht mehr.',
  breath: 'Ein Atemzug beendet den Ton.',
  fills: 'Bleib auf der Linie, dann füllt sich die Laterne weiter.',
  twelve: '12 Sekunden auf der Linie füllen die Laterne halb.',
  steady: 'Je stabiler du dann singst, desto voller wird die Laterne.',
  // Short: a longer line is squeezed between the lantern's handle and
  // `Überspringen`, which is wider than "Skip".
  score: 'Stabilere Töne zählen mehr.',

  // ── The room's own words beside the demo kit's ──
  fast: '4×',
  fastLabel: 'Viermal so schnell',
  micHint: 'Tippe auf das Mikrofon, dann halte deinen Ton.',
} satisfies Translation<LongNoteDemoMessages>)
