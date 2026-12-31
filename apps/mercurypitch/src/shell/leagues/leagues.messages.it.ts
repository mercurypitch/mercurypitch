// ============================================================
// The Leagues screen, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Who moves up and who drops is `chi`, so that no word gives the singers a
// gender: `Chi chiude nei primi 3 posti sale`. The rungs keep their English
// names, bare after `in`: `salire in Skyvox`, as a team goes up `in Serie A`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LeaguesMessages } from './leagues.messages'

export const MESSAGES = registerCatalog('i18n:leagues.it', {
  // ── With no account ──
  invite: 'Sali un gradino ogni\u00a0settimana',
  inviteBody:
    'Per le leghe serve un account. La pratica dà punti per tutta la settimana e, ogni lunedì, chi è ai primi posti di ogni lega sale di un\u00a0gradino.',
  signIn: 'Accedi',

  // ── No league to show, and why ──
  unavailable: 'Le leghe non sono ancora su questo\u00a0server.',
  registeredOnly: 'Per le leghe serve un\u00a0account.',
  loading: 'Caricamento della tua lega',
  failedLead: 'La tua lega non si è caricata.',
  failedRest: 'Controlla la connessione e\u00a0riprova.',
  tryAgain: 'Riprova',

  // ── The singer's league ──
  yours: 'La tua lega',
  place: '{place} su\u00a0{size} questa settimana, {points}',
  points: plural({
    one: '{n}\u00a0punto',
    many: '{n}\u00a0di punti',
    other: '{n}\u00a0punti',
  }),
  noPoints: 'Ancora nessun\u00a0punto questa\u00a0settimana',

  // ── This week ──
  thisWeek: 'Questa settimana',
  movingUp: 'Questo posto ti fa salire di un\u00a0gradino',
  movingUpTo: 'Questo posto ti fa salire in\u00a0{rung}',
  dropping: 'Questo posto ti fa scendere di un\u00a0gradino',
  droppingTo: 'Questo posto ti fa scendere in\u00a0{rung}',
  holding: 'Resti sul tuo gradino',
  topMove: plural({
    one: 'Chi chiude al {n}º\u00a0posto sale di un gradino, se ha almeno un\u00a0punto.',
    many: 'Chi chiude nei primi {n}\u00a0di posti sale di un gradino, se ha almeno un\u00a0punto.',
    other:
      'Chi chiude nei primi {n}\u00a0posti sale di un gradino, se ha almeno un\u00a0punto.',
  }),
  topMoveTo: plural({
    one: 'Chi chiude al {n}º\u00a0posto sale in\u00a0{rung}, se ha almeno un\u00a0punto.',
    many: 'Chi chiude nei primi {n}\u00a0di posti sale in\u00a0{rung}, se ha almeno un\u00a0punto.',
    other:
      'Chi chiude nei primi {n}\u00a0posti sale in\u00a0{rung}, se ha almeno un\u00a0punto.',
  }),
  highest: 'È il gradino più alto a cui puoi arrivare: tienilo\u00a0stretto.',
  bottomDrop: plural({
    one: 'Scende di un gradino {n}\u00a0persona: chi chiude all’ultimo\u00a0posto.',
    many: 'Chi chiude negli ultimi {n}\u00a0di posti scende di un\u00a0gradino.',
    other: 'Chi chiude negli ultimi {n}\u00a0posti scende di un\u00a0gradino.',
  }),
  bottomDropTo: plural({
    one: 'Scende in\u00a0{rung} {n}\u00a0persona: chi chiude all’ultimo\u00a0posto.',
    many: 'Chi chiude negli ultimi {n}\u00a0di posti scende in\u00a0{rung}.',
    other: 'Chi chiude negli ultimi {n}\u00a0posti scende in\u00a0{rung}.',
  }),
  nobodyDrops: 'Nessuno scende da questo\u00a0gradino.',
  nextCut: 'Prossima chiusura tra {time}',

  // ── The standings ──
  standings: 'Classifica',
  you: 'Tu',
  aboveLine: 'Sopra questa linea si sale di un\u00a0gradino',
  aboveLineTo: 'Sopra questa linea si sale in\u00a0{rung}',
  belowLine: 'Sotto questa linea si scende di un\u00a0gradino',
  belowLineTo: 'Sotto questa linea si scende in\u00a0{rung}',
  loadingStandings: 'Caricamento della classifica',
  standingsLater: 'La classifica compare qui appena si\u00a0carica.',
  nobodyYet:
    'Nessuno ha ancora punti questa settimana. Completa un esercizio o una sfida per aprire la\u00a0classifica.',

  // ── The ladder, highest rung first ──
  ladder: 'La scalata',
  nobodyMovesUp: 'Nessuno sale su questo\u00a0gradino',
  reach: 'Sali in {rung} per svelare il suo\u00a0trofeo',
} satisfies Translation<LeaguesMessages>)
