// ============================================================
// Mercury Sing in the Karaoke room, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// line under a song's title agrees with `pjesma`: `Preduga`, `Spremna`. What
// the sheet says of the singer names what the singing did, never who did it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeFindMessages } from './karaoke-find.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-find.hr', {
  // ── What the sheet is doing, under its title ──
  starting: 'Mikrofon se\u00a0uključuje.',
  listening: 'Otpjevaj dio bilo koje pjesme s\u00a0popisa, svejedno\u00a0koji.',
  quiet: 'Pjevanje je stalo, pa se mikrofon\u00a0isključio.',
  listenAgain: 'Otpjevaj opet',
  micDenied: 'Merc treba mikrofon da te\u00a0čuje.',
  noSongs: 'Još nema pjesama koje se mogu pronaći\u00a0pjevanjem.',
  joining: 'Pjesma ti se\u00a0pridružuje.',

  // ── The songs it listens for ──
  listeningFor: 'Merc traži među ovim pjesmama',
  fromTheTop: 'Dodirni pjesmu i ona kreće\u00a0ispočetka.',

  // ── A song in that list it cannot find yet: a line under its title ──
  readying: 'Priprema za Mercury\u00a0Sing:\u00a0{percent}',
  willReady: 'Priprema za Mercury\u00a0Sing',
  readyAfterSinging: 'Priprema se kad prestaneš\u00a0pjevati',
  readyAfterMic: 'Priprema se kad mikrofon bude\u00a0slobodan',
  readyAfterSong: 'Priprema se kad pauziraš pjesmu koja\u00a0svira',
  looking: 'Traženje njezinih\u00a0nota',
  readyNext: 'Spremna: pronaći ćeš je kad opet\u00a0zapjevaš',
  tooLong: 'Preduga da bi se pronašla\u00a0pjevanjem',
  noSinging: 'Nema vokala po kojem bi se\u00a0pronašla',
  unreadable: 'Datoteka se nije\u00a0otvorila',
  turnNotesOn: 'Jednom uključi njezine note da je možeš pronaći\u00a0pjevanjem',

  // ── The songs that come closest ──
  closest: 'Najsličnije',
  fromWhereYouAre:
    'Dodirni svoju pjesmu i ona kreće od dijela koji\u00a0pjevaš.',
  play: 'Pokreni',
  thisOne: 'Je li to ta?',

  // ── A notice ──
  songGone: 'Te pjesme više nema u\u00a0sobi.',
} satisfies Translation<KaraokeFindMessages>)
