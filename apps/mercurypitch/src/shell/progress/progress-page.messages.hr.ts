// ============================================================
// The phone's Progress page, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ProgressPageMessages } from './progress-page.messages'

export const MESSAGES = registerCatalog('i18n:progress-page.hr', {
  // ── The top of the page ──
  whatCounts: 'Što se ubraja',
  share: 'Podijeli svoj napredak',
  period: 'Razdoblje napretka',

  // ── The moments: the card at the top ──
  moments: 'Trenuci',
  carousel: 'vrtuljak',
  slide: 'kartica',
  chooseMoment: 'Odaberi trenutak',
  // The title comes first: it ends in a full stop of its own, and a figure
  // before a full stop would be read as an ordinal ("od 4.").
  momentDot: plural({
    one: '{title} Trenutak {index} od\u00a0{n}',
    few: '{title} Trenutak {index} od\u00a0{n}',
    other: '{title} Trenutak {index} od\u00a0{n}',
  }),
  shareMoment: 'Podijeli ovaj trenutak',

  // ── The rhythm: the last weeks, a bar each ──
  // `Ritam` alone is a station of the Ear Lab.
  rhythm: 'Tvoj ritam',
  tapAWeek: 'Dodirni tjedan',
  weeksTrace: 'Tvoje vježbanje, tjedan po tjedan',
  milestonePin: 'Tjedan s\u00a0dosegnutim\u00a0ciljem',

  weekBar: plural({
    one: 'Tjedan {index} od\u00a0{n}, {dates}.',
    few: 'Tjedan {index} od\u00a0{n}, {dates}.',
    other: 'Tjedan {index} od\u00a0{n}, {dates}.',
  }),
  weekKinds: '{kinds}.',
  weekNoKinds: 'Nijedna vrsta kruga nije zabilježena.',
  weekLoaded: 'Samo iz učitane povijesti.',
  weekMilestone: 'Dosegnut cilj: {name}.',

  // ── A week, in the sheet its bar opens ──
  weekOf: 'Tjedan od {dates}',
  week: plural({
    one: 'Tjedan {index} od\u00a0{n}',
    few: 'Tjedan {index} od\u00a0{n}',
    other: 'Tjedan {index} od\u00a0{n}',
  }),
  weekDays: plural({
    one: 'aktivan dan',
    few: 'aktivna dana',
    other: 'aktivnih dana',
  }),
  weekAttempts: plural({ one: 'krug', few: 'kruga', other: 'krugova' }),
  weekKindsList: 'Vrste krugova u\u00a0ovih 7\u00a0dana',
  weekMark: 'Dosegnut cilj: {name}',
  weekRead: 'Ovi podaci su samo iz učitane\u00a0povijesti.',

  // ── The skill threads ──
  threads: 'Prije i\u00a0poslije',
  likeWithLike: 'Pod istim uvjetima',
  threadsNone: 'Zasad nema ničega za\u00a0usporedbu.',
  threadsNoneText:
    'Ponovi istu vježbu i\u00a0vidjet ćeš kako je bilo prije, a\u00a0kako\u00a0poslije.',
  threadPoints: '{name}, {measure}',
  threadPoint: '{label}: {value}',

  // ── The voice ──
  voice: 'Tvoj glas',
  notMapped: 'Još nije izmjeren',
  voiceNone: 'Sve počinje otiskom\u00a0glasa.',
  voiceNoneText:
    'Izmjeri svoj raspon jednom i\u00a0tvoj glas će stajati ovdje, uz tvoje\u00a0vježbanje.',
  rangeKeys:
    'Izmjereni raspon od {low} do {high}, na klavijaturi od {from} do {to}.',
  range: '{low} do {high}',
  closestVoice: 'Najsličniji glas: {singer}',

  // ── The practice paths ──
  paths: 'Tvoje aktivnosti',
  mostRecent: 'Zadnja aktivnost.',

  // ── The milestones: the badges and achievements earned ──
  milestones: 'Ciljevi',
  earnedNotEstimated: 'Dosegnuti, a\u00a0ne\u00a0procijenjeni',
  marksUnread:
    'Tvoja priznanja trenutačno nisu dostupna. Poveži se s\u00a0internetom da se učitaju spremljene značke i\u00a0postignuća. Ništa nije\u00a0izbrisano.',
  marksNone:
    'Ovdje će stajati tvoje prvo osvojeno priznanje. Cilj se pojavljuje tek kad ga stvarno\u00a0dosegneš.',
  marksShelf: 'Dosegnuti ciljevi',

  // ── Every badge and achievement there is, in a sheet ──
  cabinet: 'Značke i\u00a0postignuća',
  cabinetUnread:
    'Poveži se s\u00a0internetom da se učitaju tvoje značke i\u00a0postignuća. Ništa nije\u00a0izbrisano.',
  badges: 'Značke',
  achievements: 'Postignuća',
  goalCount: '{name}: {count}',

  // ── The history: one row a run ──
  history: 'Povijest',
  filterHistory: 'Filtriraj povijest',
  historyNone: 'Nijedan zabilježeni krug ne odgovara ovom\u00a0filtru.',
  runKind: '{kind}.',

  // ── Before there is a record, and without one ──
  opening: 'Tvoj napredak se učitava.',
  emptyTitle: 'Tvoj napredak počinje prvim\u00a0krugom.',
  emptyText:
    'Dovrši krug s\u00a0rezultatom i\u00a0naći ćeš ga ovdje, tjedan po\u00a0tjedan.',
  whatCountsAsProgress: 'Što se ubraja u\u00a0napredak',
  failedTitle: 'Tvoj spremljeni napredak je i\u00a0dalje na svom\u00a0mjestu.',
  failedText: 'Pokušaj ponovo otvoriti stranicu\u00a0Napredak.',
  tryAgain: 'Pokušaj ponovo',
  partTitle: 'Dio podataka se nije\u00a0učitao.',
  partText: 'Vidiš zadnje dostupne\u00a0podatke.',
  retry: 'Ponovo',
} satisfies Translation<ProgressPageMessages>)
