// ============================================================
// Jam's sections in the side panel, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A peer is another singer in the room, `una persona`, and the host is
// `chi guida la stanza`: neither tells a man from a woman, and neither does
// `in muto`, which is what one is told in a call.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { JamRailMessages } from './jam-rail.messages'

export const MESSAGES = registerCatalog('i18n:jam-rail.it', {
  // ── The room ──
  room: 'Stanza',
  connected: plural({
    one: '{n}\u00a0persona collegata',
    many: '{n}\u00a0di persone collegate',
    other: '{n}\u00a0persone collegate',
  }),
  muted: '(in muto)',

  // ── More headings ──
  sound: 'Il tuo audio',
  network: 'Diagnostica di rete',

  // ── What the room sings ──
  songs: 'Canzoni ed esercizi',
  nothingLoaded: 'Non c’è ancora niente di caricato.',
  nowSinging: 'Ora nella stanza: {song}.',
  hostPicks: 'Chi guida la stanza sceglie che cosa si\u00a0canta.',
} satisfies Translation<JamRailMessages>)
