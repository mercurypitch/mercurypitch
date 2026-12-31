// Merc's lines in Lip roll in Croatian (hr-HR).
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// What stops here is the buzz, so it is `zvuk`; "near" a note is `oko`, as
// on the result's chips.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LipRollMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll-merc.hr', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introRoll: 'Neka ti usne vibriraju, brrr, i prati val do vrha i natrag.',
  introFollow: 'Neka ti usne vibriraju, onda prati val do vrha pa dolje.',
  routineRoll: 'Neka ti usne vibriraju, brrr, i prati val.',
  anySet: 'Prvo otpjevaj ton koji ti leži. Od njega ću složiti valove.',
  foundStart: 'Evo ga. Prvi val kreće od {note}.',

  // ── Before the first wave: the first note plays, then the wave rolls in ──
  listenReach: 'Ovo je {note}. Neka usne zavibriraju kad val stigne do mene.',
  listenRide:
    'To je {note}. Neka usne vibriraju na njemu, onda prati val do vrha.',

  // ── Between waves: about the wave just sung ──
  onAir: 'Na valu. Neka zrak teče.',
  cleanLit: 'Cijeli val je osvijetljen.',
  cleanBreaks: 'Gore i natrag bez prekida.',
  behind: 'Iza vala. Kreni ranije prema vrhu.',
  ahead: 'Ispred vala. Uspori.',
  shortTop: 'Ispod {top}. Prati val do samog vrha.',
  pastTop: 'Iznad {top}. Kreni ranije prema dolje.',
  jump: 'Preskok oko {note}. Prođi tuda polako.',
  break: 'Zvuk je stao oko {note}. Neka i tu zrak teče dalje.',
  breath: 'Udahni. Sljedeći val kreće od {note}.',
  tipCheeks:
    'Taj val nisam čuo. Neka usne budu mekane, a ako ne vibriraju, lagano pritisni prstom svaki obraz.',

  // ── At the result: about the whole run ──
  resultClean: 'Tri vala bez prekida.',
  resultFlip: 'Glas svaki put preskoči oko {note}. Uspori na tom mjestu.',
  resultBreaks: 'Zvuk staje oko {note}. Uzmi više zraka i pusti ga da teče.',
  tipOo: 'Ako usne ne vibriraju, može i „uuu”. Ja pratim visinu tona.',
  resultShort: 'Glas nije stigao do vrhova. Prati svaki val do samog vrha.',
  result: 'Na valu: {pct} vremena.',
  newBest: 'Novi rekord: {pct} vremena na valu.',
  again: 'Isti valovi, novi udah.',

  // ── The mic closed by itself ──
  restOff:
    'Cijelu minutu te nisam čuo, pa se mikrofon isključio. Dodirni ga i kreni opet.',
  leftStopped:
    'Krug staje kad izađeš iz aplikacije. Dodirni mikrofon i kreni ispočetka.',
} satisfies Translation<LipRollMercMessages>)
