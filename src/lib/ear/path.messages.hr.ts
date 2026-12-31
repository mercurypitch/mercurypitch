// ============================================================
// The Ear Path and its lamps, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarPathMessages } from './path.messages'

export const MESSAGES = registerCatalog('i18n:ear-path.hr', {
  // ── The card, on the bench and on the day's close ──
  title: 'Staza sluha',
  count: plural({
    one: 'Upaljeno: {lit} od\u00a0{n}',
    few: 'Upaljeno: {lit} od\u00a0{n}',
    other: 'Upaljeno: {lit} od\u00a0{n}',
  }),
  next: 'Sljedeće svjetlo: {orb}.',
  allLit: 'Sva svjetla na stazi su\u00a0upaljena.',

  // ── The milestones: a name, and what lights the orb ──
  firstReading: 'Prvo očitanje',
  firstReadingNote: 'Bilo koja vježba, bilo koji\u00a0krug.',
  firstSeal: 'Prvi pečat',
  firstSealNote: 'Kalibracija ostavlja crtu na\u00a0stupcu.',
  sealed: select({
    resolution: 'Sitne razlike zapečaćene',
    function: 'Funkcija zapečaćena',
    shape: 'Melodija zapečaćena',
    colour: 'Boja zvuka zapečaćena',
    time: 'Ritam zapečaćen',
  }),
  sealedNote: select({
    resolution: 'Pečat s očitanjem iz\u00a0postaje „Sitne razlike”.',
    function: 'Pečat s očitanjem iz\u00a0postaje „Funkcija”.',
    shape: 'Pečat s očitanjem iz\u00a0postaje „Melodija”.',
    colour: 'Pečat s očitanjem iz\u00a0postaje „Boja zvuka”.',
    time: 'Pečat s očitanjem iz\u00a0postaje „Ritam”.',
  }),
  firstRhythm: 'Prvi krug ritma',
  firstRhythmNote: '„Puls”, „Iz nota”, „Podjela”, „Tempo” ili\u00a0„Rešetka”.',
  firstWild: 'Prva stranica bilježnice',
  firstWildNote: 'Vježba s jednom od oglednih\u00a0pjesama.',
  firstDesk: 'Prvo očitanje na\u00a0mikseti',
  firstDeskNote: '„Boja”, „Basovi” ili „Nađi grešku” na\u00a0mikseti.',
  regulation: 'Trideset dana ugađanja',
  regulationNote: 'Sve tri dnevne vježbe, trideset\u00a0puta.',
} satisfies Translation<EarPathMessages>)
