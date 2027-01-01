// ============================================================
// Jam's sections in the side panel, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A peer is another singer in the room, `eine Person`. The host has no word
// of a man or a woman either: `wer den Raum leitet`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { JamRailMessages } from './jam-rail.messages'

export const MESSAGES = registerCatalog('i18n:jam-rail.de', {
  // ── The room ──
  room: 'Raum',
  connected: plural({
    one: '{n} Person verbunden',
    other: '{n} Personen verbunden',
  }),
  muted: '(stumm)',

  // ── More headings ──
  sound: 'Dein Sound',
  network: 'Netzwerkdiagnose',

  // ── What the room sings ──
  songs: 'Songs und Übungen',
  nothingLoaded: 'Noch ist nichts geladen.',
  nowSinging: 'Jetzt im Raum: {song}.',
  hostPicks: 'Wer den Raum leitet, wählt aus, was gesungen wird.',
} satisfies Translation<JamRailMessages>)
