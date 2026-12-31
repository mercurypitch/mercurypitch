// ============================================================
// Sharing a moment, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// The words under a figure begin with a small letter, as in English: they
// carry on from the number over them ("82%", "punteggio della sfida").

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressShareMessages } from './progress-share.messages'

export const MESSAGES = registerCatalog('i18n:progress-share.it', {
  // ── The sheet, from the top ──
  studio: 'Condivisione dei progressi',
  title: 'Fai durare questo\u00a0momento.',
  close: 'Chiudi la condivisione dei progressi',
  intro:
    'I dati veri delle tue sessioni diventano una scheda Mercury\u00a0Pitch. Controlla ogni dettaglio della scheda prima che qualcosa lasci questo\u00a0dispositivo.',
  preview: 'Anteprima della scheda',
  previewDrawing: 'La tua scheda si\u00a0svela…',
  previewFailed:
    'L’anteprima della scheda non si è caricata. Le sessioni conservate non sono\u00a0cambiate.',
  previewAgain: 'Ricarica l’anteprima',
  previewSize: 'Anteprima esatta del PNG · {width}\u00a0×\u00a0{height}',

  // ── The shape ──
  frames: 'Scegli un formato',
  frame: select({
    feed: 'Post',
    story: 'Storia',
    square: 'Quadrato',
  }),
  frameUse: select({
    feed: 'Il nostro consiglio',
    story: 'A tutto schermo',
    square: 'Va bene ovunque',
  }),

  // ── What the card says ──
  evidence: 'Dati non modificabili',
  includes: 'Che cosa mostra la\u00a0scheda',
  review: 'Da\u00a0controllare',
  period: 'Periodo',
  trace: 'Linea della voce',

  // ── The singer's name ──
  handle: 'Aggiungi il mio nome utente',
  handleOff:
    'Compare sulla scheda solo se lo attivi. Il tuo nome resta\u00a0privato.',
  handleField: 'Nome utente sulla scheda',
  handleExample: '@iltuonome',

  // ── The foot of the sheet ──
  delivery:
    'Si apre il menu di condivisione, se c’è. Altrimenti la scheda viene salvata come\u00a0PNG.',
  generating: 'Creazione della scheda a piena\u00a0risoluzione…',
  notNow: 'Non ora',
  send: select({
    ready: 'Crea e condividi',
    generating: 'Creazione della scheda…',
    shared: 'Condividi di nuovo',
    downloaded: 'Scarica di nuovo',
    dismissed: 'Riprova',
    failed: 'Riprova',
  }),

  // ── The card's figures ──
  score: 'punteggio',
  challengeScore: 'punteggio\u00a0ottenuto',
  returnScore: 'punteggio al\u00a0ritorno',
  pitchAccuracy: 'precisione dell’intonazione',
  notesHit: 'note intonate',
  practiceSource: 'tipo di\u00a0sessione',
  milestone: 'traguardo raggiunto',
  badgeTier: 'livello del\u00a0badge',
  tier: select({
    bronze: 'Bronzo',
    silver: 'Argento',
    gold: 'Oro',
    platinum: 'Platino',
  }),
  best: 'nuovo record',
  previousBest: 'record precedente',
  pointsOver: plural({
    one: 'punto sul record\u00a0precedente',
    many: 'di punti sul record\u00a0precedente',
    other: 'punti sul record\u00a0precedente',
  }),
  rangeChange: 'variazione dell’estensione',
  accuracyChange: 'variazione della\u00a0precisione',
  steadinessChange: 'variazione della\u00a0stabilità',
  // Signs of a unit, so the three forms are one.
  semitones: plural({
    one: '{n}\u00a0st',
    many: '{n}\u00a0st',
    other: '{n}\u00a0st',
  }),
  points: plural({
    one: '{n}\u00a0pt',
    many: '{n}\u00a0pt',
    other: '{n}\u00a0pt',
  }),
  voiceprints: plural({
    one: 'impronta vocale\u00a0misurata',
    many: 'di impronte vocali\u00a0misurate',
    other: 'impronte vocali\u00a0misurate',
  }),
  range: 'estensione misurata',
  accuracy: 'precisione',
  steadiness: 'stabilità',
  streakDays: plural({
    one: 'giorno nella serie in\u00a0corso',
    many: 'di giorni nella serie in\u00a0corso',
    other: 'giorni nella serie in\u00a0corso',
  }),
  weekAttempts: plural({
    one: 'sessione negli ultimi 7\u00a0giorni',
    many: 'di sessioni negli ultimi 7\u00a0giorni',
    other: 'sessioni negli ultimi 7\u00a0giorni',
  }),
  longestStreak: plural({
    one: 'giorno nella serie più\u00a0lunga',
    many: 'di giorni nella serie più\u00a0lunga',
    other: 'giorni nella serie più\u00a0lunga',
  }),
  longestLoaded: plural({
    one: 'giorno, serie recente più\u00a0lunga',
    many: 'di giorni, serie recente più\u00a0lunga',
    other: 'giorni, serie recente più\u00a0lunga',
  }),
  daysAway: plural({
    one: 'giorno tra due\u00a0sessioni',
    many: 'di giorni tra due\u00a0sessioni',
    other: 'giorni tra due\u00a0sessioni',
  }),
  league: 'lega',
  leagueRank: 'posto questa\u00a0settimana',
  leaguePoints: plural({
    one: 'punto nella\u00a0lega',
    many: 'di punti nella\u00a0lega',
    other: 'punti nella\u00a0lega',
  }),

  // ── The caption and the date ──
  contour: select({
    weekly: 'Linea migliore conservata per questa melodia Legend',
    challenge: 'Linea migliore conservata per questa sfida',
  }),
  dates: '{first}\u00a0- {latest}',
} satisfies Translation<ProgressShareMessages>)
