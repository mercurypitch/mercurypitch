// ============================================================
// The phone's Progress page, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// The dates of a week begin with a figure ("3 ago - 9 ago"), so they stand
// after a comma or a colon: `Settimana 3 ago` would be read as week 3.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ProgressPageMessages } from './progress-page.messages'

export const MESSAGES = registerCatalog('i18n:progress-page.it', {
  // ── The top of the page ──
  whatCounts: 'Che cosa conta',
  share: 'Condividi i miei progressi',
  period: 'Periodo dei progressi',

  // ── The moments: the card at the top ──
  moments: 'Momenti',
  carousel: 'carosello',
  slide: 'scheda',
  chooseMoment: 'Scegli un momento',
  // A moment's title may have a colon of its own.
  momentDot: plural({
    one: 'Momento {index} di\u00a0{n}. {title}',
    many: 'Momento {index} di\u00a0{n}. {title}',
    other: 'Momento {index} di\u00a0{n}. {title}',
  }),
  shareMoment: 'Condividi questo momento',

  // ── The rhythm: the last weeks, a bar each ──
  // `Ritmo` alone is a station of the Ear Lab.
  rhythm: 'Il tuo ritmo',
  tapAWeek: 'Tocca una settimana',
  weeksTrace: 'La tua pratica, settimana per settimana',
  milestonePin: 'Settimana con un traguardo\u00a0raggiunto',

  weekBar: plural({
    one: 'Settimana {index} di\u00a0{n}, {dates}.',
    many: 'Settimana {index} di\u00a0{n}, {dates}.',
    other: 'Settimana {index} di\u00a0{n}, {dates}.',
  }),
  weekKinds: '{kinds}.',
  weekNoKinds: 'Tipi di sessione: nessuno.',
  weekLoaded: 'Solo dalla cronologia caricata.',
  weekMilestone: 'Traguardo raggiunto: {name}.',

  // ── A week, in the sheet its bar opens ──
  weekOf: 'Settimana: {dates}',
  week: plural({
    one: 'Settimana {index} di\u00a0{n}',
    many: 'Settimana {index} di\u00a0{n}',
    other: 'Settimana {index} di\u00a0{n}',
  }),
  weekDays: plural({
    one: 'giorno attivo',
    many: 'di giorni attivi',
    other: 'giorni attivi',
  }),
  weekAttempts: plural({
    one: 'sessione',
    many: 'di sessioni',
    other: 'sessioni',
  }),
  weekKindsList: 'Tipi di sessione in questi 7\u00a0giorni',
  weekMark: 'Traguardo raggiunto: {name}',
  weekRead: 'Questi dati vengono solo dalla cronologia\u00a0caricata.',

  // ── The skill threads ──
  threads: 'Prima e dopo',
  likeWithLike: 'A parità di condizioni',
  threadsNone: 'Ancora niente da confrontare.',
  threadsNoneText:
    'Rifai lo stesso esercizio per vedere un prima e un\u00a0dopo.',
  threadPoints: '{name}, {measure}',
  threadPoint: '{label}: {value}',

  // ── The voice ──
  voice: 'La tua voce',
  notMapped: 'Non ancora misurata',
  voiceNone: 'Si comincia con un’impronta\u00a0vocale.',
  voiceNoneText:
    'Misura la tua estensione una volta, e la tua voce comparirà accanto alle tue\u00a0sessioni.',
  rangeKeys:
    'Estensione misurata: da {low} a {high}, su una tastiera da {from} a {to}.',
  range: 'Da {low} a {high}',
  closestVoice: 'La voce più vicina: {singer}',

  // ── The practice paths ──
  paths: 'Le tue attività',
  mostRecent: 'Ultima attività.',

  // ── The milestones: the badges and achievements earned ──
  milestones: 'Traguardi',
  earnedNotEstimated: 'Raggiunti, non stimati',
  marksUnread:
    'I tuoi riconoscimenti non sono disponibili. Torna online per caricare i badge e gli obiettivi conservati. Non è stato eliminato\u00a0nulla.',
  marksNone:
    'Il tuo primo riconoscimento troverà posto qui. I traguardi compaiono solo quando li raggiungi\u00a0davvero.',
  marksShelf: 'Traguardi raggiunti',

  // ── Every badge and achievement there is, in a sheet ──
  cabinet: 'Badge e obiettivi',
  cabinetUnread:
    'Torna online per caricare i tuoi badge e i tuoi obiettivi. Non è stato eliminato\u00a0nulla.',
  badges: 'Badge',
  achievements: 'Obiettivi',
  goalCount: '{name}: {count}',

  // ── The history: one row a run ──
  history: 'Cronologia',
  filterHistory: 'Filtra la cronologia',
  historyNone: 'Nessuna sessione corrisponde a questo\u00a0filtro.',
  runKind: '{kind}:',

  // ── Before there is a record, and without one ──
  opening: 'Caricamento dei tuoi progressi.',
  emptyTitle: 'I tuoi progressi cominciano dalla prima\u00a0sessione.',
  emptyText:
    'Completa una sessione con un punteggio e la ritrovi qui, settimana per\u00a0settimana.',
  whatCountsAsProgress: 'Che cosa conta per i progressi',
  failedTitle: 'I tuoi progressi sono ancora\u00a0qui.',
  failedText: 'Prova ad aprire di nuovo la pagina\u00a0Progressi.',
  tryAgain: 'Riprova',
  partTitle: 'Alcuni dati non si sono\u00a0caricati.',
  partText: 'Questi sono gli ultimi dati\u00a0disponibili.',
  retry: 'Riprova',
} satisfies Translation<ProgressPageMessages>)
