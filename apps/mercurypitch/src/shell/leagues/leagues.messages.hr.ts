// ============================================================
// The Leagues screen, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
//
// It is the place that goes up or down, never the singer or a person: "Ovo
// mjesto vodi u višu ligu". A league's name keeps its form behind `ligu`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LeaguesMessages } from './leagues.messages'

export const MESSAGES = registerCatalog('i18n:leagues.hr', {
  // ── With no account ──
  invite: 'Svaki tjedan kreni prema višoj\u00a0ligi',
  inviteBody:
    'Za\u00a0lige treba račun. Vježbanje donosi bodove kroz cijeli tjedan, a\u00a0svakog ponedjeljka najbolja mjesta u\u00a0svakoj ligi vode u\u00a0višu.',
  signIn: 'Prijavi se',

  // ── No league to show, and why ──
  unavailable: 'Na ovom poslužitelju još nema\u00a0liga.',
  registeredOnly: 'Za\u00a0lige treba\u00a0račun.',
  loading: 'Učitavanje tvoje lige',
  failedLead: 'Tvoja liga se nije učitala.',
  failedRest: 'Provjeri vezu i\u00a0pokušaj\u00a0ponovo.',
  tryAgain: 'Pokušaj ponovo',

  // ── The singer's league ──
  yours: 'Tvoja liga',
  place: '{place} od\u00a0{size} ovaj tjedan, {points}',
  points: plural({
    one: '{n}\u00a0bod',
    few: '{n}\u00a0boda',
    other: '{n}\u00a0bodova',
  }),
  noPoints: 'Ovaj tjedan još bez\u00a0bodova',

  // ── This week ──
  thisWeek: 'Ovaj tjedan',
  // The name follows a colon here: `vodi u ligu Skyvox` would say the same
  // words for up and for down.
  movingUp: 'Ovo mjesto vodi u\u00a0višu\u00a0ligu',
  movingUpTo: 'Ovo mjesto vodi u\u00a0višu\u00a0ligu: {rung}',
  dropping: 'Ovo mjesto vodi u\u00a0nižu\u00a0ligu',
  droppingTo: 'Ovo mjesto vodi u\u00a0nižu\u00a0ligu: {rung}',
  holding: 'Ostaješ u\u00a0istoj\u00a0ligi',
  topMove: plural({
    one: '{n}\u00a0najbolje mjesto s\u00a0bodovima vodi u\u00a0višu\u00a0ligu.',
    few: '{n}\u00a0najbolja mjesta s\u00a0bodovima vode u\u00a0višu\u00a0ligu.',
    other:
      '{n}\u00a0najboljih mjesta s\u00a0bodovima vodi u\u00a0višu\u00a0ligu.',
  }),
  topMoveTo: plural({
    one: '{n}\u00a0najbolje mjesto s\u00a0bodovima vodi u\u00a0ligu\u00a0{rung}.',
    few: '{n}\u00a0najbolja mjesta s\u00a0bodovima vode u\u00a0ligu\u00a0{rung}.',
    other:
      '{n}\u00a0najboljih mjesta s\u00a0bodovima vodi u\u00a0ligu\u00a0{rung}.',
  }),
  highest:
    'Ovo je najviša liga do koje možeš doći. Cilj je ostati u\u00a0njoj.',
  bottomDrop: plural({
    one: '{n}\u00a0zadnje mjesto vodi u\u00a0nižu\u00a0ligu.',
    few: '{n}\u00a0zadnja mjesta vode u\u00a0nižu\u00a0ligu.',
    other: '{n}\u00a0zadnjih mjesta vodi u\u00a0nižu\u00a0ligu.',
  }),
  bottomDropTo: plural({
    one: '{n}\u00a0zadnje mjesto vodi u\u00a0ligu\u00a0{rung}.',
    few: '{n}\u00a0zadnja mjesta vode u\u00a0ligu\u00a0{rung}.',
    other: '{n}\u00a0zadnjih mjesta vodi u\u00a0ligu\u00a0{rung}.',
  }),
  nobodyDrops: 'Iz ove lige nitko ne prelazi u\u00a0nižu.',
  nextCut: 'Tablica se zaključuje za\u00a0{time}',

  // ── The standings ──
  standings: 'Tablica',
  you: 'Ti',
  aboveLine: 'Mjesta iznad ove crte vode u\u00a0višu\u00a0ligu',
  aboveLineTo: 'Mjesta iznad ove crte vode u\u00a0ligu\u00a0{rung}',
  belowLine: 'Mjesta ispod ove crte vode u\u00a0nižu\u00a0ligu',
  belowLineTo: 'Mjesta ispod ove crte vode u\u00a0ligu\u00a0{rung}',
  loadingStandings: 'Učitavanje tablice',
  standingsLater: 'Tablica se pojavljuje ovdje čim se\u00a0učita.',
  nobodyYet:
    'Ovaj tjedan još nitko nema bodova. Dovrši vježbu ili izazov i\u00a0tablica kreće od\u00a0tebe.',

  // ── The ladder, highest rung first ──
  ladder: 'Ljestvica liga',
  nobodyMovesUp: 'U\u00a0ovu ligu nitko ne\u00a0prelazi',
  reach: 'Dođi do lige {rung} i\u00a0otkrij njezin\u00a0trofej',
} satisfies Translation<LeaguesMessages>)
