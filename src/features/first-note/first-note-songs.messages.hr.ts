// ============================================================
// First note's songs, in Croatian (hr-HR): the pill over the mic and its sheet
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// To read a song is `analizirati`, and a line of it that the singer comes
// in on is a `fraza`: `linija` is the one on the screen.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { FirstNoteSongsMessages } from './first-note-songs.messages'

export const MESSAGES = registerCatalog('i18n:first-note-songs.hr', {
  // ── The three choices, by name, on the pill and in the sheet ──
  // Under `Pjesme`, so the noun can stay out.
  examples: 'Ogledne',
  yours: 'Tvoje',
  mix: 'Sve',
  examplesLine: plural({
    one: '{n}\u00a0pjesma dolazi uz\u00a0aplikaciju',
    few: '{n}\u00a0pjesme dolaze uz\u00a0aplikaciju',
    other: '{n}\u00a0pjesama dolazi uz\u00a0aplikaciju',
  }),
  mixLine: 'Ogledne pjesme i tvoje,\u00a0zajedno',
  readingYours: 'Analiza tvojih pjesama:\u00a0{progress}\u00a0%',
  ready: plural({
    one: '{n}\u00a0pjesma je\u00a0spremna',
    few: '{n}\u00a0pjesme su\u00a0spremne',
    other: '{n}\u00a0pjesama je\u00a0spremno',
  }),

  // ── The pill over the mic, to a screen reader ──
  pill: 'Pjesme: {source}',
  pillWords: 'Pjesme: {source}. Tekst se prikazuje',
  pillReading: 'Pjesme: {source}. Analiza pjesme „{title}”, {progress}\u00a0%',
  pillWordsReading:
    'Pjesme: {source}. Tekst se prikazuje. Analiza pjesme „{title}”, {progress}\u00a0%',
  pillWordsMark: 'Tekst',
  progress: '{progress}\u00a0%',

  // ── The sheet ──
  title: 'Pjesme',
  lead: 'Pjesme u kojima te bend vodi do ulaska. Jedan krug ima najviše šest\u00a0ulazaka.',
  close: 'Zatvori',
  sources: 'Odabir pjesama',
  yourSongs: 'Tvoje pjesme',
  split: plural({
    one: '{n}\u00a0razdvojena pjesma',
    few: '{n}\u00a0razdvojene pjesme',
    other: '{n}\u00a0razdvojenih pjesama',
  }),
  whileYouSing: 'Dok pjevaš',
  showWords: 'Prikaži tekst',
  showWordsLine: 'Prikazuje tekst koji pjevaš kad glazba\u00a0stane.',

  // ── A song of the singer's own, on its row ──
  notRead: 'Još nije analizirana',
  reading: 'Analiza pjesme…',
  readingTitle: 'Analiza pjesme „{title}”',
  entries: plural({
    one: '{n}\u00a0ulazak',
    few: '{n}\u00a0ulaska',
    other: '{n}\u00a0ulazaka',
  }),
  noClearEntries: 'Izostavljeno: nema jasnih\u00a0ulazaka',
  fewEntries: plural({
    one: 'Izostavljeno: samo {n}\u00a0jasan ulazak, a treba ih\u00a0{min}',
    few: 'Izostavljeno: samo {n}\u00a0jasna ulaska, a treba ih\u00a0{min}',
    other: 'Izostavljeno: samo {n}\u00a0jasnih ulazaka, a treba ih\u00a0{min}',
  }),
  tooLong: select({
    phone: 'Izostavljeno: pjesma je preduga za analizu na ovom\u00a0telefonu',
    iPad: 'Izostavljeno: pjesma je preduga za analizu na ovom\u00a0iPadu',
    tablet: 'Izostavljeno: pjesma je preduga za analizu na ovom\u00a0tabletu',
  }),
  noVoice: 'Izostavljeno: nema vokala za\u00a0analizu',
  unreadable: 'Analiza ove pjesme nije\u00a0uspjela',
  why: 'Zašto se preskače „{title}”',
  readAgain: 'Ponovo analiziraj „{title}”',

  // ── Why a song sits out, under its row ──
  whyTip:
    'Najbolje odgovaraju pjesme s pauzom prije svake fraze i jasnim tonom na njezinom\u00a0početku.',
  whyNoNotes: 'U vokalu ove pjesme nismo našli tonove za\u00a0analizu.',
  // Only ever read behind `Od`, so each form is already in the genitive.
  lines: plural({
    one: '{n}\u00a0fraze',
    few: '{n}\u00a0fraze',
    other: '{n}\u00a0fraza',
  }),
  whyNone:
    'Od {lines} nijedna nema jasan ulazak. Pjesma ih treba najmanje\u00a0{min}.',
  whySome: plural({
    one: 'Od {lines} samo {n} ima jasan ulazak. Pjesma ih treba najmanje\u00a0{min}.',
    few: 'Od {lines} samo {n} imaju jasan ulazak. Pjesma ih treba najmanje\u00a0{min}.',
    other:
      'Od {lines} samo {n} ima jasan ulazak. Pjesma ih treba najmanje\u00a0{min}.',
  }),
  breathless: plural({
    one: '{n}\u00a0fraza dolazi odmah nakon prethodne, bez pauze u kojoj bend svira\u00a0sam.',
    few: '{n}\u00a0fraze dolaze odmah nakon prethodne, bez pauze u kojoj bend svira\u00a0sam.',
    other:
      '{n}\u00a0fraza dolazi odmah nakon prethodne, bez pauze u kojoj bend svira\u00a0sam.',
  }),
  unsteady: plural({
    one: '{n}\u00a0fraza počinje bez jasnog tona: vokal do njega klizi, hrapav je ili se\u00a0ljulja.',
    few: '{n}\u00a0fraze počinju bez jasnog tona: vokal do njega klizi, hrapav je ili se\u00a0ljulja.',
    other:
      '{n}\u00a0fraza počinje bez jasnog tona: vokal do njega klizi, hrapav je ili se\u00a0ljulja.',
  }),
  late: plural({
    one: '{n}\u00a0fraza prekasno uhvati svoj ton nakon ulaska\u00a0vokala.',
    few: '{n}\u00a0fraze prekasno uhvate svoj ton nakon ulaska\u00a0vokala.',
    other: '{n}\u00a0fraza prekasno uhvati svoj ton nakon ulaska\u00a0vokala.',
  }),
  disagree: plural({
    one: '{n}\u00a0fraza ima prvi ton koji nismo uspjeli odrediti: dva načina slušanja daju različite\u00a0tonove.',
    few: '{n}\u00a0fraze imaju prvi ton koji nismo uspjeli odrediti: dva načina slušanja daju različite\u00a0tonove.',
    other:
      '{n}\u00a0fraza ima prvi ton koji nismo uspjeli odrediti: dva načina slušanja daju različite\u00a0tonove.',
  }),
  offKey: plural({
    one: '{n}\u00a0fraza nije otpjevana sasvim\u00a0čisto.',
    few: '{n}\u00a0fraze nisu otpjevane sasvim\u00a0čisto.',
    other: '{n}\u00a0fraza nije otpjevano sasvim\u00a0čisto.',
  }),
  farOff: plural({
    one: '{n}\u00a0fraza počinje daleko od ostalih tonova\u00a0pjesme.',
    few: '{n}\u00a0fraze počinju daleko od ostalih tonova\u00a0pjesme.',
    other: '{n}\u00a0fraza počinje daleko od ostalih tonova\u00a0pjesme.',
  }),
} satisfies Translation<FirstNoteSongsMessages>)
