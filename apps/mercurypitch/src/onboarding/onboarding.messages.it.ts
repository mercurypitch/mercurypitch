// ============================================================
// The native onboarding, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Merc's lines keep the English order and about its length.
//
//   “aaa”, “uuu”   the vowels Merc sings for 'ahh' and 'ooo', as an Italian
//                  reader says them
//   {note}         a note's name stands bare, whichever article the English
//                  takes: `Hai cantato C4.`
//   la, le         the note, or the notes: `Tienila.` On the glides `la` is
//                  the voice: `Falla scivolare.`
//
// The lines beside the melody (BUDGETS) were counted in rows, not only in
// characters: each takes three at most on a phone 360 px wide. A no-break
// space before the last word keeps it from a row of its own.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { OnboardingMessages } from './onboarding.messages'

export const MESSAGES = registerCatalog('i18n:onboarding.it', {
  title: 'La tua prima nota',
  skip: 'Salta',
  stepOf: 'Passaggio {step} di {steps}',

  // ── The first note ──
  hello: 'Ciao, sono Merc.',
  startHere: 'Inizia da\u00a0qui: la\u00a0stanza Canto.',
  ask: 'Cantami una nota, quella che vuoi.',
  example: 'Esempio',
  hearExample: 'Ascolta l’esempio',
  sing: 'Canta una nota',
  listens:
    'Merc ti ascolta mentre canti e disegna la tua intonazione sullo schermo.',
  opening: 'Accensione del microfono',
  listening: 'Microfono acceso. Tocca per interrompere',
  micListening: 'Microfono acceso',
  stopsItself: 'Si spegne da solo. Non serve toccarlo.',
  hold: 'Tienila così.',
  holdLonger: 'Tienila un po’ più a lungo.',
  comeCloser: 'Non sento bene la tua nota. Avvicinati un po’.',
  anyNote: 'Va bene qualsiasi nota. Fai “aaa” e tienila.',
  missed: 'Non ho sentito nessuna nota. Tocca il microfono e riprova.',
  gotIt: 'Fatto',
  findRange: 'Trova la mia estensione',
  // Without its `mia` it stands beside `Condividi` on the reveal.
  findRangeAgain: 'Rimisura l’estensione',
  skipped: 'Nessun problema. Allora cantiamo una frase.',
  skippedToKeep: 'Quando vuoi, è qui.',
  withoutMic: 'Continua senza microfono',
  micOff: 'Non ti sento. Il microfono è disattivato nelle impostazioni.',
  micStillOff: 'È ancora disattivato. Attiva “Microfono” nelle impostazioni.',
  micFailed: 'Il microfono non si è acceso. Forse lo sta usando un’altra app.',
  micStillFailed: 'È ancora spento. Chiudi l’altra app, poi riprova.',
  voicePromise: select({
    phone: 'La tua voce resta su questo telefono.',
    iPad: 'La tua voce resta su questo iPad.',
    tablet: 'La tua voce resta su questo tablet.',
  }),
  heard: select({ a: 'Hai cantato {note}.', an: 'Hai cantato {note}.' }),
  noteMeaning:
    '{note} è il nome della nota che hai cantato. Più la nota è acuta, più alto è il numero.',

  // ── The range ──
  rangeTitle: 'La tua estensione',
  rangeOffer: 'Trova la tua estensione e scopri la tua impronta vocale',
  // `senza forzare`: how an Italian singing teacher says to go only as far as
  // the voice goes with ease.
  slideDown:
    'Comincia vicino alla tua voce parlata. Falla scivolare in giù senza forzare.',
  slideUp: 'Ora fai scivolare la voce in su, senza forzare.',
  slideUpDeep:
    'Ora fai scivolare la voce in su. Fermati prima che si assottigli o si spezzi.',
  slideDownNudge: 'Una nota comoda su “uuu”, poi falla scivolare in giù.',
  slideUpNudge: 'La stessa nota su “uuu”, poi falla scivolare in su.',
  listenFirst: 'Prima ascolta, poi prova tu.',
  // `Tocca a Merc` would stand under a microphone that asks for a tap.
  mercsTurnSing: 'Ora canta Merc. Tocca per cantare subito',
  unheard:
    'Non sono riuscito a seguirti. Tocca il microfono e fai scivolare un “uuu”.',
  narrow:
    'La voce è rimasta quasi sulla stessa nota. Tocca il microfono e falla scivolare di più.',
  seeVoice: 'Mostra la mia voce',
  rangeLine: 'Da {low} a {high}. Ecco la tua estensione di oggi.',
  rangeMeaning: 'Dalla tua nota più grave alla più acuta: {span}.',

  spanUnder: 'meno di un’ottava',
  spanWhole: select({
    '1': 'circa un’ottava',
    '2': 'circa due ottave',
    '3': 'circa tre ottave',
    '4': 'circa quattro ottave',
    '5': 'circa cinque ottave',
    '6': 'circa sei ottave',
    '7': 'circa sette ottave',
    '8': 'circa otto ottave',
    '9': 'circa nove ottave',
    '10': 'circa dieci ottave',
  }),
  spanWholeMany: plural({
    one: 'circa {n}\u00a0ottava',
    many: 'circa {n}\u00a0di ottave',
    other: 'circa {n}\u00a0ottave',
  }),
  spanAndHalf: select({
    '1': 'circa un’ottava e mezza',
    '2': 'circa due ottave e mezza',
    '3': 'circa tre ottave e mezza',
    '4': 'circa quattro ottave e mezza',
    '5': 'circa cinque ottave e mezza',
    '6': 'circa sei ottave e mezza',
    '7': 'circa sette ottave e mezza',
    '8': 'circa otto ottave e mezza',
    '9': 'circa nove ottave e mezza',
    '10': 'circa dieci ottave e mezza',
  }),
  spanAndHalfMany: plural({
    one: 'circa {n}\u00a0ottava e mezza',
    many: 'circa {n}\u00a0di ottave e mezza',
    other: 'circa {n}\u00a0ottave e mezza',
  }),

  // ── The reveal ──
  revealTitle: 'La tua voce',
  // Said of the voice, never of the singer.
  voiceType: select({
    Bass: 'Voce di basso',
    'Bass-baritone': 'Voce di basso-baritono',
    Baritone: 'Voce di baritono',
    Tenor: 'Voce di tenore',
    Alto: 'Voce di contralto',
    'Mezzo-soprano': 'Voce di mezzosoprano',
    Soprano: 'Voce di soprano',
  }),
  rangeSubline: 'Da {low} a {high} · {span}',
  twinLabel: 'La tua voce gemella',
  twinMeaning: 'Una voce celebre con un’estensione come la tua.',
  // In the future: `Cambia` alone would be an order.
  voiceprint: 'È la tua impronta vocale. Cambierà con la pratica.',
  keepVoiceprint: 'Conserva la mia impronta vocale',
  singWithMerc: 'Canta una frase con Merc',
  continue: 'Continua',
  share: 'Condividi',
  shareTitle: 'La mia impronta vocale',
  shareTwin: 'La mia voce gemella: {twin}.',
  shareRange: 'La mia estensione va da {low} a {high}.',
  linkCopied: 'Link copiato.',
  shareFailed: 'Il menu di condivisione non si è aperto.',

  // ── The sung line ──
  lineTitle: 'Canta una frase',
  // Of the whole phrase and of the three notes, so without a pronoun.
  lineAsk: 'Prima ascolta, poi ripeti\u00a0cantando.',
  lineAskAgain: 'Ancora una volta. Ascolta, poi ripeti\u00a0cantando.',
  lineGo: 'Canti da poco? Riascolta più volte, o comincia con tre note.',
  threeGo: 'Tre note, una più giù dell’altra. Riascoltale quanto vuoi.',
  lineHow: 'Prima la canta Merc, poi tocca a te.',
  singLine: 'Canta la frase',
  singBack: 'Ripeti cantando',
  hearAgain: 'Riascolta',
  threeNotes: 'Tre note',
  wholeLine: 'Tutta la frase',
  mercsTurn: 'Ora canta Merc',
  humAlong: 'Se vuoi, canticchia con Merc. Questa parte non conta.',
  turnNext: 'Subito dopo tocca a te.',
  getReady: 'Preparati',
  getReadyStop: 'Preparati. Tocca per interrompere',
  lineUnheard: 'Non ti ho sentito. Tocca il microfono e ripeti cantando.',
  again: 'Ancora una volta',
  tryThree: 'Prova con tre note',
  // The noun first, so nothing agrees with `{hit}`.
  lineScore: plural({
    one: 'Note intonate:\u00a0{hit}\u00a0su\u00a0{n}',
    many: 'Note intonate:\u00a0{hit}\u00a0su\u00a0{n}',
    other: 'Note intonate:\u00a0{hit}\u00a0su\u00a0{n}',
  }),

  // All of them are the notes, which the line under the bubble has just
  // counted.
  allClean: select({
    '0': 'Nessuna nota.',
    '1': 'Una nota, intonata.',
    '2': 'Tutte e due intonate.',
    '3': 'Tutte e tre intonate.',
    '4': 'Tutte e quattro intonate.',
    '5': 'Tutte e cinque intonate.',
    '6': 'Tutte e sei intonate.',
    '7': 'Tutte e sette intonate.',
    '8': 'Tutte e otto intonate.',
    '9': 'Tutte e nove intonate.',
    '10': 'Tutte e dieci intonate.',
  }),
  allCleanMany: plural({
    one: '{n}\u00a0nota, intonata.',
    many: '{n}\u00a0di note, tutte intonate.',
    other: '{n}\u00a0note, tutte intonate.',
  }),
  // `calante`, `crescente`: a singing teacher's words. The order behind them
  // says what they mean to whoever has never heard them.
  nearlyHairFlat: 'Quasi tutte. Le altre, appena calanti.',
  nearlyFlat: 'Quasi tutte. Le altre, calanti: cantale più in\u00a0alto.',
  nearlyHairSharp: 'Quasi tutte. Le altre, appena crescenti.',
  nearlySharp: 'Quasi tutte. Le altre, crescenti: cantale più in\u00a0basso.',
  nearlyUnsung: 'Quasi tutte. Le altre sono passate senza\u00a0di\u00a0te.',
  nearlyMixed: 'Quasi tutte. Per le altre, ascolta ancora una\u00a0volta.',
  startHighFlat:
    'Buon inizio. Sulle note acute, punta un po’ più in\u00a0alto.',
  startFlatLittle: plural({
    one: 'Buon inizio. Una nota calante: cantala un po’ più in\u00a0alto.',
    many: 'Buon inizio. Alcune note calanti: cantale un po’ più in\u00a0alto.',
    other: 'Buon inizio. Alcune note calanti: cantale un po’ più in\u00a0alto.',
  }),
  startFlat: plural({
    one: 'Buon inizio. Una nota calante: cantala più in\u00a0alto.',
    many: 'Buon inizio. Alcune note calanti: cantale più in\u00a0alto.',
    other: 'Buon inizio. Alcune note calanti: cantale più in\u00a0alto.',
  }),
  // `più giù`, where the other lines say `più in basso`: with that the plural
  // needs a fourth row.
  startSharpLittle: plural({
    one: 'Buon inizio. Una nota crescente: cantala un po’ più\u00a0giù.',
    many: 'Buon inizio. Alcune note crescenti: cantale un po’ più\u00a0giù.',
    other: 'Buon inizio. Alcune note crescenti: cantale un po’ più\u00a0giù.',
  }),
  startSharp: plural({
    one: 'Buon inizio. Una nota crescente: cantala più in\u00a0basso.',
    many: 'Buon inizio. Alcune note crescenti: cantale più in\u00a0basso.',
    other: 'Buon inizio. Alcune note crescenti: cantale più in\u00a0basso.',
  }),
  startUnsung: plural({
    one: 'Buon inizio. Manca una nota: cantale\u00a0tutte.',
    many: 'Buon inizio. Mancano alcune note: cantale\u00a0tutte.',
    other: 'Buon inizio. Mancano alcune note: cantale\u00a0tutte.',
  }),
  startMixed: 'Buon inizio. Riascolta, poi canta come me, nota per nota.',
  warmingUp: 'La voce si sta ancora scaldando. Riprova.',
  warmingUpLine: 'La voce si sta ancora scaldando. Prova prima con tre note.',

  // ── What to do next ──
  nextTitle: 'Cantare non è solo intonazione',
  nextSays:
    'Contano anche il fiato, il timbro, il ritmo e l’emozione. Esercizi e canzoni li allenano tutti.',
  doorWarmUp: 'Scalda la voce',
  // `in`, not `tra`: how long it takes, not when it starts.
  doorWarmUpLine: plural({
    one: 'Fiato, timbro e una nota stabile, in circa {n}\u00a0min.',
    many: 'Fiato, timbro e una nota stabile, in circa {n}\u00a0min.',
    other: 'Fiato, timbro e una nota stabile, in circa {n}\u00a0min.',
  }),
  doorEar: 'Allena l’orecchio',
  doorEarLine: 'Per sentire meglio le note e il ritmo, e cantarli meglio.',
  doorSong: 'Canta al karaoke',
  doorSongLine: 'Segui il testo e vedi la tua intonazione mentre canti.',
  allRooms: 'Mostra tutte le stanze',
} satisfies Translation<OnboardingMessages>)
