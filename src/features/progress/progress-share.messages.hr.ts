// ============================================================
// Sharing a moment, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressShareMessages } from './progress-share.messages'

export const MESSAGES = registerCatalog('i18n:progress-share.hr', {
  // ── The sheet, from the top ──
  studio: 'Dijeljenje napretka',
  title: 'Neka ovaj trenutak\u00a0ostane.',
  close: 'Zatvori dijeljenje napretka',
  intro:
    'Tvoji stvarni podaci iz vježbanja postaju kartica aplikacije Mercury\u00a0Pitch. Pregledaj sve što je na njoj prije nego što išta napusti ovaj\u00a0uređaj.',
  preview: 'Pregled kartice',
  previewDrawing: 'Tvoja kartica se\u00a0otkriva…',
  previewFailed:
    'Pregled kartice se nije učitao. Spremljeni rezultati se nisu\u00a0promijenili.',
  previewAgain: 'Ponovo učitaj pregled',
  previewSize: 'Točan pregled datoteke PNG · {width}\u00a0×\u00a0{height}',

  // ── The shape ──
  frames: 'Odaberi oblik',
  frame: select({ feed: 'Objava', story: 'Priča', square: 'Kvadrat' }),
  frameUse: select({
    feed: 'Preporučeno',
    story: 'Cijeli zaslon',
    square: 'Pristaje svugdje',
  }),

  // ── What the card says ──
  evidence: 'Podaci se ne mogu mijenjati',
  includes: 'Što je na\u00a0kartici',
  review: 'Za\u00a0provjeru',
  // One day, or the days of two voiceprints.
  period: 'Datum',
  trace: 'Linija glasa',

  // ── The singer's name ──
  handle: 'Dodaj moje korisničko ime',
  handleOff:
    'Na kartici ga nema dok ovo ne uključiš. Tvoje ime ostaje\u00a0privatno.',
  handleField: 'Korisničko ime na kartici',
  handleExample: '@tvojeime',

  // ── The foot of the sheet ──
  delivery:
    'Otvara se izbornik za dijeljenje, ako ga uređaj ima. Inače se sprema\u00a0PNG.',
  generating: 'Kartica se izrađuje u\u00a0punoj\u00a0razlučivosti…',
  notNow: 'Ne sada',
  send: select({
    ready: 'Izradi i\u00a0podijeli',
    generating: 'Izrada kartice…',
    shared: 'Podijeli ponovo',
    downloaded: 'Preuzmi ponovo',
    dismissed: 'Pokušaj ponovo',
    failed: 'Pokušaj ponovo',
  }),

  // ── The card's figures ──
  score: 'rezultat',
  // It stands under a Legend's score too.
  challengeScore: 'ostvareni rezultat',
  returnScore: 'rezultat nakon pauze',
  pitchAccuracy: 'točnost intonacije',
  notesHit: 'čisti tonovi',
  practiceSource: 'vrsta kruga',
  milestone: 'dosegnut cilj',
  badgeTier: 'razina značke',
  tier: select({
    bronze: 'Bronca',
    silver: 'Srebro',
    gold: 'Zlato',
    platinum: 'Platina',
  }),
  best: 'novi rekord',
  previousBest: 'prethodni rekord',
  pointsOver: plural({
    one: 'bod više od prethodnog\u00a0rekorda',
    few: 'boda više od prethodnog\u00a0rekorda',
    other: 'bodova više od prethodnog\u00a0rekorda',
  }),
  // The figure over these three is bare, and they name its unit: no short
  // form of `poluton` would be understood.
  rangeChange: 'promjena raspona u\u00a0polutonovima',
  accuracyChange: 'promjena točnosti u\u00a0bodovima',
  steadinessChange: 'promjena stabilnosti u\u00a0bodovima',
  semitones: plural({ one: '{n}', few: '{n}', other: '{n}' }),
  points: plural({ one: '{n}', few: '{n}', other: '{n}' }),
  voiceprints: plural({
    one: 'otisak\u00a0glasa',
    few: 'otiska\u00a0glasa',
    other: 'otisaka\u00a0glasa',
  }),
  range: 'izmjereni raspon',
  accuracy: 'točnost',
  steadiness: 'stabilnost',
  streakDays: plural({
    one: 'dan u\u00a0sadašnjem\u00a0nizu',
    few: 'dana u\u00a0sadašnjem\u00a0nizu',
    other: 'dana u\u00a0sadašnjem\u00a0nizu',
  }),
  weekAttempts: plural({
    one: 'krug u\u00a0zadnjih 7\u00a0dana',
    few: 'kruga u\u00a0zadnjih 7\u00a0dana',
    other: 'krugova u\u00a0zadnjih 7\u00a0dana',
  }),
  longestStreak: plural({
    one: 'dan u\u00a0najdužem zabilježenom\u00a0nizu',
    few: 'dana u\u00a0najdužem zabilježenom\u00a0nizu',
    other: 'dana u\u00a0najdužem zabilježenom\u00a0nizu',
  }),
  longestLoaded: plural({
    one: 'dan u\u00a0najdužem nedavnom\u00a0nizu',
    few: 'dana u\u00a0najdužem nedavnom\u00a0nizu',
    other: 'dana u\u00a0najdužem nedavnom\u00a0nizu',
  }),
  daysAway: plural({
    one: 'dan između dva\u00a0kruga',
    few: 'dana između dva\u00a0kruga',
    other: 'dana između dva\u00a0kruga',
  }),
  league: 'liga',
  leagueRank: 'mjesto ovaj\u00a0tjedan',
  leaguePoints: plural({
    one: 'bod u\u00a0ligi',
    few: 'boda u\u00a0ligi',
    other: 'bodova u\u00a0ligi',
  }),

  // ── The caption and the date ──
  contour: select({
    weekly: 'Najbolja spremljena linija glasa za ovu melodiju Legend',
    challenge: 'Najbolja spremljena linija glasa za ovaj izazov',
  }),
  dates: '{first} do {latest}',
} satisfies Translation<ProgressShareMessages>)
