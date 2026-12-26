// ============================================================
// Why a song did not get across, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
//   packing, a bundle       `la preparazione`, `l’invio`
//   a part                  by what it is: `la voce originale`, `la base`,
//                           `il testo e le note`
//   the connection          `il collegamento`, between two devices
//
// A line that both devices read names `il dispositivo che invia` or `il
// dispositivo che riceve`. `Questo dispositivo` is in the lines that only the
// receiving one reads: sync-words.ts has others for the one that sends. A
// device's name stands before a colon, with no article.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncReasonMessages } from './sync-reason.messages'

export const MESSAGES = registerCatalog('i18n:sync-reason.it', {
  // ── The song was on its way, or about to be ──
  stoppedAnswering:
    'L’altro dispositivo non risponde più. Controlla che abbia lo schermo acceso e sia ancora sulla stessa rete Wi-\u2060Fi, poi\u00a0riprova.',
  stoppedSending:
    'L’invio si è fermato. Controlla che i due dispositivi abbiano lo schermo acceso e siano ancora sulla stessa\u00a0rete.',
  connectionClosed:
    'Il collegamento con l’altro dispositivo si è\u00a0interrotto.',
  closedBeforeOffer:
    'Il collegamento con l’altro dispositivo si è interrotto prima che la canzone potesse essere\u00a0proposta.',
  partNotHere: 'Questa parte manca nell’invio della\u00a0canzone.',
  partNeverPacked:
    'L’altro dispositivo ha chiesto una parte che manca in questo\u00a0invio.',
  partNotIntact: select({
    'stem:vocal': 'La voce originale non è arrivata\u00a0intatta.',
    'stem:instrumental': 'La base non è arrivata\u00a0intatta.',
    prep: 'Il testo e le note non sono arrivati\u00a0intatti.',
  }),
  sentTooMuch: 'L’invio contiene più di quanto era stato\u00a0annunciato.',
  transferUnfinished: 'Il trasferimento non è stato\u00a0completato.',
  importUnfinished: 'L’importazione non è stata\u00a0completata.',
  notAccepted: 'L’altro dispositivo non ha accettato la\u00a0canzone.',

  // ── The song never left the sending device ──
  notConnected:
    'Il collegamento con l’altro dispositivo non è più\u00a0attivo.',
  relayed:
    'Questi dispositivi comunicano solo attraverso un server intermedio, e le canzoni sono troppo grandi per passare da lì. Collega entrambi alla stessa rete Wi-\u2060Fi e\u00a0riprova.',
  routeUnknown:
    'Il collegamento diretto tra questi dispositivi non è stato confermato, quindi la canzone non è stata inviata. Aspetta un momento, poi tocca di nuovo\u00a0“Invia”.',
  noRoomThereRoughly:
    '{device}: circa {free} di spazio libero, e questa canzone richiede circa {needs}. Libera spazio su quel dispositivo e\u00a0riprova.',
  noRoomThereRoughlyUnnamed:
    'L’altro dispositivo ha circa {free} di spazio libero, e questa canzone richiede circa {needs}. Libera spazio su quel dispositivo e\u00a0riprova.',
  noRoomThere:
    '{device}: circa {free} di spazio libero, e questa canzone richiede {needs}.',
  noRoomThereUnnamed:
    'Il dispositivo che riceve ha circa {free} di spazio libero, e questa canzone richiede {needs}.',
  droppedWhilePacking:
    'Il collegamento con l’altro dispositivo si è interrotto durante la preparazione della\u00a0canzone.',
  closedBeforeSent:
    'Il collegamento si è interrotto prima dell’invio della\u00a0canzone.',
  notPacked: 'La preparazione della canzone non è\u00a0riuscita.',
  notOnDevice: 'Questa canzone non è sul dispositivo che\u00a0invia.',
  notSeparated:
    'La voce e la base di questa canzone non sono ancora\u00a0separate.',
  noHash:
    'Questa canzone non ha un’impronta audio, quindi gli altri dispositivi non possono\u00a0riconoscerla.',
  noStems: 'Questa canzone non ha tracce salvate da\u00a0inviare.',
  cannotEncode:
    'Il browser del dispositivo che invia non può codificare l’audio, quindi la canzone non si può\u00a0condividere.',
  packingStopped: 'La preparazione è stata\u00a0interrotta.',
  nothingEncoded: 'La codifica dell’audio non ha dato alcun\u00a0risultato.',

  // ── The receiving device ──
  stoppedPreparing:
    'L’altro dispositivo ha interrotto la preparazione di questa\u00a0canzone.',
  stoppedBeforeReady:
    'L’altro dispositivo si è fermato prima che la canzone fosse\u00a0pronta.',
  unreadable:
    'Il dispositivo che riceve non è riuscito a leggere la canzone. Forse lì l’app va\u00a0aggiornata.',
  busy: 'L’altro dispositivo è ancora occupato con la canzone\u00a0precedente.',
  noRoomHere:
    'Questo dispositivo ha circa {free} di spazio libero per l’app (su\u00a0{quota}), e la canzone richiede {needs}.',
  noRoomForPart: select({
    'stem:vocal':
      'Su questo dispositivo non c’è spazio per la voce originale: l’app può usare {quota}, di cui {used} già in uso. Libera spazio o elimina una canzone che non ti serve più, poi\u00a0riprova.',
    'stem:instrumental':
      'Su questo dispositivo non c’è spazio per la base: l’app può usare {quota}, di cui {used} già in uso. Libera spazio o elimina una canzone che non ti serve più, poi\u00a0riprova.',
  }),
  noRoomForPartUnsized: select({
    'stem:vocal':
      'Su questo dispositivo non c’è spazio per la voce originale. Libera spazio o elimina una canzone che non ti serve più, poi\u00a0riprova.',
    'stem:instrumental':
      'Su questo dispositivo non c’è spazio per la base. Libera spazio o elimina una canzone che non ti serve più, poi\u00a0riprova.',
  }),
  partNotSaved: select({
    'stem:vocal':
      'La voce originale non è stata salvata su questo dispositivo ({detail}).',
    'stem:instrumental':
      'La base non è stata salvata su questo dispositivo ({detail}).',
  }),
  partNotSavedUnsaid: select({
    'stem:vocal':
      'La voce originale non è stata salvata su questo\u00a0dispositivo.',
    'stem:instrumental':
      'La base non è stata salvata su questo\u00a0dispositivo.',
  }),
  noAudio:
    'L’invio non conteneva nessun audio che questo dispositivo potesse\u00a0conservare.',
  notReadableBack:
    'La canzone è stata salvata, ma questo dispositivo non è riuscito a\u00a0rileggerla.',
  notRecorded: 'I dati della canzone ricevuta non sono stati\u00a0salvati.',
  notRolledBack:
    'L’importazione non è stata completata, e non è stato possibile eliminare tutto quello che era già\u00a0salvato.',
  ranOutThere:
    'Sull’altro dispositivo è finito lo spazio per questa canzone. Libera spazio lì e\u00a0riprova.',
  notSavedThere:
    'L’altro dispositivo non è riuscito a salvare questa canzone. Il motivo è indicato sul suo\u00a0schermo.',

  // ── The two devices, whatever the song ──
  left: 'L’altro dispositivo è uscito dalla\u00a0sincronizzazione.',
  // Somebody ended it, with the button `Interrompi`. The next one ended by
  // itself: `si è interrotta`, not `è finita`, which says that every song is
  // across.
  sessionClosed: 'La sincronizzazione è stata\u00a0interrotta.',
  sessionEnded: 'La sincronizzazione si è\u00a0interrotta.',
  linkLost: 'Il collegamento tra i dispositivi si è\u00a0interrotto.',
  couldNotOpen:
    'La sincronizzazione non si è avviata. Controlla la connessione e\u00a0riprova.',
  notACode: 'Questo non sembra un codice di\u00a0sincronizzazione.',
  noAnswer:
    'Nessuna risposta per questo codice. Controllalo sull’altro dispositivo, poi\u00a0riprova.',
  nobodyJoined:
    'Nessun dispositivo si è collegato con questo codice. Controlla che sull’altro dispositivo il codice sia lo stesso e che i due siano sulla stessa rete Wi-\u2060Fi, poi\u00a0riprova.',
  notBack:
    'L’altro dispositivo non è tornato. Può ancora collegarsi con lo stesso\u00a0codice.',
  songGone: 'La canzone non è più su questo\u00a0dispositivo.',
  restPeerGone:
    'L’altro dispositivo è uscito dalla sincronizzazione, quindi le canzoni in attesa non sono state\u00a0inviate.',
  restLinkDead:
    'Il collegamento con l’altro dispositivo non funziona, quindi le canzoni in attesa non sono state\u00a0inviate.',
  restPeerBusy:
    'L’altro dispositivo è ancora occupato con una canzone precedente, quindi le altre non sono state\u00a0inviate.',
  idleStopped:
    'La sincronizzazione si è interrotta dopo 10\u00a0minuti senza\u00a0trasferimenti.',
} satisfies Translation<SyncReasonMessages>)
