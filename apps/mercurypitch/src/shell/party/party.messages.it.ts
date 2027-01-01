// ============================================================
// The party on a TV, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { PartyMessages } from './party.messages'

export const MESSAGES = registerCatalog('i18n:party.it', {
  onTheTv: 'Apri sulla TV',
  codeLabel: 'Codice sulla TV',
  nameLabel: 'Il tuo nome',
  join: 'Entra',
  joining: 'Connessione…',
  badCode: 'Il codice di una festa ha 8 lettere e cifre, come ABCD-2345.',
  noParty: 'Nessuna festa con questo codice. Controlla il codice sulla TV.',
  unreachable:
    'Impossibile raggiungere la festa. Controlla la connessione e riprova.',
  partyFull: 'Questa festa è al completo.',
  partyOver: 'Questa festa è finita.',
  tvConnected: 'TV collegata',
  tvOffline: 'TV non collegata',
  tvBehind: 'La TV mostra altro. Torna alla festa sulla TV.',
  reconnecting: 'Nuova connessione…',
  nowSinging: 'Sul palco',
  youAreOn: 'Tocca a te',
  paused: 'In pausa',
  waitingForOk: 'Premi OK sul telecomando della TV',
  justSung: 'Appena cantata',
  stageFree: 'Il palco è libero',
  pause: 'Pausa',
  resume: 'Riprendi',
  skip: 'Salta',
  skipAsk: 'Saltare questa canzone?',
  nextSong: 'Prossima canzone',
  onTv: 'Sulla TV',
  onTvShort: 'Sulla TV:',
  layoutBoth: 'Entrambi',
  layoutLyrics: 'Testo grande',
  layoutPitch: 'Intonazione grande',
  thisSongOnly: 'Solo per questa canzone',
  keepForAll: 'Per tutte le canzoni',
  originalSinger: 'Voce originale',
  levelMusic: 'Musica',
  levelSinger: 'Voce',
  singerLevel: 'Voce originale rispetto alla musica',
  singHere: select({
    phone: 'Canta in questo telefono',
    iPad: 'Canta in questo iPad',
    tablet: 'Canta in questo tablet',
  }),
  micJoining: 'Connessione alla TV',
  micOn: 'Microfono acceso',
  micNotAllowed:
    'Mercury Pitch non può usare il microfono. Consentilo in Impostazioni.',
  micBusy: 'Un’altra app sta usando il microfono.',
  micNone: 'Nessun microfono trovato.',
  micAway: 'Il microfono si è spento mentre usavi un’altra app.',
  micFailed: 'Il microfono non è partito. Riprova.',
  micNoTv:
    'La TV non sente questo microfono. Collega tutti e due allo stesso Wi-Fi.',
  upNext: 'A seguire',
  noSongsWaiting: 'Nessuna canzone in coda',
  addSong: 'Aggiungi una canzone',
  moreFor: 'Altre opzioni: {title}',
  playNext: 'Canta come prossima',
  moveUp: 'Sposta su',
  moveDown: 'Sposta giù',
  remove: 'Rimuovi',
  packing: 'Preparazione, {percent}%',
  sending: 'Invio alla TV, {percent}%',
  waitingForTv: 'In attesa della TV',
  tvIsFull: 'La TV è piena. Prenderà questa canzone appena c’è posto.',
  songGone: 'Non è più tra le tue canzoni',
  tvQuiet: 'La TV non ha risposto.',
  tvApart:
    'La TV è su un’altra rete. Collega tutti e due alla stessa, senza VPN.',
  tvFenced:
    'Questo Wi-Fi isola i dispositivi, come molte reti per ospiti. Provane un altro.',
  tvUnreached:
    'Impossibile raggiungere la TV. Collega tutti e due allo stesso Wi-Fi, senza VPN.',
  songBroke: 'L’invio della canzone si è interrotto. Tieni aperta l’app.',
  tryAgain: 'Riprova',
  yourSongs: 'Le tue canzoni',
  exampleSongs: 'Esempi',
  noLyrics: 'Senza testo',
  noSongsHere: select({
    phone: 'Ancora nessuna canzone tua su questo telefono',
    iPad: 'Ancora nessuna canzone tua su questo iPad',
    tablet: 'Ancora nessuna canzone tua su questo tablet',
  }),
  songNotReady: 'Non è stato possibile preparare questa canzone.',
  queueFull:
    'La coda è piena. Aggiungi la tua canzone dopo che ne sono passate alcune.',
  guestLimit: plural({
    one: 'Hai {n} canzone in coda. Aggiungine un’altra quando è passata.',
    many: 'Hai {n} canzoni in coda. Aggiungine un’altra quando ne è passata una.',
    other:
      'Hai {n} canzoni in coda. Aggiungine un’altra quando ne è passata una.',
  }),
  duplicate: 'Questa canzone è già in coda.',
  songTooBig: 'Questa canzone è troppo lunga da inviare alla TV.',
  noReceiver: 'Questa TV non può ricevere canzoni dai telefoni.',
  tooFast: 'Troppo veloce. Aspetta un attimo e riprova.',
  notAdded: 'La canzone non è stata aggiunta. Riprova.',
  whoIsIn: 'Alla festa',
  you: 'Tu',
  host: 'Guida la festa',
  away: 'Assente',
  endParty: 'Termina la festa',
  endAsk: 'Terminare la festa?',
  endBody: 'Finisce per tutti, anche sulla TV.',
  leaveParty: 'Esci dalla festa',
} satisfies Translation<PartyMessages>)
