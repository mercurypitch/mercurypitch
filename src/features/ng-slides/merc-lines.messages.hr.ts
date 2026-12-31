// Merc's lines in Ng slides in Croatian (hr-HR).
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The sound at the end of "sing" is the n of `tango`; the hum that stops is
// the `ng` itself.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides-merc.hr', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introSing: 'Pjevaj na „ng”, kao n u „tango”. Klizi do vrha i natrag.',
  introFollow: 'Pjevaj na „ng” i prati luk mosta gore pa dolje.',
  routineSlide: 'Pjevaj na „ng” i klizi preko luka mosta.',
  anyBuild:
    'Prvo na „ng” otpjevaj ton koji ti leži. Od njega ću složiti sirene.',
  foundStart: 'Evo ga. Prva sirena kreće od {note}.',

  // ── Before the first slide: the first note plays, then the arch rolls in ──
  listenReach: 'Ovo je {note}. Pjevuši ga kad luk mosta stigne do mene.',
  listenStart: 'To je {note}. Počni pjevušiti kad luk mosta stigne do mene.',

  // ── Between slides: about the slide just sung ──
  onKeep: 'Na liniji. Klizi dalje.',
  behind: 'Malo iza linije. Počni sirenu ranije.',
  ahead: 'Ispred linije. Klizi sporije.',
  topFlat: 'Ispod {top}. Ciljaj malo više.',
  topSharp: 'Iznad {top}. Kreni ranije prema dolje.',
  jump: 'Preskok oko {note}. Klizi tuda polako.',
  break: 'Tu je „ng” stao. Drži ga do kraja sirene.',
  breath: 'Udahni. Sljedeća sirena kreće od {note}.',
  silent: 'Tu sirenu nisam čuo. Sljedeća kreće od {note}.',
  cleanSmooth: 'Glatko do vrha i natrag.',
  cleanJumps: 'Bez ijednog preskoka.',

  // ── At the result: about the whole run ──
  resultClean: 'Pet sirena bez preskoka.',
  resultFlip: 'Glas svaki put preskoči oko {note}. Uspori na tom mjestu.',
  resultTops: 'Vrhovi su bili preniski. Popni se sve do najvišeg tona.',
  resultLate: 'Glas ti je kasnio za linijom. Svaku sirenu počni malo ranije.',
  result: 'Na liniji: {pct} vremena.',
  newBest: 'Novi rekord: {pct} vremena na liniji.',
  again: 'Iste sirene, novi udah.',

  // ── The mic closed by itself ──
  restOff:
    'Cijelu minutu te nisam čuo, pa se mikrofon isključio. Dodirni ga i kreni opet.',
  leftStopped:
    'Krug staje kad izađeš iz aplikacije. Dodirni mikrofon i kreni ispočetka.',
} satisfies Translation<NgSlidesMercMessages>)
