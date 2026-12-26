// ============================================================
// The song sync's dialog, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). What
// is between two devices is `il collegamento`: `la connessione` is the one to
// the internet. A device's name stands alone, before a colon or after one.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SyncDevicesMessages } from './sync-devices.messages'

export const MESSAGES = registerCatalog('i18n:sync-devices.it', {
  title: 'Sincronizza con un\u00a0altro dispositivo',
  disconnect: 'Interrompi',
  close: 'Chiudi',
  previewBuild:
    'Questa è una versione di test senza il server che collega i dispositivi, quindi qui non possono trovarsi. La sincronizzazione funziona nell’app vera, con i due dispositivi sulla stessa rete\u00a0Wi-\u2060Fi.',

  // ── The two big buttons ──
  receiveName: 'Ricevi canzoni su\u00a0questo\u00a0dispositivo',
  receiveLine:
    'Qui compare un codice da inserire sul dispositivo che ha le\u00a0canzoni.',
  sendName: 'Invia canzoni da\u00a0questo\u00a0dispositivo',
  sendLine:
    'Inserisci il codice che compare sul dispositivo che deve\u00a0riceverle.',
  sameWifi:
    'I due dispositivi devono essere sulla stessa rete\u00a0Wi-\u2060Fi.',

  // ── The receiving device ──
  waiting:
    'Questo dispositivo aspetta l’altro: inserisci lì questo\u00a0codice…',
  notOpen: 'La sincronizzazione non è attiva.',
  opening: 'Avvio della sincronizzazione…',
  tryAgain: 'Riprova',
  scanName: 'Inquadra il codice per inviare canzoni a questo dispositivo',
  scanHint: 'o inquadra questo codice con il telefono',
  // The two hints quote the buttons above, each whole.
  receiveHint:
    'Sul dispositivo che ha le tue canzoni, apri la stanza Karaoke, tocca il pulsante della sincronizzazione, scegli “Invia canzoni da questo dispositivo” e inserisci questo\u00a0codice.',
  ownRoom:
    'Questo dispositivo ha {free} di\u00a0spazio libero per le\u00a0canzoni.',
  ownRoomOf:
    'Questo dispositivo ha {free} di\u00a0spazio libero per le canzoni (su\u00a0{quota}).',
  ownRoomLow:
    'È poco: la maggior parte delle canzoni occupa da 5 a 15\u00a0MB, e una canzone lunga ne occupa di\u00a0più.',

  // ── The sending device, before it is connected ──
  codeHint: 'Codice dell’altro dispositivo',
  connect: 'Collega',
  connecting: 'Collegamento…',
  sendHint:
    'Sul dispositivo che deve ricevere le canzoni, apri la stanza Karaoke, tocca il pulsante della sincronizzazione e scegli “Ricevi canzoni su questo dispositivo”. Lì compare il codice da inserire\u00a0qui.',
  connectingOther: 'Collegamento con l’altro dispositivo…',

  // ── Connected ──
  connected: 'Collegamento stabilito: {device}',
  connectedFree:
    'Collegamento stabilito: {device}, {free} di\u00a0spazio\u00a0libero',
  anotherDevice: 'Altro dispositivo',
  thatDevice: 'Altro dispositivo',
  nearlyFull:
    'L’altro dispositivo è quasi pieno. Le canzoni che non ci stanno sono segnate qui\u00a0sotto.',
  allSongs: 'Tutte le canzoni',
  selectAll: 'Seleziona tutte',
  selectMissing: 'Seleziona le mancanti',
  selectInGroup: '{select} in questo gruppo',

  // ── The songs to send ──
  sendSong: 'Invia {song}',
  thisSong: 'questa canzone',
  untitled: 'Senza titolo',
  tooBig: 'Circa {size}, troppo grande per l’altro\u00a0dispositivo',
  alreadyThere: 'Già sull’altro dispositivo',
  gettingReady: 'Preparazione per l’invio…',
  noAudio:
    'Il suo audio non è su questo dispositivo, quindi non si può\u00a0inviare',
  nothingToSend:
    'Per ora nessuna canzone da inviare. Quelle nuove compaiono qui appena sono\u00a0pronte.',
  send: 'Invia',
  sendSongs: plural({
    one: 'Invia {n}\u00a0canzone ({size})',
    many: 'Invia {n}\u00a0di canzoni ({size})',
    other: 'Invia {n}\u00a0canzoni ({size})',
  }),
  tooMuch:
    '{device}: non c’è spazio per tutte queste canzoni. Togli la spunta a qualcuna e\u00a0riprova.',
  queued: plural({
    one: '{n}\u00a0altra in attesa di\u00a0invio',
    many: '{n}\u00a0di altre in attesa di\u00a0invio',
    other: '{n}\u00a0altre in attesa di\u00a0invio',
  }),
  stopAfter: 'Interrompi dopo questa',

  // ── The songs sent and received ──
  // Each state agrees with `la canzone`.
  clearFinished: 'Rimuovi le completate',
  packing: 'Preparazione {pct}%',
  preparing: 'In preparazione. Può volerci un minuto',
  transferring: '{state} {pct}%',
  sending: 'Invio',
  receiving: 'Ricezione',
  sent: 'Inviata',
  received: 'Nella tua libreria',
  alreadyOut: 'Già sull’altro dispositivo',
  alreadyIn: 'Già in questa libreria',
  failed: 'Non completata',
  // The speed in parentheses: the figures bring decimal commas of their own.
  numbers: '{size} in {time} ({speed})',
  closing:
    'Puoi chiudere questa finestra: il trasferimento continua, con un piccolo indicatore nell’angolo, e i due dispositivi restano\u00a0collegati.',
} satisfies Translation<SyncDevicesMessages>)
