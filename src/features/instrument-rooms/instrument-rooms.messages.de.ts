// ============================================================
// The Piano and Guitar rooms, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { InstrumentRoomsMessages } from './instrument-rooms.messages'

export const MESSAGES = registerCatalog(
  'i18n:instrument-rooms.de',
  {
    // ── The door ──
    piano: 'Klavier',
    guitar: 'Gitarre',
    pianoPromise:
      'Öffne einen Song und spiel mit, während die Noten fallen. Mit einer Hand oder mit beiden.',
    guitarPromise:
      'Öffne eine Tabulatur und spiel sie Takt für Takt. Der Raum hört zu und markiert, was du getroffen hast.',
    pianoReads: select({
      keys: 'Erfasst: die Tasten hier oder dein Klavier über das Mikrofon.',
      cable:
        'Erfasst: die Tasten hier, deine eigenen am Kabel oder dein Klavier über das Mikrofon.',
    }),
    guitarReads: 'Erfasst: deine Gitarre über das Mikrofon.',
    sends: select({
      phone: 'Sendet: nichts. Die Datei bleibt auf dem Handy.',
      iPad: 'Sendet: nichts. Die Datei bleibt auf dem iPad.',
      tablet: 'Sendet: nichts. Die Datei bleibt auf dem Tablet.',
    }),
    pickSong: 'Song wählen',
    carryOnWith: 'Weiter mit „{song}“, Takt {bar}',

    // ── The songs ──
    songs: 'Songs',
    carryOn: 'Weitermachen',
    inTheRoom: 'Im Raum',
    yourFiles: 'Deine Dateien',
    openFile: 'Datei öffnen',
    guitarFiles: 'Eine Guitar-Pro-Datei',
    pianoFiles: 'Eine MIDI- oder Guitar-Pro-Datei',
    leftAt: '{part}, Takt {bar} von {bars}',
    bars: plural({ one: '{n} Takt', other: '{n} Takte' }),
    partsAdded: plural({
      one: '{n} Spur, hinzugefügt am {date}',
      other: '{n} Spuren, hinzugefügt am {date}',
    }),
    moreFor: 'Mehr zu „{song}“',
    remove: 'Aus dem Raum entfernen',

    // ── Reading a file ──
    reading: '„{file}“ wird gelesen',
    found: '{parts}, {bars}',
    parts: plural({ one: '{n} Spur', other: '{n} Spuren' }),
    stayedShut: '„{file}“ ließ sich nicht öffnen',
    whatItIs: select({
      midi: 'Es ist eine MIDI-Datei. Darin stehen keine Saiten und Bünde.',
      musicxml: 'Es ist eine MusicXML-Datei.',
      other: 'Diese Art von Datei liest der Raum nicht.',
      'no-notes': 'Es stehen keine Noten darin.',
      'no-strings': 'Keine der Spuren ist für Saiten geschrieben.',
      damaged:
        'Die Datei bricht mittendrin ab. Vielleicht ist da etwas beschädigt.',
      'too-slow': 'Das Lesen hat zu lange gedauert.',
      'too-big': 'Die Datei ist größer als jeder Song, den dieser Raum kennt.',
    }),
    guitarOpens:
      'Dieser Raum öffnet Guitar-Pro-Dateien (.gp, .gp3, .gp4, .gp5 und .gpx).',
    pianoOpens:
      'Dieser Raum öffnet MIDI-Dateien (.mid) und Guitar-Pro-Dateien (.gp, .gp3, .gp4, .gp5 und .gpx).',
    cancel: 'Abbrechen',
    pickAnother: 'Andere wählen',
    notKept:
      'Kein Platz mehr, um „{song}“ zu behalten. Jetzt läuft der Song, danach ist er weg.',

    // ── Which part, which hands ──
    whichPart: 'Welche Spur von „{song}“?',
    partLine: '{tuning}, {notes}',
    partCapo: '{tuning}, Kapodaster im Bund {fret}, {notes}',
    notes: plural({ one: '{n} Note', other: '{n} Noten' }),
    underneath: 'Läuft darunter mit',
    hearPart: 'Spur „{part}“ hören',
    play: 'Spielen',
    playPart: 'Spur „{part}“ spielen',
    whichHands: 'Welche Hand?',
    left: 'Links',
    both: 'Beide',
    right: 'Rechts',
    leftHand: 'Linke Hand',
    bothHands: 'Beide Hände',
    rightHand: 'Rechte Hand',
    handLine: '{part}, {notes}',

    // ── The stage ──
    barOf: 'Takt {bar} von {bars}',
    landed: plural({ one: '{n} getroffen', other: '{n} getroffen' }),
    songAndPart: '{song} · {part}',
    chipToSongs: '{songAndPart}. Tippen, um einen anderen Song zu wählen',
    options: 'Raumoptionen',
    pause: 'Pause',
    stop: 'Stoppen und die Runde ansehen',
    speed: select({
      '1': 'Tempo, wie notiert',
      '0.75': 'Tempo, drei Viertel',
      '0.5': 'Tempo, halb',
    }),
    noteNames: 'Notennamen',
    octaveDown: 'Eine Oktave hinab',
    octaveUp: 'Eine Oktave hinauf',
    keyRange: '{from} bis {to}',
    keys: 'Klaviertasten',
    noSound: 'Es kam kein Ton. Versuch es noch mal.',
    stopListening: 'Nicht mehr zuhören',
    listen: 'Mir beim Spielen zuhören',
    speaker: select({
      drums: 'Lautsprecher: nur Schlagzeug',
      none: 'Lautsprecher: aus',
    }),
    notListening: 'Der Raum hört nicht zu.',
    micBusy: 'Das Mikrofon wird gerade anderswo benutzt.',
    guitarStill: 'Der Song läuft, markiert wird nichts.',
    pianoStill: 'Spiel auf den Tasten unten, die markieren weiter.',
    settings: 'Einstellungen',
    followsOnly: select({
      hands: 'Das Mikrofon folgt immer nur einer Hand.',
      part: 'Hier überlappen sich zu viele Töne für das Mikrofon.',
    }),
    turnIt: 'Quer gehalten füllt der Hals den Bildschirm.',

    // ── Paused ──
    pausedAt: 'Pause bei Takt {bar}',
    backTo: 'Zurück zu Takt {bar}',
    playFrom: 'Ab Takt {bar} spielen',
    fromTheTop: 'Noch mal von vorn',

    // ── After a run ──
    ofAsked: '{landed} von {asked}',
    notesLanded: select({
      '1': 'Töne getroffen',
      '0.75': 'Töne getroffen, bei drei Viertel des Tempos',
      '0.5': 'Töne getroffen, bei halbem Tempo',
    }),
    since: '{by} gegenüber deiner Runde vom {date}',
    sameAs: 'Genauso viele wie in deiner Runde vom {date}',
    sinceAt: select({
      '1': '{by} gegenüber deiner Runde vom {date}, bei vollem Tempo',
      '0.75':
        '{by} gegenüber deiner Runde vom {date}, bei drei Viertel des Tempos',
      '0.5': '{by} gegenüber deiner Runde vom {date}, bei halbem Tempo',
    }),
    caught: 'Bei Takt {bar} hat es gehakt',
    caughtCount: '{landed} von {asked} Tönen',
    cleanest: 'Am saubersten: Takt {from} bis {to}',
    allOf: 'alle {n}',
    playBar: 'Takt {bar} spielen',
    playAgain: 'Alles noch mal spielen',
    addHand: select({
      left: 'Linke Hand dazunehmen',
      right: 'Rechte Hand dazunehmen',
    }),
    nothingMarked: 'Nichts wurde markiert',
    pianoUnmarked: select({
      heard:
        'Keine Taste wurde gedrückt, und kein Ton hat das Mikrofon erreicht.',
      shut: 'Keine Taste wurde gedrückt, weder hier noch auf einem Keyboard.',
    }),
    guitarUnmarked: select({
      heard: 'Kein Ton hat das Mikrofon erreicht.',
      shut: 'Der Raum hat nicht zugehört.',
    }),

    // ── The options ──
    practice: 'Üben',
    songSpeed: 'Tempo',
    hearMine: 'Meine Spur hören',
    onlyInEars: 'Nur mit Kopfhörern, solange der Raum zuhört',
    hands: 'Hände',
    part: 'Spur',
    change: 'Ändern',
    cable: 'Keyboard am Kabel',
    connect: 'Verbinden',
    pickerSheet: 'Wähle den Raum',
    yourRoom: 'Dein Raum',
    pickerCaption: 'Der Raum ist das Bild hinter deinen Songs.',
    picked: '{room} gewählt.',
  } satisfies Translation<InstrumentRoomsMessages>,
  { sameAsEnglish: ['songs', 'pause'] },
)
