// ============================================================
// Pulse and The Chart, the words they share, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// An onset and a tap are both `udarac`: one the bar asks for, one the
// singer gives.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { RhythmDrillsMessages } from './rhythm-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-rhythm-drills.hr', {
  // ── The singer's bar, said over the stage ──
  yours: 'Ti si na redu. Prvi udarac pokreće takt.',
  tapping: plural({
    one: 'Dosad {n}\u00a0udarac.',
    few: 'Dosad {n}\u00a0udarca.',
    other: 'Dosad {n}\u00a0udaraca.',
  }),
  beatOf: plural({
    one: 'Doba {beat}\u00a0od\u00a0{n}',
    few: 'Doba {beat}\u00a0od\u00a0{n}',
    other: 'Doba {beat}\u00a0od\u00a0{n}',
  }),

  // ── The verdict, said over the stage ──
  clean: 'Bez promašaja. Svaki udarac je na mjestu.',
  noTake: 'Nijedan udarac. Takt je prošao prazan.',
  missedOnly: plural({
    one: 'Ne baš: nedostaje {n}\u00a0udarac.',
    few: 'Ne baš: nedostaju {n}\u00a0udarca.',
    other: 'Ne baš: nedostaje {n}\u00a0udaraca.',
  }),
  extraOnly: plural({
    one: 'Ne baš: {n}\u00a0udarac viška.',
    few: 'Ne baš: {n}\u00a0udarca viška.',
    other: 'Ne baš: {n}\u00a0udaraca viška.',
  }),
  missedAndExtra: 'Ne baš: {missed}, {extra}.',
  onsetsMissed: plural({
    one: 'nedostaje {n}\u00a0udarac',
    few: 'nedostaju {n}\u00a0udarca',
    other: 'nedostaje {n}\u00a0udaraca',
  }),
  extraTaps: plural({
    one: '{n}\u00a0udarac viška',
    few: '{n}\u00a0udarca viška',
    other: '{n}\u00a0udaraca viška',
  }),

  // ── On the pad ──
  padTap: 'Kuckaj',
  padClean: 'Bez promašaja',
  padNotQuite: 'Ne baš',
  padCountIn: 'uvodno brojanje',
  padFirstTap: 'prvi udarac pokreće tvoj takt',
  keySpace: 'Razmaknica',

  // ── Over the stage, after the round ──
  tempo: '{n}\u00a0BPM',

  // ── Under the pad that begins a run ──
  anchorNote:
    'Takt se mjeri od tvog prvog udarca, pa stalno kašnjenje ne\u00a0smeta.',
  roundTrip:
    'Od svakog udarca oduzima se {ms}\u00a0ms, koliko zvuk putuje tamo i\u00a0natrag.',

  // ── The plate's small print ──
  clears: 'Svladano: {value}',
  rawTaps: 'Udarci bez ispravka, latencija nije izmjerena',
} satisfies Translation<RhythmDrillsMessages>)
