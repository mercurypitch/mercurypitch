// ============================================================
// Songs on their way in, in German (de-DE): why one is refused, what each
// waits for in the queue, and what can be done about it
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// studio the English waits for is our server, so German says that.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeQueueMessages } from './karaoke-queue.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-queue-cloud.de', {
  // ── Why a song cannot be sent ──
  empty: 'Diese Datei ist leer',
  emptyText:
    'Wähle „{title}“ noch mal aus „Dateien“. Es wurde kein Song verbraucht.',
  notASong: 'Diese Datei lässt sich nicht trennen',
  notASongText:
    'Songs können MP3, M4A, WAV oder FLAC sein. „{title}“ ist nichts davon. Es wurde kein Song verbraucht.',
  tooBig: 'Dieser Song ist zu groß',
  tooBigText:
    'Songs bis zu 50\u00a0MB lassen sich trennen. „{title}“ hat {mb}\u00a0MB. Es wurde kein Song verbraucht.',
  tooLong: 'Dieser Song ist zu lang',
  tooLongText:
    'Songs bis zu 12 Minuten lassen sich trennen. „{title}“ dauert {length}\u00a0Minuten. Es wurde kein Song verbraucht.',
  noRoom: select({
    phone: 'Nicht genug Platz auf diesem Handy',
    iPad: 'Nicht genug Platz auf diesem iPad',
    tablet: 'Nicht genug Platz auf diesem Tablet',
  }),
  noRoomText:
    'Mach etwa {mb}\u00a0MB frei und versuch es noch mal. Es wurde kein Song verbraucht.',
  noRoomForCopyText:
    'Mach etwas Platz frei und versuch es noch mal. Es wurde kein Song verbraucht.',
  onItsWay: '„{title}“ ist schon unterwegs',
  onItsWayText:
    'Sobald der Song fertig ist, steht er unter deinen Songs. Es wurde kein Song verbraucht.',
  alreadyYours: '„{title}“ steht schon unter deinen Songs',
  alreadyYoursText: 'Es wurde kein Song verbraucht.',
  queueFull: 'Die Warteschlange ist voll',
  queueFullText:
    'Es können bis zu 15 Songs gleichzeitig warten. Importiere diesen, sobald ein paar fertig sind. Es wurde kein Song verbraucht.',

  // ── A row of the queue: how far its song has got ──
  waitingTurn: 'Wartet, bis er gesendet wird',
  waitingNetwork: select({
    phone:
      'Wartet auf eine Verbindung. Der Song wird gesendet, sobald das Handy wieder online ist.',
    iPad: 'Wartet auf eine Verbindung. Der Song wird gesendet, sobald das iPad wieder online ist.',
    tablet:
      'Wartet auf eine Verbindung. Der Song wird gesendet, sobald das Tablet wieder online ist.',
  }),
  waitingSongs: 'Wartet, bis du wieder Songs hast',
  waitingSubscribe: 'Wartet: Mit einem Abo geht es weiter',
  sending: 'Wird gesendet · {percent}',
  sendingAgain: 'Wird noch mal gesendet · {percent}',
  sendingAgainClosed:
    'Wird noch mal gesendet · {percent}. Die App wurde geschlossen, bevor alles gesendet war.',
  busy: 'Unser Server ist ausgelastet. In einer Minute versucht es die App noch mal.',
  queued: 'Wartet, bis unser Server frei ist',
  separating: 'Wird getrennt · {percent}',
  saving: select({
    phone: 'Wird auf diesem Handy gespeichert',
    iPad: 'Wird auf diesem iPad gespeichert',
    tablet: 'Wird auf diesem Tablet gespeichert',
  }),

  // ── A row whose song did not get there ──
  notSeparated:
    'Dieser Song konnte nicht getrennt werden. Er wurde dir wieder gutgeschrieben.',
  onlyPart: 'Unser Server hat nur einen Teil dieses Songs.',
  expired: select({
    phone:
      'Dieser Song ist auf unserem Server abgelaufen, bevor er auf deinem Handy ankam.',
    iPad: 'Dieser Song ist auf unserem Server abgelaufen, bevor er auf deinem iPad ankam.',
    tablet:
      'Dieser Song ist auf unserem Server abgelaufen, bevor er auf deinem Tablet ankam.',
  }),
  storageFull: select({
    phone: 'Nicht genug Platz auf diesem Handy. Mach etwa 20\u00a0MB frei.',
    iPad: 'Nicht genug Platz auf diesem iPad. Mach etwa 20\u00a0MB frei.',
    tablet: 'Nicht genug Platz auf diesem Tablet. Mach etwa 20\u00a0MB frei.',
  }),
  notSaved: select({
    phone: 'Der Song konnte nicht auf diesem Handy gespeichert werden.',
    iPad: 'Der Song konnte nicht auf diesem iPad gespeichert werden.',
    tablet: 'Der Song konnte nicht auf diesem Tablet gespeichert werden.',
  }),
  notSent:
    'Dieser Song konnte nicht gesendet werden. Es wurde kein Song verbraucht.',
  copyGone: select({
    phone:
      'Die Kopie dieses Songs auf diesem Handy ist weg. Wähle den Song noch mal aus „Dateien“.',
    iPad: 'Die Kopie dieses Songs auf diesem iPad ist weg. Wähle den Song noch mal aus „Dateien“.',
    tablet:
      'Die Kopie dieses Songs auf diesem Tablet ist weg. Wähle den Song noch mal aus „Dateien“.',
  }),

  // ── What can be done about it ──
  againUses: 'Noch mal trennen verbraucht einen Song.',
  againFree:
    'Unser Server hebt den Song etwa einen Tag lang auf. Noch mal versuchen verbraucht keinen Song.',
  separateAgain: 'Noch mal trennen',
  askSupport: 'Hilfe holen',
  tryAgain: 'Noch mal',
  subscribe: 'Abonnieren',
  // Not `Entfernen`: the app's copy of the song goes with the row.
  remove: 'Löschen',

  // ── While a song is sent ──
  keepOpen: 'Lass Mercury Pitch geöffnet, bis „{title}“ gesendet ist.',

  // ── Once it is ready ──
  ready: '„{title}“ ist bereit zum Singen.',
  open: 'Öffnen',
  newSong: 'Neu',

  // ── A song whose file has no name ──
  untitled: 'Ohne Titel',
} satisfies Translation<KaraokeQueueMessages>)
