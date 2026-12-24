// ============================================================
// The sync dialog, in German (de-DE): songs from one device to another
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// device's name comes in the dative (device-label.messages.de.ts), so every
// line that takes `{device}` says `mit` or `auf` before it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SyncDevicesMessages } from './sync-devices.messages'

export const MESSAGES = registerCatalog(
  'i18n:sync-devices.de',
  {
    title: 'Mit einem anderen Gerät synchronisieren',
    disconnect: 'Verbindung trennen',
    close: 'Schließen',
    previewBuild:
      'Das ist eine Testversion ohne den Server, über den sich Geräte finden, deshalb klappt es hier nicht. In der echten App funktioniert die Synchronisierung, wenn beide Geräte im selben WLAN sind.',

    // ── The two big buttons ──
    receiveName: 'Songs auf diesem Gerät empfangen',
    receiveLine:
      'Hier erscheint ein Code, den du auf dem Gerät mit den Songs eingibst.',
    sendName: 'Songs von diesem Gerät senden',
    sendLine: 'Gib den Code ein, den das empfangende Gerät zeigt.',
    sameWifi: 'Beide Geräte müssen im selben WLAN sein.',

    // ── The receiving device ──
    waiting:
      'Dieses Gerät wartet, bis du den Code auf dem anderen eingibst\u00a0…',
    notOpen: 'Die Synchronisierung läuft nicht.',
    opening: 'Synchronisierung wird gestartet\u00a0…',
    tryAgain: 'Noch mal versuchen',
    scanName: 'Scannen, um Songs an dieses Gerät zu senden',
    scanHint: 'oder scanne das hier mit deinem Handy',
    receiveHint:
      'Öffne auf dem Gerät mit deinen Songs den Karaoke-Raum, tippe auf den Knopf zum Synchronisieren, wähle „Songs von diesem Gerät senden“ und gib diesen Code ein.',
    ownRoom: 'Auf diesem Gerät sind {free} für Songs frei.',
    ownRoomOf:
      'Auf diesem Gerät sind {free} für Songs frei (von {quota}, die der Browser erlaubt).',
    ownRoomLow:
      'Das ist nicht viel: Die meisten Songs brauchen 5 bis 15\u00a0MB, ein langer noch mehr.',

    // ── The sending device, before it is connected ──
    codeHint: 'Code vom anderen Gerät',
    connect: 'Verbinden',
    connecting: 'Wird verbunden\u00a0…',
    sendHint:
      'Öffne auf dem Gerät, das die Songs bekommen soll, den Karaoke-Raum, tippe auf den Knopf zum Synchronisieren und wähle „Songs auf diesem Gerät empfangen“. Dort siehst du den Code, den du hier eingibst.',
    connectingOther: 'Verbindung zum anderen Gerät wird hergestellt\u00a0…',

    // ── Connected ──
    connected: 'Verbunden mit {device}',
    connectedFree: 'Verbunden mit {device}, {free} frei',
    anotherDevice: 'einem anderen Gerät',
    thatDevice: 'dem anderen Gerät',
    nearlyFull:
      'Das andere Gerät ist fast voll. Songs, die nicht mehr darauf passen, sind unten markiert.',
    allSongs: 'Alle Songs',
    selectAll: 'Alle auswählen',
    selectMissing: 'Fehlende auswählen',
    selectInGroup: '{select} (in dieser Gruppe)',

    // ── A song's row ──
    sendSong: '{song} senden',
    thisSong: 'Diesen Song',
    untitled: 'Song ohne Titel',
    tooBig: ', etwa {size}, zu groß für das andere Gerät',
    alreadyThere: ', schon auf dem anderen Gerät',
    gettingReady: ', wird zum Senden vorbereitet\u00a0…',
    noAudio:
      ', sein Ton ist nicht auf diesem Gerät, deshalb lässt sich der Song nicht senden',
    nothingToSend:
      'Noch keine Songs zum Senden. Neue Songs erscheinen hier, sobald sie bereit sind.',
    send: 'Senden',
    sendSongs: plural({
      one: '{n} Song senden ({size})',
      other: '{n} Songs senden ({size})',
    }),
    tooMuch:
      'Auf {device} ist dafür nicht genug Platz. Wähle ein paar Songs ab und versuch es noch mal.',
    queued: plural({
      one: 'Noch {n} in der Warteschlange',
      other: 'Noch {n} in der Warteschlange',
    }),
    stopAfter: 'Nach diesem stoppen',

    // ── The songs sent and received ──
    clearFinished: 'Fertige entfernen',
    packing: 'Wird gepackt: {pct}\u00a0%',
    preparing: 'Wird vorbereitet. Das kann eine Minute dauern',
    transferring: '{state}: {pct}\u00a0%',
    sending: 'Wird gesendet',
    receiving: 'Wird empfangen',
    sent: 'Gesendet',
    received: 'In deiner Bibliothek',
    alreadyOut: 'War schon dort',
    alreadyIn: 'War schon hier',
    failed: 'Nicht fertig geworden',
    numbers: '{size} in {time}, {speed}',
    closing:
      'Du kannst dieses Fenster schließen: Die Übertragung läuft weiter, eine kleine Anzeige in der Ecke zeigt sie, und die Geräte bleiben verbunden.',
  } satisfies Translation<SyncDevicesMessages>,
  { sameAsEnglish: ['numbers'] },
)
