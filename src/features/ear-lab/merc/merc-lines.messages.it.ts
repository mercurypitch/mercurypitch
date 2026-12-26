// ============================================================
// Merc's lines in the Ear Lab, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// A drill's name stands in quotation marks inside a sentence, `Inizia “Per un
// pelo”`, and behind a colon in Merc's own lines, where it is what comes next.
// What a drill asks is `la domanda`, so an answer is `giusta`. A slip says what
// the ear heard, `hai sentito`, and blames nobody.

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MercLinesMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:ear-merc-lines.it', {
  // ── Merc over the bench ──
  newHere: 'Prima volta qui? Inizia con le tre prove di oggi.',
  drillsLeft: select({
    '1': 'Ne resta una: {drill}.',
    '2': 'Ne restano due. La prossima: {drill}?',
    '3': 'Oggi tre prove brevi. La prima: {drill}?',
  }),
  doneForToday: 'Per oggi hai finito. Le postazioni restano aperte.',

  // ── The bench's headline before anything is measured ──
  noReadings: 'Ancora nessun risultato.',
  firstThree: 'I primi arrivano con le tre prove di\u00a0oggi.',

  // ── Under the glass ──
  glassEmpty:
    'Una calibrazione sigillata lascia un segno sulla colonnina: il tuo Mercury\u00a0Index.',
  glassSealed: 'Sigillato: {date}',
  glassNotSealed: 'Non ancora sigillato',
  glassEstimate: 'stima delle tue sessioni: {estimate}, senza\u00a0segno',

  // ── The bench's one filled button ──
  startWith: 'Inizia con “{drill}”',
  start: 'Inizia “{drill}”',
  shortRun: 'sessione breve',

  // ── Beside "Today", and on the day's close ──
  benchDays: ordinal({
    many: '{n}º\u00a0giorno di\u00a0prove',
    other: '{n}º\u00a0giorno di\u00a0prove',
  }),

  // ── The Ear Report, where it is offered ──
  earReport: 'Resoconto d’ascolto',
  reportLine:
    'Quali suoni il tuo orecchio scambia tra loro, e come è cambiata ogni sua\u00a0capacità.',

  // ── The kind of run, under the drill's name ──
  mode: select({
    practice: 'Allenamento',
    rated: 'Vale per la valutazione',
    short: 'Sessione breve di oggi',
    sealed: 'Calibrazione sigillata',
  }),

  // ── The row under the answers ──
  playsOnce: select({
    rated: 'Valutazione: un solo ascolto.',
    sealed: 'Calibrazione: un solo ascolto.',
  }),
  replaysAfter: 'Prima rispondi, poi riascolti.',

  // ── Compare, after a miss ──
  compare: 'Confronta: {answer}, poi la tua risposta, {pick}',
  // `le due risposte`, the right one and the singer's: in Leap and in Contour
  // `i due suoni` would be the two of one question.
  compareHint: 'Con “Confronta” senti le due risposte, una dopo l’altra.',

  // ── Closing a run before its end ──
  endRunAsk: 'Terminare la\u00a0sessione?',
  endRun: 'Termina la\u00a0sessione',
  keepGoing: 'Continua',
  turnsIn: select({
    '1': 'Finora un cambio di direzione.',
    '2': 'Finora due cambi di direzione.',
    '3': 'Finora tre cambi di direzione.',
    '4': 'Finora quattro cambi di direzione.',
    '5': 'Finora cinque cambi di direzione.',
    '6': 'Finora sei cambi di direzione.',
    '7': 'Finora sette cambi di direzione.',
    '8': 'Finora otto cambi di direzione.',
  }),
  turnsInMany: plural({
    one: 'Finora {n}\u00a0cambio di direzione.',
    many: 'Finora {n}\u00a0di cambi di direzione.',
    other: 'Finora {n}\u00a0cambi di direzione.',
  }),
  questionsIn: select({
    '1': 'Finora una domanda.',
    '2': 'Finora due domande.',
    '3': 'Finora tre domande.',
    '4': 'Finora quattro domande.',
    '5': 'Finora cinque domande.',
    '6': 'Finora sei domande.',
    '7': 'Finora sette domande.',
    '8': 'Finora otto domande.',
    '9': 'Finora nove domande.',
    '10': 'Finora dieci domande.',
    '11': 'Finora undici domande.',
    '12': 'Finora dodici domande.',
  }),
  questionsInMany: plural({
    one: 'Finora {n}\u00a0domanda.',
    many: 'Finora {n}\u00a0di domande.',
    other: 'Finora {n}\u00a0domande.',
  }),
  roundsIn: select({
    '1': 'Finora una domanda.',
    '2': 'Finora due domande.',
    '3': 'Finora tre domande.',
    '4': 'Finora quattro domande.',
    '5': 'Finora cinque domande.',
    '6': 'Finora sei domande.',
    '7': 'Finora sette domande.',
    '8': 'Finora otto domande.',
    '9': 'Finora nove domande.',
    '10': 'Finora dieci domande.',
    '11': 'Finora undici domande.',
    '12': 'Finora dodici domande.',
  }),
  roundsInMany: plural({
    one: 'Finora {n}\u00a0domanda.',
    many: 'Finora {n}\u00a0di domande.',
    other: 'Finora {n}\u00a0domande.',
  }),
  callsIn: select({
    '1': 'Finora un ritmo.',
    '2': 'Finora due ritmi.',
    '3': 'Finora tre ritmi.',
    '4': 'Finora quattro ritmi.',
    '5': 'Finora cinque ritmi.',
    '6': 'Finora sei ritmi.',
    '7': 'Finora sette ritmi.',
    '8': 'Finora otto ritmi.',
    '9': 'Finora nove ritmi.',
    '10': 'Finora dieci ritmi.',
    '11': 'Finora undici ritmi.',
    '12': 'Finora dodici ritmi.',
  }),
  callsInMany: plural({
    one: 'Finora {n}\u00a0ritmo.',
    many: 'Finora {n}\u00a0di ritmi.',
    other: 'Finora {n}\u00a0ritmi.',
  }),
  chartsIn: select({
    '1': 'Finora una battuta.',
    '2': 'Finora due battute.',
    '3': 'Finora tre battute.',
    '4': 'Finora quattro battute.',
    '5': 'Finora cinque battute.',
    '6': 'Finora sei battute.',
    '7': 'Finora sette battute.',
    '8': 'Finora otto battute.',
    '9': 'Finora nove battute.',
    '10': 'Finora dieci battute.',
    '11': 'Finora undici battute.',
    '12': 'Finora dodici battute.',
  }),
  chartsInMany: plural({
    one: 'Finora {n}\u00a0battuta.',
    many: 'Finora {n}\u00a0di battute.',
    other: 'Finora {n}\u00a0battute.',
  }),
  nothingKept:
    'Niente di questa sessione viene conservato, e la scheda “Oggi” resta com’era.',

  // ── The sound taken away in the middle of a run ──
  soundStopped: 'Il suono si è\u00a0interrotto',
  stopCause: select({
    headphones: 'Cuffie scollegate',
    route: 'Il suono è passato a un’altra uscita',
    away: 'Mercury Pitch era in background',
    interrupted: 'Un altro suono ha preso il suo posto',
  }),
  runPaused: 'la sessione è\u00a0in\u00a0pausa',
  waiting: select({
    pair: 'Ti aspetto. Questa coppia ricomincia dall’inizio.',
    one: 'Ti aspetto. Questa domanda ricomincia dall’inizio.',
    kept: 'Ti aspetto. Non si è perso niente.',
  }),
  answersKept: 'Le risposte date finora sono conservate.',
  onSpeaker:
    'Con “Riprendi” il suono esce dall’altoparlante; in cuffia il risultato è più\u00a0fedele.',

  // ── A calibration, before it starts ──
  calibrationSub:
    'Sigillata. L’unico risultato che lascia un segno sulla\u00a0colonnina.',
  quietSpot: select({
    pair: 'Trova un posto silenzioso. Un solo ascolto per coppia.',
    question: 'Trova un posto silenzioso. Un solo ascolto per domanda.',
  }),
  staircasesHead: 'Tre scalinate, mescolate tra\u00a0loro',
  staircasesLine: 'Circa 50\u00a0domande, circa tre\u00a0minuti',
  onceHead: 'Niente aiuti né riascolti prima della\u00a0risposta',
  onceLine: select({
    pair: 'Dopo la risposta puoi riascoltare la\u00a0coppia.',
    question: 'Dopo la risposta puoi riascoltare la\u00a0domanda.',
  }),
  headphonesHead: 'Meglio in cuffia',
  headphonesLine: 'Un altoparlante piccolo confonde le distanze più\u00a0fini.',
  marksHead: 'Lascia un segno sulla\u00a0colonnina',
  marksLine: 'La calibrazione sigilla il punto in cui sei\u00a0adesso.',
  marksLineFrom:
    'La stima delle tue sessioni: {estimate}. La calibrazione sigilla il punto in cui sei\u00a0adesso.',
  stopHead: 'Fermati quando vuoi',
  stopLine:
    'Fino alla fine non viene conservato niente. La colonnina resta senza\u00a0segno.',
  stopLineAt:
    'Fino alla fine non viene conservato niente. La colonnina resta a\u00a0{index}.',
  // `Avvia la calibrazione` is wider than the button.
  notNow: 'Non ora',
  beginCalibration: 'Calibra',

  // ── On a plate: what the number means ──
  meaning: select({
    home: 'Con quanta sicurezza senti dove sta una nota nella sua\u00a0tonalità.',
    gravity:
      'Con quanta sicurezza senti dove sta una nota qualsiasi in una\u00a0tonalità.',
    'the-pull': 'Con quanta sicurezza senti dove vuole andare una\u00a0nota.',
    cadence:
      'Con quanta sicurezza nomini a orecchio una progressione di\u00a0accordi.',
    bassline:
      'Con quanta sicurezza segui le fondamentali sotto una\u00a0canzone.',
    leap: 'Con quanta sicurezza nomini la distanza tra due\u00a0note.',
    contour: 'Con quanta sicurezza senti in che direzione va una\u00a0melodia.',
    echo: 'Con quanta sicurezza ricordi una frase e la\u00a0ripeti.',
    stack: 'Con quanta sicurezza riconosci il tipo di un\u00a0accordo.',
    pulse: 'Con quanta precisione ripeti un\u00a0ritmo.',
    chart: 'Con quanta precisione batti un ritmo\u00a0scritto.',
    subdivide: 'Con quanta sicurezza riconosci il tempo di una\u00a0battuta.',
  }),
  indexMeaning: 'Il tuo orecchio, in un numero che non sa\u00a0lusingarti.',

  // ── A number against the one before ──
  // Drawn under Span's count of notes alone, where `alto` would be a pitch.
  higherIsBetter: 'più sono, meglio\u00a0è',
  firstReadingHere: 'Il tuo primo risultato\u00a0qui',
  compared: select({
    same: 'Come l’ultima volta ({reading})',
    finer: 'Più fine dell’ultima volta ({reading})',
    coarser: 'Meno fine dell’ultima volta ({reading})',
    more: 'Più dell’ultima volta ({reading})',
    fewer: 'Meno dell’ultima volta ({reading})',
  }),
  moved: select({
    up: '{by}\u00a0in più rispetto a\u00a0{before}',
    down: '{by}\u00a0in meno rispetto a\u00a0{before}',
    same: 'Come prima: {before}',
  }),
  sealedMoved: select({
    up: '{by}\u00a0in più rispetto a\u00a0{before} (sigillo: {date})',
    down: '{by}\u00a0in meno rispetto a\u00a0{before} (sigillo: {date})',
    same: 'Come prima: {before} (sigillo: {date})',
  }),
  firstMark: 'Il primo segno sulla\u00a0colonnina',
  sealedSmallPrint:
    'L’allenamento muove la linea tenue. Questo segno resta fino alla tua prossima\u00a0calibrazione.',

  // ── A run, counted: `12 domande · 9 giuste · senza riascolto` ──
  // An adjective stands after the number, so the form for a million has no
  // `di`.
  named: plural({
    one: '{n}\u00a0giusta',
    many: '{n}\u00a0giuste',
    other: '{n}\u00a0giuste',
  }),
  tapped: plural({
    one: '{n}\u00a0giusta',
    many: '{n}\u00a0giuste',
    other: '{n}\u00a0giuste',
  }),
  sang: plural({
    one: '{n}\u00a0giusta',
    many: '{n}\u00a0giuste',
    other: '{n}\u00a0giuste',
  }),
  tappedBackClean: plural({
    one: '{n}\u00a0senza errori',
    many: '{n}\u00a0senza errori',
    other: '{n}\u00a0senza errori',
  }),
  tappedClean: plural({
    one: '{n}\u00a0senza errori',
    many: '{n}\u00a0senza errori',
    other: '{n}\u00a0senza errori',
  }),
  questions: plural({
    one: '{n}\u00a0domanda',
    many: '{n}\u00a0di domande',
    other: '{n}\u00a0domande',
  }),
  turns: plural({
    one: '{n}\u00a0inversione',
    many: '{n}\u00a0di inversioni',
    other: '{n}\u00a0inversioni',
  }),
  noReplays: 'senza riascolto',
  replays: plural({
    one: '{n}\u00a0riascolto',
    many: '{n}\u00a0di riascolti',
    other: '{n}\u00a0riascolti',
  }),
  trackNoReading: 'nessun risultato',

  // ── Where it slipped ──
  missedOnce: '1\u00a0errore, a\u00a0{level}',
  missesAbove: plural({
    one: '{n}\u00a0errore, nessuno sopra\u00a0{level}',
    many: '{n}\u00a0di errori, nessuno sopra\u00a0{level}',
    other: '{n}\u00a0errori, nessuno sopra\u00a0{level}',
  }),
  missesBelow: plural({
    one: '{n}\u00a0errore, nessuno sotto\u00a0{level}',
    many: '{n}\u00a0di errori, nessuno sotto\u00a0{level}',
    other: '{n}\u00a0errori, nessuno sotto\u00a0{level}',
  }),
  times: select({
    '1': 'una volta',
    '2': 'due volte',
    '3': 'tre volte',
    '4': 'quattro volte',
    '5': 'cinque volte',
    '6': 'sei volte',
    '7': 'sette volte',
    '8': 'otto volte',
    '9': 'nove volte',
    '10': 'dieci volte',
    '11': 'undici volte',
    '12': 'dodici volte',
  }),
  timesMany: plural({
    one: '{n}\u00a0volta',
    many: '{n}\u00a0di volte',
    other: '{n}\u00a0volte',
  }),
  slipped: select({
    '1': '{expected}: hai sentito {answered}, una volta.',
    '2': '{expected}: hai sentito {answered}, due volte.',
    '3': '{expected}: hai sentito {answered}, tre volte.',
    '4': '{expected}: hai sentito {answered}, quattro volte.',
    '5': '{expected}: hai sentito {answered}, cinque volte.',
    '6': '{expected}: hai sentito {answered}, sei volte.',
    '7': '{expected}: hai sentito {answered}, sette volte.',
    '8': '{expected}: hai sentito {answered}, otto volte.',
    '9': '{expected}: hai sentito {answered}, nove volte.',
    '10': '{expected}: hai sentito {answered}, dieci volte.',
    '11': '{expected}: hai sentito {answered}, undici volte.',
    '12': '{expected}: hai sentito {answered}, dodici volte.',
  }),
  slippedMany: plural({
    one: '{expected}: hai sentito {answered}, {n}\u00a0volta.',
    many: '{expected}: hai sentito {answered}, {n}\u00a0di volte.',
    other: '{expected}: hai sentito {answered}, {n}\u00a0volte.',
  }),

  // ── Merc, beside a plate ──
  nothingToRead: 'Ancora nessun risultato. Ricomincia quando vuoi.',
  read: select({
    first: '{reading}. Un\u00a0primo\u00a0risultato.',
    steady: '{reading}. Stabile.',
    finer: '{reading}. Più fine dell’ultima volta.',
    more: '{reading}. Più dell’ultima volta.',
    worse: '{reading}. Una sessione sola dice poco: conta l’andamento.',
  }),
  nothingKeptYet: 'Non è stato conservato niente. Ricomincia quando vuoi.',
  rated: select({
    up: '{rating}, {by}\u00a0in più.',
    down: '{rating}, {by}\u00a0in meno. Un\u00a0po’ sale, un\u00a0po’ scende.',
    same: '{rating}, stabile.',
  }),
  glassMarked: 'Il segno è sulla colonnina: {index}.',

  // ── A practice on one slip ──
  practise: 'Allena “{expected}” e “{answered}”',
  onlyThese:
    'Questa volta solo “{first}” e “{second}”. Nomina quello che senti.',
  tally: plural({
    one: 'Risposte giuste: {right}\u00a0su\u00a0{n}.',
    many: 'Risposte giuste: {right}\u00a0su\u00a0{n}.',
    other: 'Risposte giuste: {right}\u00a0su\u00a0{n}.',
  }),
  tallyClean: plural({
    one: '{right}\u00a0su\u00a0{n}. Senza errori.',
    many: '{right}\u00a0su\u00a0{n}. Senza errori.',
    other: '{right}\u00a0su\u00a0{n}. Senza errori.',
  }),
  untouched:
    'Non vale per la valutazione in “{drill}”, che resta\u00a0{rating}',
  untouchedSet:
    'Non vale per la valutazione in “{drill}” su questa selezione, che resta\u00a0{rating}',
  untouchedVoice:
    'Non vale per la valutazione al microfono, che resta\u00a0{rating}',
  untouchedVoiceSet:
    'Non vale per la valutazione al microfono su questa selezione, che resta\u00a0{rating}',
} satisfies Translation<MercLinesMessages>)
