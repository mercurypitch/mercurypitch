// ============================================================
// Why a song did not cross, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// Both devices read many of these, so a line names `das empfangende Gerät` or
// `das sendende Gerät` where the English says "this device". A device's name
// comes in the dative, after `auf` (device-label.messages.de.ts).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncReasonMessages } from './sync-reason.messages'

export const MESSAGES = registerCatalog('i18n:sync-reason.de', {
  // ── The song was on its way, or about to be ──
  stoppedAnswering:
    'Das andere Gerät antwortet nicht mehr. Sieh nach, ob es noch an und im selben WLAN ist, und versuch es noch mal.',
  stoppedSending:
    'Es kommt nichts mehr an. Sieh nach, ob beide Geräte noch an und im selben Netz sind.',
  connectionClosed: 'Die Verbindung zum anderen Gerät wurde beendet.',
  closedBeforeOffer:
    'Die Verbindung zum anderen Gerät ist abgebrochen, bevor der Song angeboten werden konnte.',
  partNotHere: 'Dieser Teil ist nicht im Paket des Songs.',
  partNeverPacked:
    'Das andere Gerät hat einen Teil angefordert, den dieses Paket nicht enthält.',
  partNotIntact: select({
    'stem:vocal': 'Der Gesang ist beschädigt angekommen.',
    'stem:instrumental': 'Die Musik ist beschädigt angekommen.',
    prep: 'Text und Noten sind beschädigt angekommen.',
  }),
  sentTooMuch: 'Es kam mehr an, als angekündigt war.',
  transferUnfinished: 'Die Übertragung wurde nicht fertig.',
  importUnfinished: 'Der Import wurde nicht fertig.',
  notAccepted: 'Das andere Gerät hat den Song nicht angenommen.',

  // ── The song never left the sending device ──
  notConnected: 'Es gibt keine Verbindung zum anderen Gerät mehr.',
  relayed:
    'Diese Geräte erreichen sich nur über einen Server dazwischen, und dafür sind Songs zu groß. Verbinde beide mit demselben WLAN und versuch es noch mal.',
  routeUnknown:
    'Es ließ sich nicht klären, ob diese Geräte direkt verbunden sind, deshalb wurde der Song nicht gesendet. Warte einen Moment und tippe noch mal auf „Senden“.',
  noRoomThereRoughly:
    'Auf {device} sind etwa {free} frei, und dieser Song braucht etwa {needs}. Mach dort Platz und versuch es noch mal.',
  noRoomThereRoughlyUnnamed:
    'Auf dem anderen Gerät sind etwa {free} frei, und dieser Song braucht etwa {needs}. Mach dort Platz und versuch es noch mal.',
  noRoomThere:
    'Auf {device} sind etwa {free} frei, und dieser Song braucht {needs}.',
  noRoomThereUnnamed:
    'Auf dem anderen Gerät sind etwa {free} frei, und dieser Song braucht {needs}.',
  droppedWhilePacking:
    'Die Verbindung zum anderen Gerät ist abgebrochen, während der Song gepackt wurde.',
  closedBeforeSent:
    'Die Verbindung ist abgebrochen, bevor der Song gesendet werden konnte.',
  notPacked: 'Der Song konnte nicht gepackt werden.',
  notOnDevice: 'Dieser Song ist nicht auf dem sendenden Gerät.',
  notSeparated: 'Gesang und Musik dieses Songs sind noch nicht getrennt.',
  noHash:
    'Diesem Song fehlt sein digitaler Fingerabdruck, deshalb erkennen andere Geräte ihn nicht.',
  noStems: 'Dieser Song hat keine gespeicherten Spuren zum Senden.',
  cannotEncode:
    'Das sendende Gerät kann Audio nicht codieren, deshalb lässt sich der Song nicht senden.',
  packingStopped: 'Das Packen wurde abgebrochen.',
  nothingEncoded: 'Beim Codieren kam nichts heraus.',

  // ── The receiving device ──
  stoppedPreparing: 'Das andere Gerät bereitet diesen Song nicht mehr vor.',
  stoppedBeforeReady:
    'Das andere Gerät hat aufgehört, bevor der Song bereit war.',
  unreadable:
    'Das empfangende Gerät konnte den Song nicht lesen. Vielleicht braucht die App dort ein Update.',
  busy: 'Das andere Gerät ist noch mit dem vorigen Song beschäftigt.',
  noRoomHere:
    'Auf dem empfangenden Gerät sind etwa {free} für die App frei (von {quota}), und der Song braucht {needs}.',
  noRoomForPart: select({
    'stem:vocal':
      'Auf dem empfangenden Gerät ist kein Platz für den Gesang. Die App darf dort {quota} nutzen, und {used} sind schon belegt. Mach Platz oder lösche einen Song, den du nicht mehr brauchst, und versuch es noch mal.',
    'stem:instrumental':
      'Auf dem empfangenden Gerät ist kein Platz für die Musik. Die App darf dort {quota} nutzen, und {used} sind schon belegt. Mach Platz oder lösche einen Song, den du nicht mehr brauchst, und versuch es noch mal.',
  }),
  noRoomForPartUnsized: select({
    'stem:vocal':
      'Auf dem empfangenden Gerät ist kein Platz für den Gesang. Mach Platz oder lösche einen Song, den du nicht mehr brauchst, und versuch es noch mal.',
    'stem:instrumental':
      'Auf dem empfangenden Gerät ist kein Platz für die Musik. Mach Platz oder lösche einen Song, den du nicht mehr brauchst, und versuch es noch mal.',
  }),
  partNotSaved: select({
    'stem:vocal':
      'Der Gesang konnte auf dem empfangenden Gerät nicht gespeichert werden ({detail}).',
    'stem:instrumental':
      'Die Musik konnte auf dem empfangenden Gerät nicht gespeichert werden ({detail}).',
  }),
  partNotSavedUnsaid: select({
    'stem:vocal':
      'Der Gesang konnte auf dem empfangenden Gerät nicht gespeichert werden.',
    'stem:instrumental':
      'Die Musik konnte auf dem empfangenden Gerät nicht gespeichert werden.',
  }),
  noAudio: 'In dem Paket war kein Audio, das sich speichern ließ.',
  notReadableBack:
    'Der Song wurde gespeichert, ließ sich auf dem empfangenden Gerät aber nicht wieder lesen.',
  notRecorded:
    'Die Daten des empfangenen Songs konnten nicht gespeichert werden.',
  notRolledBack:
    'Der Import wurde nicht fertig, und ein Teil davon ließ sich nicht wieder löschen.',
  ranOutThere:
    'Auf dem anderen Gerät ist kein Platz mehr für diesen Song. Mach dort Platz und versuch es noch mal.',
  notSavedThere:
    'Das andere Gerät konnte diesen Song nicht speichern. Warum, steht dort auf dem Bildschirm.',

  // ── The two devices, whatever the song ──
  left: 'Das andere Gerät ist nicht mehr dabei.',
  sessionClosed: 'Die Synchronisierung wurde beendet.',
  sessionEnded: 'Die Synchronisierung ist zu Ende.',
  linkLost: 'Die Verbindung zwischen den Geräten ist abgebrochen.',
  couldNotOpen:
    'Die Synchronisierung konnte nicht gestartet werden. Prüfe deine Verbindung und versuch es noch mal.',
  notACode: 'Das sieht nicht nach einem Code zum Synchronisieren aus.',
  noAnswer:
    'Auf diesen Code antwortet kein Gerät. Prüfe ihn auf dem anderen Gerät und versuch es noch mal.',
  nobodyJoined:
    'Mit diesem Code hat sich kein Gerät verbunden. Prüfe den Code auf dem anderen Gerät und ob beide im selben WLAN sind, und versuch es noch mal.',
  notBack: 'Das andere Gerät ist noch nicht zurück. Der Code gilt weiter.',
  songGone: 'Dieser Song ist nicht mehr auf diesem Gerät.',
  restPeerGone:
    'Das andere Gerät ist nicht mehr dabei, deshalb wurden die wartenden Songs nicht gesendet.',
  restLinkDead:
    'Die Verbindung zum anderen Gerät funktioniert nicht, deshalb wurden die wartenden Songs nicht gesendet.',
  restPeerBusy:
    'Das andere Gerät ist noch mit einem früheren Song beschäftigt, deshalb wurden die übrigen nicht gesendet.',
  idleStopped:
    'Die Synchronisierung wurde beendet, weil 10 Minuten lang nichts übertragen wurde.',
} satisfies Translation<SyncReasonMessages>)
