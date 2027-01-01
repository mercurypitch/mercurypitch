// ============================================================
// Jam's sections in the side panel, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A peer is another singer in the room, `osoba`, and the host is `tko vodi
// sobu`: neither tells a man from a woman, and neither does `nečujno`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { JamRailMessages } from './jam-rail.messages'

export const MESSAGES = registerCatalog('i18n:jam-rail.hr', {
  // ── The room ──
  room: 'Soba',
  connected: plural({
    one: '{n}\u00a0osoba povezana',
    few: '{n}\u00a0osobe povezane',
    other: '{n}\u00a0osoba povezano',
  }),
  muted: '(nečujno)',

  // ── More headings ──
  sound: 'Tvoj zvuk',
  network: 'Dijagnostika mreže',

  // ── What the room sings ──
  songs: 'Pjesme i vježbe',
  nothingLoaded: 'Još ništa nije učitano.',
  nowSinging: 'Sad u sobi: {song}.',
  hostPicks: 'Tko vodi sobu, bira što se\u00a0pjeva.',
} satisfies Translation<JamRailMessages>)
