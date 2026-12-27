// ============================================================
// The Legend room, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Legend and Founder are names, with no article. Where a line speaks of this
// one Legend it says `la melodia`, and `la linea` is the upright line on the
// stage alone.
//
// The plural goes by the melody's notes, `{n}`, and not by the lit ones, so no
// word agrees with `{lit}`: the noun stands in front, with a colon, and the
// chip counts `8/9 note`. In the names for a screen reader the count is a
// sentence of its own, since it has a colon already.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LegendRoomMessages } from './legend-room.messages'

export const MESSAGES = registerCatalog('i18n:legend-room.it', {
  // ── The door, before it has a Legend to show ──
  loading: 'Caricamento della melodia\u00a0Legend',
  failedLead: 'La melodia Legend non si è caricata.',
  failedRest: 'Controlla la connessione e\u00a0riprova.',
  tryAgain: 'Riprova',
  // As the More sheet's row says it (more.messages.it.ts).
  none: 'Nessuna melodia Legend in\u00a0corso.',

  // ── The Legend that is running ──
  notesOn: plural({
    one: '{n}\u00a0nota · {note}',
    many: '{n}\u00a0di note · {note}',
    other: '{n}\u00a0note · {note}',
  }),
  notesFromTo: plural({
    one: '{n}\u00a0nota · da {low} a\u00a0{high}',
    many: '{n}\u00a0di note · da {low} a\u00a0{high}',
    other: '{n}\u00a0note · da {low} a\u00a0{high}',
  }),
  poster: 'La melodia: {notes}',
  takesStillCount: 'In chiusura: i tentativi contano ancora, ma per\u00a0poco',
  hearLine: 'Ascolta la melodia',
  stopLine: 'Interrompi la melodia',
  hearOriginal: 'Ascolta l’originale',
  range: select({
    above:
      'Questa melodia è scritta sopra la tua estensione di {voice}: è un’impresa per un’altra voce. Se vuoi, cantala lo stesso. Il punteggio si calcola sulle note\u00a0scritte.',
    below:
      'Questa melodia è scritta sotto la tua estensione di {voice}: è un’impresa per un’altra voce. Se vuoi, cantala lo stesso. Il punteggio si calcola sulle note\u00a0scritte.',
  }),

  asksFor: 'richiesto',
  founderScore: 'Founder',
  yourBest: 'il tuo record',

  sang: plural({
    one: '{n}\u00a0persona ha cantato questa melodia',
    many: '{n}\u00a0di persone hanno cantato questa melodia',
    other: '{n}\u00a0persone hanno cantato questa melodia',
  }),
  completed: plural({
    one: '{n}\u00a0l’ha\u00a0superata',
    many: '{n}\u00a0l’hanno\u00a0superata',
    other: '{n}\u00a0l’hanno\u00a0superata',
  }),
  counts: '{sang}, {completed}',

  // ── The board ──
  board: 'Classifica',
  founder: 'Founder',
  you: 'Tu',
  // The switch by its own words, as the Account screen has it.
  notRanked:
    'Il tuo record: {best}%. Non è in classifica. Per entrarci, attiva “Mostra il mio nome in pubblico” nella pagina\u00a0Account.',
  beatFounder: 'Hai superato Founder. Il tuo record: {best}%',
  bestInTop: plural({
    one: 'Il tuo record: {best}%, nel primo {top}% di {n}\u00a0persona',
    many: 'Il tuo record: {best}%, nel primo {top}% di {n}\u00a0di\u00a0persone',
    other: 'Il tuo record: {best}%, nel primo {top}% di {n}\u00a0persone',
  }),

  // ── The past Legends ──
  // The name takes no plural, so the heading says the noun.
  past: 'Melodie precedenti',
  closed: 'Terminata',
  // The day stands behind a colon: `il` would be wrong before 8 and 11.
  closedOn: 'Terminata: {date}',
  podium: 'Il podio di “{title}”',
  nameWithheld: 'Nome nascosto',

  // ── The two buttons, and what stands over them ──
  singIt: 'Cantala',
  signInToSing: 'Accedi per cantarla',
  // `Esercitati` alone would also read as "practiced", of several men.
  practice: 'Allenamento',
  buttonsNote:
    '“Cantala” pubblica un tentativo in classifica. Con “Allenamento” non viene mai conservato\u00a0nulla.',
  nowOnBoard: 'Partecipi alla classifica. Tocca “Cantala” per\u00a0iniziare.',
  savingLast: 'Invio del tuo ultimo tentativo',

  // ── The question before a first take for the board ──
  consentTitle: 'Cantarla per la\u00a0classifica?',
  consentBody:
    'Un tentativo per la classifica mostra il nome del tuo account e il tuo punteggio nella classifica pubblica di questa melodia Legend, e li conserva sul suo podio dopo la chiusura. Puoi disattivare “Mostra il mio nome in pubblico” in qualsiasi momento nella pagina Account: allora anche i podi passati nascondono il tuo\u00a0nome.',
  consentPractice:
    'Preferisci di no? Cantala per allenarti: in classifica non viene inserito\u00a0nulla.',
  // As the Account screen says it of the same switch.
  consentFailed: 'La scelta non è stata\u00a0salvata. Riprova.',
  // The Account screen's switch, word for word.
  consentYes: 'Mostra il mio nome in\u00a0pubblico',
  consentNo: 'Esercitati fuori classifica',
  consentLater: 'Non ora',

  // ── The take ──
  // The chip has 33 characters drawn, so a take for the board is named by the
  // board alone, beside its opposite, a practice.
  getReady: select({
    ranked: 'Classifica · Preparati',
    practice: 'Allenamento · Preparati',
  }),
  rankedLit: plural({
    one: 'Classifica · {lit}/{n}\u00a0nota',
    many: 'Classifica · {lit}/{n}\u00a0note',
    other: 'Classifica · {lit}/{n}\u00a0note',
  }),
  practiceLit: plural({
    one: 'Allenamento · {lit}/{n}\u00a0nota',
    many: 'Allenamento · {lit}/{n}\u00a0note',
    other: 'Allenamento · {lit}/{n}\u00a0note',
  }),
  lit: plural({
    one: 'Note intonate: {lit}\u00a0su\u00a0{n}',
    many: 'Note intonate: {lit}\u00a0su\u00a0{n}',
    other: 'Note intonate: {lit}\u00a0su\u00a0{n}',
  }),
  stage: '{title}. {lit}',
  stageNoTitle: 'La melodia Legend. {lit}',
  startsOn:
    'Si comincia da\u00a0{note}. Canta ogni nota quando arriva alla\u00a0linea.',
  singEach: 'Canta ogni nota quando arriva alla\u00a0linea.',
  asWritten: 'Le note restano quelle scritte, per\u00a0tutti',
  end: 'Termina e vedi il\u00a0punteggio',
  stop: 'Interrompi',
  micDenied:
    'Il microfono è disattivato per questa app. Consentilo nelle impostazioni, poi\u00a0riprova.',
  back: 'Torna a Legend',

  // ── The result ──
  practiceTake: 'Allenamento',
  state: select({
    practice: 'Fuori classifica',
    saving: 'Invio del punteggio…',
    posted: 'Punteggio pubblicato',
    failed: 'Punteggio non pubblicato',
  }),
  asks: 'Punteggio richiesto: {target}%.',
  asksReached: 'Punteggio richiesto: {target}%, e l’hai\u00a0raggiunto.',
  badge: 'Il badge di questa melodia è\u00a0tuo.',
  savingTake: 'Invio del tuo tentativo',
  notSignedIn:
    'Accedi per pubblicare i tuoi punteggi su Legend: questo tentativo non è stato\u00a0conservato.',
  notPosted:
    'Il tuo punteggio non è stato pubblicato. Canta di nuovo la melodia quando\u00a0vuoi.',
  signIn: 'Accedi',
  practiceStays: 'L’allenamento resta fuori\u00a0classifica.',

  take: 'Il tuo tentativo. {lit}',
  takeMissed: 'Il tuo tentativo. {lit}. {misses}',
  missedOne: select({
    flat: '{note}: nota mancata, troppo\u00a0bassa',
    sharp: '{note}: nota mancata, troppo\u00a0alta',
    unsung: '{note}: nota non\u00a0cantata',
    unsteady: '{note}: nota mancata, instabile',
  }),
  missedTwo: '{first}, {second}',
  // `{more}` may be one, so no word may agree with it: `altre 1` is wrong.
  missedMany: plural({
    one: '{n}\u00a0nota mancata: {first}, {second} e\u00a0ancora\u00a0{more}',
    many: '{n}\u00a0di note mancate: {first}, {second} e\u00a0ancora\u00a0{more}',
    other: '{n}\u00a0note mancate: {first}, {second} e\u00a0ancora\u00a0{more}',
  }),
  missedNote: select({
    flat: '{note} troppo\u00a0bassa',
    sharp: '{note} troppo\u00a0alta',
    unsung: '{note} non\u00a0cantata',
    unsteady: '{note} instabile',
  }),

  merc: select({
    'beat-founder': 'Il tuo record passa davanti a quello di\u00a0Founder.',
    completed: 'Questo tentativo è in\u00a0classifica.',
    attempted: 'È in classifica. Ogni tentativo ti fa\u00a0migliorare.',
  }),
} satisfies Translation<LegendRoomMessages>)
