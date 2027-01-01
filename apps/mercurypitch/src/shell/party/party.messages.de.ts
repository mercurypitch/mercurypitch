// ============================================================
// The party on a TV, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { PartyMessages } from './party.messages'

export const MESSAGES = registerCatalog(
  'i18n:party.de',
  {
    onTheTv: 'Am Fernseher öffnen',
    codeLabel: 'Code am Fernseher',
    nameLabel: 'Dein Name',
    join: 'Mitmachen',
    joining: 'Verbindung wird aufgebaut\u00a0…',
    badCode:
      'Ein Party-Code hat 8 Buchstaben und Ziffern, zum Beispiel ABCD-2345.',
    noParty:
      'Keine Party mit diesem Code. Schau dir den Code am Fernseher noch mal an.',
    unreachable:
      'Die Party ist nicht erreichbar. Prüf die Verbindung und versuch es noch mal.',
    partyFull: 'Diese Party ist voll.',
    partyOver: 'Diese Party ist vorbei.',
    tvConnected: 'Fernseher verbunden',
    tvOffline: 'Fernseher offline',
    tvBehind: 'Der Fernseher zeigt etwas anderes. Öffne dort wieder die Party.',
    reconnecting: 'Verbindet neu\u00a0…',
    nowSinging: 'Singt gerade',
    youAreOn: 'Du bist dran',
    paused: 'Pausiert',
    waitingForOk: 'Drück OK auf der Fernbedienung',
    justSung: 'Gerade gesungen',
    stageFree: 'Die Bühne ist frei',
    pause: 'Pause',
    resume: 'Weiter',
    skip: 'Überspringen',
    skipAsk: 'Diesen Song überspringen?',
    nextSong: 'Nächster Song',
    onTv: 'Auf dem Fernseher',
    onTvShort: 'Am TV:',
    layoutBoth: 'Beides',
    layoutLyrics: 'Text groß',
    layoutPitch: 'Tonhöhe groß',
    thisSongOnly: 'Nur bei diesem Song',
    keepForAll: 'Für alle Songs',
    originalSinger: 'Originalgesang',
    levelMusic: 'Musik',
    levelSinger: 'Gesang',
    singerLevel: 'Originalgesang im Verhältnis zur Musik',
    singHere: select({
      phone: 'In dieses Handy singen',
      iPad: 'In dieses iPad singen',
      tablet: 'In dieses Tablet singen',
    }),
    micJoining: 'Verbindet mit dem Fernseher',
    micOn: 'Mikrofon an',
    micNotAllowed:
      'Mercury Pitch darf das Mikrofon nicht nutzen. Erlaub es in den Einstellungen.',
    micBusy: 'Eine andere App nutzt das Mikrofon.',
    micNone: 'Kein Mikrofon gefunden.',
    micAway: 'Das Mikrofon ging aus, während du in einer anderen App warst.',
    micFailed: 'Das Mikrofon ging nicht an. Versuch es noch mal.',
    micNoTv:
      'Der Fernseher hört dieses Mikrofon nicht. Verbinde beide mit demselben WLAN.',
    upNext: 'Als Nächstes',
    noSongsWaiting: 'Keine Songs in der Warteschlange',
    addSong: 'Song hinzufügen',
    moreFor: 'Mehr zu {title}',
    playNext: 'Als Nächstes singen',
    moveUp: 'Nach oben',
    moveDown: 'Nach unten',
    remove: 'Entfernen',
    packing: 'Wird vorbereitet, {percent}\u00a0%',
    sending: 'Geht an den Fernseher, {percent}\u00a0%',
    waitingForTv: 'Wartet auf den Fernseher',
    tvIsFull: 'Der Fernseher ist voll. Er nimmt den Song, sobald Platz ist.',
    songGone: 'Nicht mehr bei deinen Songs',
    tvQuiet: 'Der Fernseher hat nicht geantwortet.',
    tvApart:
      'Der Fernseher ist in einem anderen Netz. Verbinde beide mit demselben, ohne VPN.',
    tvFenced:
      'Dieses WLAN trennt Geräte voneinander, wie viele Gast-WLANs. Versuch ein anderes.',
    tvUnreached:
      'Der Fernseher ist nicht erreichbar. Verbinde beide mit demselben WLAN, ohne VPN.',
    songBroke: 'Der Song ist unterwegs abgebrochen. Lass die App offen.',
    tryAgain: 'Noch mal',
    yourSongs: 'Deine Songs',
    exampleSongs: 'Beispiele',
    noLyrics: 'Ohne Text',
    noSongsHere: select({
      phone: 'Noch keine eigenen Songs auf diesem Handy',
      iPad: 'Noch keine eigenen Songs auf diesem iPad',
      tablet: 'Noch keine eigenen Songs auf diesem Tablet',
    }),
    songNotReady: 'Dieser Song ließ sich nicht vorbereiten.',
    queueFull:
      'Die Warteschlange ist voll. Füg deinen Song hinzu, wenn ein paar gelaufen sind.',
    guestLimit: plural({
      one: 'Du hast {n} Song in der Warteschlange. Der nächste geht, wenn er gelaufen ist.',
      other:
        'Du hast {n} Songs in der Warteschlange. Der nächste geht, wenn einer gelaufen ist.',
    }),
    duplicate: 'Dieser Song ist schon in der Warteschlange.',
    songTooBig: 'Dieser Song ist zu lang für den Fernseher.',
    noReceiver: 'Dieser Fernseher kann keine Songs von Handys empfangen.',
    tooFast: 'Zu schnell. Warte kurz und versuch es noch mal.',
    notAdded: 'Der Song wurde nicht hinzugefügt. Versuch es noch mal.',
    whoIsIn: 'Auf der Party',
    you: 'Du',
    host: 'Leitet die Party',
    away: 'Nicht da',
    endParty: 'Party beenden',
    endAsk: 'Party beenden?',
    endBody: 'Das gilt für alle, auch am Fernseher.',
    leaveParty: 'Party verlassen',
    guest: 'Gast',
    unassigned: 'Noch offen',
    youtubeVideo: 'YouTube-Video',
    privacy: 'Datenschutzhinweise (Englisch)',
  } satisfies Translation<PartyMessages>,
  { sameAsEnglish: ['pause'] },
)
