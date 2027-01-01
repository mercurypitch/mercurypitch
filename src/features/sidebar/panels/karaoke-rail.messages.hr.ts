// ============================================================
// Karaoke's sections in the side panel, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A setlist and the playlist of the page beside it are one thing, `playlista`.
// The states are nouns, or agree with `pjesma`. What the singer named stands
// in quotation marks.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeRailMessages } from './karaoke-rail.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-rail.hr', {
  // ── The songs ──
  songs: 'Zbirka pjesama',
  noSongs: 'Još nema pjesama. Dodaj jednu za početak.',
  noSongsIn: 'U grupi „{group}” još nema pjesama.',
  openTip: 'Otvori „{song}” na pozornici',
  waitingTip: '{song}: {state}, još nije dostupna',
  state: select({
    idle: 'na čekanju',
    uploading: 'slanje',
    processing: 'obrada',
    finalizing: 'skoro spremna',
    error: 'pogreška',
    cancelled: 'otkazana',
    interrupted: 'prekinuta',
  }),

  // ── The setlists ──
  setlists: 'Playliste za karaoke',
  items: plural({
    one: '{n}\u00a0stavka',
    few: '{n}\u00a0stavke',
    other: '{n}\u00a0stavki',
  }),
  startTip: 'Pokreni „{setlist}” u studiju',
  start: 'Pokreni playlistu „{setlist}”',

  // ── The setlist being sung ──
  setlist: 'Playlista za karaoke',
  next: 'Sljedeća · {song}',
} satisfies Translation<KaraokeRailMessages>)
