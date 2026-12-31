// ============================================================
// The sheet view, in Croatian (hr-HR): a song as standard notation
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// sheet music and what is written on it are both `note`, as a musician says
// it, and its five lines `crtovlje`. A key's name is written as on the Sing
// room's chip (`keyName` in sing-room.messages.hr.ts).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SheetMusicMessages } from './sheet-music.messages'

export const MESSAGES = registerCatalog('i18n:sheet-music.hr', {
  // ── The heading ──
  kicker: 'Note koje prate pjesmu · {key}',
  keyName: select({
    major: '{key}-\u2060dur',
    minor: '{key}-\u2060mol',
    'natural-minor': '{key} prirodni mol',
    'harmonic-minor': '{key} harmonijski mol',
    'melodic-minor': '{key} melodijski mol',
    dorian: '{key} dorski',
    phrygian: '{key} frigijski',
    lydian: '{key} lidijski',
    mixolydian: '{key} miksolidijski',
    locrian: '{key} lokrijski',
    pentatonic: '{key} pentatonika',
    'pentatonic-major': '{key} durska pentatonika',
    'pentatonic-minor': '{key} molska pentatonika',
    blues: '{key} blues',
    chromatic: '{key} kromatska',
  }),
  ownScale: '{key} {scale}',

  // ── What a click does, small, at the right of the heading ──
  following: 'Note prate reprodukciju',
  clickToSeek: 'Dodirni crtovlje i prijeđi na to mjesto',
  clickToAdd: 'Dodirni za dodavanje · desni klik za brisanje',
  clickToScrub: 'Dodirni takt i kreni od njega · povuci za naprijed ili natrag',

  // ── The two ways a click works in Compose, side by side ──
  pointerMode: 'Način rada s notama',
  edit: 'Uređivanje',
  editTip: 'Uređivanje: dodirni crtovlje i dodaj note',
  scrub: 'Premotavanje',
  scrubTip:
    'Premotavanje: dodirni crtovlje ili povuci po njemu i prijeđi na drugo mjesto',

  // ── In the place of the staff: a line, and a smaller one under it ──
  empty: 'Još nema melodije za prikaz',
  emptyHow:
    'Učitaj melodiju ili dodaj note na stranici Skladanje, pa će se ovdje\u00a0prikazati.',
  preparing: 'Priprema nota',
  preparingFont: 'Crtovlje će se prikazati čim se učita font za\u00a0note.',
  unavailable: 'Note se ne mogu prikazati',
  fontFailed: 'Font za note se nije učitao. Ponovo otvori ovaj\u00a0prikaz.',
  notDrawn: 'Crtanje nota nije\u00a0uspjelo.',
} satisfies Translation<SheetMusicMessages>)
