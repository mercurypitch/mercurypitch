// ============================================================
// The Ear Lab's instruments, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// How a drill is answered names what is heard, and then a verb in the
// infinitive.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarInstrumentsMessages } from './instruments.messages'

export const MESSAGES = registerCatalog('i18n:ear-instruments.hr', {
  // ── The Desk ──
  desk: 'Mikseta',
  deskOnRow: 'Mikseta',

  // ── After a rating ──
  voice: '· glas {rating}',
  cleared: '· {value}',
  clearedValue: select({
    quarters: 'četvrtinke',
    eighths: 'osminke',
    triplets: 'triole',
    sixteenths: 'šesnaestinke',
  }),

  // ── How each drill is answered ──
  answerHairline: 'Dva tona: naći viši',
  answerBeatHunt: 'Dva para tonova: naći onaj koji treperi',
  answerHome:
    'Kadenca i jedan ton: imenovati stupanj, na tipke ili na mikrofon',
  answerGravity: 'Jedan od dvanaest tonova u zadanom tonalitetu: imenovati ga',
  answerThePull: 'Dva stupnja: naći onaj koji jače teži',
  answerCadence: 'Progresija na gitari: imenovati je rimskim brojevima',
  answerBassline:
    'Četiri temeljna tona u basu, ispod akorda tonike: ponoviti ih redom',
  answerTheGrid: 'Šest klikova: naći onaj izvan ritma',
  answerDrift: 'Niz klikova: čuti drži li se tempo, ubrzava ili usporava',
  answerLeap: 'Dva tona: imenovati interval',
  answerStack:
    'Jedan akord, svaki put na drugom temeljnom tonu: imenovati vrstu',
  answerDesk: 'Pojačan pojas, miks s više basova i greška koju treba imenovati',
  answerContour: 'Dva kratka tona: gore, dolje ili isto',
  answerEcho: 'Fraza u zadanom tonalitetu: ponoviti je redom',
  answerSpan: 'Fraza se produljuje ton po ton: koliko tonova pamtiš?',
  answerPulse: 'Takt ritma: tvoj prvi udarac pokreće tvoj takt',
  answerTheChart: 'Zapisani takt, uz klik: otkuckati ga iz nota',
  answerSubdivide: 'Dva takta na bubnjevima: imenovati mjeru',
} satisfies Translation<EarInstrumentsMessages>)
