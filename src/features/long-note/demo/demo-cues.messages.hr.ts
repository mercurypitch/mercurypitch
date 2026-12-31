// Long note's demonstration in Croatian (hr-HR): its tooltips and its own words.
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:long-note-demo.hr', {
  // ── The tooltips, in the order they come ──
  lineYours: 'Ova linija je tvoj ton: {note}.',
  lineNote: 'Ova linija je ton: {note}.',
  stops: 'Izvan linije fenjer se više ne puni.',
  // One line under the timer: it must not wrap.
  breath: 'Kad udahneš, ton završava.',
  fills: 'Ostani na liniji i fenjer se puni dalje.',
  twelve: '12\u00a0sekundi na liniji puni pola fenjera.',
  steady: 'Onda se puni vrh: što stabilnije pjevaš, to više.',
  score: 'Stabilniji ton nosi bolji rezultat.',

  // ── The room's own words beside the demo kit's ──
  fast: '4×',
  fastLabel: 'Četiri puta brže',
  micHint: 'Dodirni mikrofon pa drži svoj ton.',
} satisfies Translation<LongNoteDemoMessages>)
