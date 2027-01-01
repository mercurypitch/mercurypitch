// ============================================================
// Collections copy — every word of /games/collections, in both languages
// ============================================================

import { MAX_PARTY_COLLECTION_ITEMS, PARTY_PACK_TEXT_LIMITS, } from '../../../src/lib/party-game-packs'
import type { GamesLocale } from '../src/i18n'
import { MAX_DEBATE_HINTS } from './collections-entries'

const MAX = MAX_PARTY_COLLECTION_ITEMS
const HINT_CHARS = PARTY_PACK_TEXT_LIMITS.debateHint

const hr = {
  page: 'Moje kolekcije',
  allGames: 'Sve igre',
  listHead: 'Kolekcije',
  newQuiz: '+ Kviz',
  newDebate: '+ Debata',
  importFile: 'Uvezi JSON datoteku',
  all: 'Sve',
  quiz: 'Kviz',
  debate: 'Debata',
  quizGame: 'Kviz na Eks',
  debateGame: 'Bez Filtera',
  noCollections: 'Još nema kolekcija.',
  onlyHere: 'samo na ovom uređaju',

  // ── Account ──
  lanHead: 'Kućna mreža',
  lanSub: 'Kolekcije ostaju u ovom pregledniku.',
  accountBtn: 'Račun',
  outHead: 'Samo na ovom uređaju',
  signInBtn: 'Prijavi se za sinkronizaciju',
  expiredHead: 'Prijava je istekla',
  signInAgain: 'Prijavi se ponovno',

  // ── Where the text stands ──
  saved: 'Spremljeno',
  saving: 'Sprema se',
  device: 'Spremljeno na ovom uređaju',
  offline: 'Bez mreže, spremljeno na ovom uređaju',
  refused: 'Spremljeno samo na ovom uređaju',
  lost: 'Nije spremljeno: preglednik to ne dopušta. Izvezi JSON.',

  // ── One collection ──
  emptyHead: 'Odaberi ili napravi kolekciju',
  namePh: 'Naziv kolekcije (npr. Pub kviz u petak)',
  language: 'Jezik',
  addNotes: 'Dodaj bilješku',
  notesPh: 'Kratak opis ili bilješka (neobavezno)',
  exportBtn: 'Izvezi JSON',
  deleteBtn: 'Obriši',
  entries: 'Stavke',
  other: {
    title: {
      says: (text: string) => `Na drugom uređaju kolekcija se zove „${text}”.`,
      take: 'Uzmi taj naziv',
      keep: 'Zadrži moj',
    },
    description: {
      says: (text: string) => `Na drugom uređaju bilješka glasi „${text}”.`,
      take: 'Uzmi tu bilješku',
      keep: 'Zadrži moju',
    },
  },

  // ── The form ──
  addQuiz: 'Novo pitanje',
  addDebate: 'Nova tema za debatu',
  editEntry: (n: number) => `Uređivanje ${n}. stavke`,
  addEntry: 'Dodaj u kolekciju',
  done: 'Gotovo',
  cancel: 'Odustani',
  discard: 'Odbaci',
  twoPlaces:
    'Ova je stavka promijenjena i na drugom uređaju. Ta je verzija na popisu.',

  // ── The list ──
  noEntries: 'Još nema stavki. Gore upiši prvo pitanje ili temu.',
  edit: 'Uredi',
  remove: 'Obriši',
  up: 'Pomakni gore',
  down: 'Pomakni dolje',
  unfinished: 'Nedovršeno',
  unfinishedChange: 'Nedovršena izmjena',
  noText: 'Bez teksta',
  twoVersions: 'Dvije verzije',
  keepOnly: 'Zadrži samo ovu',
  keepBoth: 'Zadrži obje',
  bin: (n: number) => `Obrisano (${n})`,
  bring: 'Vrati',
  restore: 'Vrati',

  // ── What just happened ──
  collectionGone: 'Kolekcija obrisana',
  entryGone: 'Stavka obrisana',
  discarded: 'Odbačeno',
  changeUndone: 'Izmjena odbačena',
  goneElsewhere: (title: string) =>
    `Kolekcija „${title}” obrisana je na drugom uređaju`,
  revived: (title: string) =>
    `Kolekcija „${title}” ostaje jer se u njoj još pisalo`,
  adopted: (n: number): string =>
    n === 1
      ? 'Kolekcija s ovog uređaja sada je na tvom računu'
      : 'Kolekcije s ovog uređaja sada su na tvom računu',
  imported: (n: number) => `Uvezeno stavki: ${n}`,
  leftOut: (n: number) => `Nedovršene stavke koje nisu u datoteci: ${n}`,

  // ── What is missing ──
  problem: {
    prompt: 'Upiši pitanje od barem 4 znaka.',
    answer: 'Upiši barem jedan točan odgovor.',
    number: 'Točan odgovor mora biti broj.',
    range: 'Točan broj mora biti unutar raspona.',
    options: 'Ispuni barem 2 odgovora.',
    statements: 'Ispuni sve tri tvrdnje.',
    correct: 'Kao točan označi odgovor koji nije prazan.',
    statement: 'Upiši tvrdnju od barem 6 znakova.',
    hints: `Najviše ${MAX_DEBATE_HINTS} hinta, svaki do ${HINT_CHARS} znakova.`,
    full: `Kolekcija je puna: ${MAX} stavki.`,
  },

  // ── Fields ──
  kinds: {
    choice: 'Izbor (A–D)',
    type: 'Upiši odgovor',
    two_lies: '2 laži i 1 istina',
    estimate: 'Procjena',
  },
  field: {
    prompt: ['Pitanje', 'Upiši svoje pitanje…'],
    answer: [
      'Točan odgovor',
      'Točni odgovori odvojeni zarezom (npr. Zagreb, Grad Zagreb)',
    ],
    estAns: ['Točan broj', 'Točan broj (npr. 1991)'],
    estUnit: ['Jedinica', 'km, god., %'],
    estMin: ['Najmanje', 'Najmanje'],
    estMax: ['Najviše', 'Najviše'],
    hint: ['Hint', 'Kratak hint za igrače…'],
    expl: ['Objašnjenje', 'Zanimljivost koja se prikazuje nakon odgovora…'],
    statement: ['Tvrdnja', 'Npr. Ananas na pizzi treba zakonom zabraniti.'],
    stanceA: ['Stav A (ZA)', 'Brani tvrdnju'],
    stanceB: ['Stav B (PROTIV)', 'Osporava tvrdnju'],
    hintsA: ['Hintovi A', 'Hintovi za stav A (jedan u retku, najviše 3)'],
    hintsB: ['Hintovi B', 'Hintovi za stav B (jedan u retku, najviše 3)'],
  },
  option: 'Odgovor',
  lie: 'Tvrdnja',
  correct: 'Točno',
  pickChoice: 'Dodirni slovo točnog odgovora',
  pickTruth: 'Dodirni slovo jedine istinite tvrdnje',
  more: {
    hint: 'Dodaj hint',
    expl: 'Dodaj objašnjenje',
    hints: 'Dodaj hintove za stavove',
  },
  answerKey: 'Odgovor',
  debateTag: 'Debata',
}

