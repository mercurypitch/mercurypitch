// ============================================================
// Songs on their way in, in Italian (it-IT): why one is refused, what each
// waits for in the queue, and what can be done about it
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// All of it is said of `la canzone`. `Nessuna canzone usata` is the same
// wherever the English says "Nothing was used". The studio the English waits
// for is `il nostro server`: `lo studio` is the Karaoke studio, where songs
// are kept in groups.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeQueueMessages } from './karaoke-queue.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-queue-cloud.it', {
  // ── Why a song cannot be sent ──
  // MONEY. Each paragraph ends by saying that no song was used.
  empty: 'Questo file è vuoto',
  emptyText: 'Scegli di nuovo “{title}” da “File”. Nessuna canzone\u00a0usata.',
  notASong: 'Questo file non si può\u00a0separare',
  notASongText:
    'Una canzone può essere in MP3, M4A, WAV o FLAC. “{title}” non è in nessuno di questi formati. Nessuna canzone\u00a0usata.',
  tooBig: 'Questa canzone è troppo\u00a0grande',
  tooBigText:
    'Si possono separare canzoni fino a 50\u00a0MB. “{title}” è di {mb}\u00a0MB. Nessuna canzone\u00a0usata.',
  tooLong: 'Questa canzone è troppo\u00a0lunga',
  tooLongText:
    'Si possono separare canzoni fino a 12\u00a0minuti. “{title}” dura {length}. Nessuna canzone\u00a0usata.',
  noRoom: select({
    phone: 'Non c’è abbastanza spazio su questo\u00a0telefono',
    iPad: 'Non c’è abbastanza spazio su questo\u00a0iPad',
    tablet: 'Non c’è abbastanza spazio su questo\u00a0tablet',
  }),
  noRoomText:
    'Libera circa {mb}\u00a0MB e riprova. Nessuna canzone\u00a0usata.',
  noRoomForCopyText:
    'Libera un po’ di spazio e riprova. Nessuna canzone\u00a0usata.',
  onItsWay: '“{title}” è già in\u00a0arrivo',
  onItsWayText:
    'La canzone comparirà in “Le tue canzoni” appena sarà pronta. Nessuna canzone\u00a0usata.',
  alreadyYours: '“{title}” è già tra le tue\u00a0canzoni',
  alreadyYoursText: 'Nessuna canzone usata.',
  queueFull: 'La coda è piena',
  queueFullText:
    'Possono aspettare al massimo 15\u00a0canzoni alla volta. Importa questa quando qualcuna sarà pronta. Nessuna canzone\u00a0usata.',

  // ── A row of the queue: how far its song has got ──
  waitingTurn: 'In attesa di invio',
  waitingNetwork: select({
    phone:
      'In attesa della connessione. La canzone viene inviata appena il telefono è di nuovo\u00a0online.',
    iPad: 'In attesa della connessione. La canzone viene inviata appena l’iPad è di nuovo\u00a0online.',
    tablet:
      'In attesa della connessione. La canzone viene inviata appena il tablet è di nuovo\u00a0online.',
  }),
  // A plan's songs come on the day it renews and a free one on the 1st, so the
  // line names no month.
  waitingSongs: 'In attesa delle tue prossime canzoni',
  waitingSubscribe: 'In attesa: abbonati per continuare',
  sending: 'Invio · {percent}',
  sendingAgain: 'Nuovo invio · {percent}',
  sendingAgainClosed:
    'Nuovo invio · {percent}. L’app si è chiusa prima della\u00a0fine.',
  busy: 'Il nostro server è molto occupato. L’app riprova tra un\u00a0minuto.',
  queued: 'In coda sul nostro server',
  separating: 'Separazione · {percent}',
  saving: select({
    phone: 'Download su questo telefono',
    iPad: 'Download su questo iPad',
    tablet: 'Download su questo tablet',
  }),

  // ── A row whose song did not get there ──
  // MONEY. The song it had used is the singer's again. `Restituita` would be
  // the file, come back.
  notSeparated:
    'Non è stato possibile separare questa canzone. Non conta tra quelle\u00a0usate.',
  onlyPart: 'Il nostro server ha solo una parte di questa\u00a0canzone.',
  expired: select({
    phone:
      'Questa canzone è scaduta sul nostro server prima di arrivare sul tuo\u00a0telefono.',
    iPad: 'Questa canzone è scaduta sul nostro server prima di arrivare sul tuo\u00a0iPad.',
    tablet:
      'Questa canzone è scaduta sul nostro server prima di arrivare sul tuo\u00a0tablet.',
  }),
  storageFull: select({
    phone:
      'Non c’è abbastanza spazio su questo telefono. Libera circa 20\u00a0MB.',
    iPad: 'Non c’è abbastanza spazio su questo iPad. Libera circa 20\u00a0MB.',
    tablet:
      'Non c’è abbastanza spazio su questo tablet. Libera circa 20\u00a0MB.',
  }),
  notSaved: select({
    phone: 'Non è stato possibile salvare la canzone su questo\u00a0telefono.',
    iPad: 'Non è stato possibile salvare la canzone su questo\u00a0iPad.',
    tablet: 'Non è stato possibile salvare la canzone su questo\u00a0tablet.',
  }),
  // MONEY.
  notSent:
    'Non è stato possibile inviare questa canzone. Nessuna canzone\u00a0usata.',
  copyGone: select({
    phone:
      'La copia di questa canzone non è più su questo telefono. Scegli di nuovo la canzone da\u00a0“File”.',
    iPad: 'La copia di questa canzone non è più su questo iPad. Scegli di nuovo la canzone da\u00a0“File”.',
    tablet:
      'La copia di questa canzone non è più su questo tablet. Scegli di nuovo la canzone da\u00a0“File”.',
  }),

  // ── What can be done about it ──
  // MONEY. As `importAgain` says it (karaoke-room.cloud.messages.it.ts).
  againUses: 'Se la separi di nuovo, userai 1\u00a0canzone.',
  // MONEY. About a day, never more.
  againFree:
    'Il nostro server conserva la canzone per circa un giorno. Se riprovi, non userai nessuna\u00a0canzone.',
  separateAgain: 'Separa di\u00a0nuovo',
  askSupport: 'Scrivici',
  tryAgain: 'Riprova',
  subscribe: 'Abbonati',
  // Not `Rimuovi`: the app's own copy of the sound goes with the row.
  remove: 'Elimina',

  // ── While a song is sent ──
  keepOpen:
    'Lascia Mercury Pitch sullo schermo finché la canzone “{title}” non è stata\u00a0inviata.',

  // ── Once it is ready ──
  ready: 'La canzone “{title}” è\u00a0pronta.',
  open: 'Apri',
  newSong: 'Nuova canzone',

  // ── A song whose file has no name ──
  untitled: 'Senza titolo',
} satisfies Translation<KaraokeQueueMessages>)