export type CollectionsCopy = typeof hr

const en: CollectionsCopy = {
  page: 'My Collections',
  allGames: 'All games',
  listHead: 'Collections',
  newQuiz: '+ Quiz',
  newDebate: '+ Debate',
  importFile: 'Import JSON file',
  all: 'All',
  quiz: 'Quiz',
  debate: 'Debate',
  quizGame: 'Pub Quiz',
  debateGame: 'No Filter Debate',
  noCollections: 'No collections yet.',
  onlyHere: 'only on this device',

  lanHead: 'Home network',
  lanSub: 'Collections stay in this browser.',
  accountBtn: 'Account',
  outHead: 'Only on this device',
  signInBtn: 'Sign in to sync',
  expiredHead: 'Your sign-in has expired',
  signInAgain: 'Sign in again',

  saved: 'Saved',
  saving: 'Saving',
  device: 'Saved on this device',
  offline: 'Offline, saved on this device',
  refused: 'Saved on this device only',
  lost: 'Not saved: this browser won’t allow it. Export JSON.',

  emptyHead: 'Pick or create a collection',
  namePh: 'Collection name (e.g. Friday pub quiz)',
  language: 'Language',
  addNotes: 'Add notes',
  notesPh: 'Short notes or description (optional)',
  exportBtn: 'Export JSON',
  deleteBtn: 'Delete',
  entries: 'Entries',
  other: {
    title: {
      says: (text) => `Another device calls it “${text}”.`,
      take: 'Use that name',
      keep: 'Keep mine',
    },
    description: {
      says: (text) => `On another device the notes say “${text}”.`,
      take: 'Use those notes',
      keep: 'Keep mine',
    },
  },

  addQuiz: 'New question',
  addDebate: 'New debate prompt',
  editEntry: (n) => `Editing entry #${n}`,
  addEntry: 'Add to collection',
  done: 'Done',
  cancel: 'Cancel',
  discard: 'Discard',
  twoPlaces:
    'This entry was changed on another device too. That version is in the list.',

  noEntries: 'No entries yet. Write your first entry above.',
  edit: 'Edit',
  remove: 'Delete',
  up: 'Move up',
  down: 'Move down',
  unfinished: 'Unfinished',
  unfinishedChange: 'Unfinished change',
  noText: 'No text',
  twoVersions: 'Two versions',
  keepOnly: 'Keep only this',
  keepBoth: 'Keep both',
  bin: (n) => `Deleted (${n})`,
  bring: 'Undo',
  restore: 'Restore',

  collectionGone: 'Collection deleted',
  entryGone: 'Entry deleted',
  discarded: 'Discarded',
  changeUndone: 'Change discarded',
  goneElsewhere: (title) => `“${title}” was deleted on another device`,
  revived: (title) => `“${title}” stays: it was still being written`,
  adopted: (n) =>
    n === 1
      ? 'The collection from this device is in your account now'
      : 'The collections from this device are in your account now',
  imported: (n) => `Entries imported: ${n}`,
  leftOut: (n) => `Unfinished entries left out of the file: ${n}`,

  problem: {
    prompt: 'Enter a question of at least 4 characters.',
    answer: 'Enter at least one accepted answer.',
    number: 'The answer has to be a number.',
    range: 'The exact number has to be inside the range.',
    options: 'Fill in at least 2 options.',
    statements: 'Fill in all three statements.',
    correct: 'Mark a filled-in option as correct.',
    statement: 'Enter a debate statement of at least 6 characters.',
    hints: `Up to ${MAX_DEBATE_HINTS} hints, ${HINT_CHARS} characters each.`,
    full: `This collection is full: ${MAX} entries.`,
  },

  kinds: {
    choice: 'Multiple choice',
    type: 'Type answer',
    two_lies: '2 Lies & 1 Truth',
    estimate: 'Estimate',
  },
  field: {
    prompt: ['Question', 'Write your question…'],
    answer: [
      'Answer',
      'Accepted answers, comma-separated (e.g. Zagreb, Grad Zagreb)',
    ],
    estAns: ['Exact number', 'Exact number (e.g. 1991)'],
    estUnit: ['Unit', 'km, years, %'],
    estMin: ['Min', 'Min'],
    estMax: ['Max', 'Max'],
    hint: ['Hint', 'A short clue for the players…'],
    expl: ['Explanation', 'A short note shown after the answer…'],
    statement: ['Statement', 'e.g. Pineapple belongs on pizza.'],
    stanceA: ['Stance A (FOR)', 'Defend it'],
    stanceB: ['Stance B (AGAINST)', 'Attack it'],
    hintsA: ['Hints A', 'Hints for A (one per line, max 3)'],
    hintsB: ['Hints B', 'Hints for B (one per line, max 3)'],
  },
  option: 'Option',
  lie: 'Statement',
  correct: 'Correct',
  pickChoice: 'Tap a letter to mark the correct answer',
  pickTruth: 'Tap a letter to mark the ONE true statement',
  more: {
    hint: 'Add hint',
    expl: 'Add explanation',
    hints: 'Add debate hints',
  },
  answerKey: 'Answer',
  debateTag: 'Debate',
}

const COPY: Record<GamesLocale, CollectionsCopy> = { hr, en }

export function collectionsCopy(locale: GamesLocale): CollectionsCopy {
  return COPY[locale]
}
