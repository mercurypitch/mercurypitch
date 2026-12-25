// ============================================================
// The Piano and Guitar rooms, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { InstrumentRoomsMessages } from './instrument-rooms.messages'

export const MESSAGES = registerCatalog(
  'i18n:instrument-rooms.es',
  {
    // ── The door ──
    piano: 'Piano',
    guitar: 'Guitarra',
    pianoPromise:
      'Abre una canción y tócala mientras caen las notas. Con una mano o con las dos.',
    guitarPromise:
      'Abre una tablatura y tócala compás a compás. La sala escucha y marca las notas logradas.',
    pianoReads: select({
      keys: 'Capta: las teclas de aquí o tu piano, por el micrófono.',
      cable:
        'Capta: las teclas de aquí, las tuyas por cable o tu piano, por el micrófono.',
    }),
    guitarReads: 'Capta: tu guitarra, por el micrófono.',
    sends: select({
      phone: 'Envía: nada. El archivo se queda en el teléfono.',
      iPad: 'Envía: nada. El archivo se queda en el iPad.',
      tablet: 'Envía: nada. El archivo se queda en la tableta.',
    }),
    pickSong: 'Elegir canción',
    carryOnWith: 'Seguir con «{song}», compás {bar}',

    // ── The songs ──
    songs: 'Canciones',
    carryOn: 'Seguir',
    inTheRoom: 'En la sala',
    yourFiles: 'Tus archivos',
    openFile: 'Abrir un archivo',
    guitarFiles: 'Un archivo de Guitar Pro',
    pianoFiles: 'Un archivo MIDI o de Guitar Pro',
    leftAt: '{part}, compás {bar} de {bars}',
    bars: plural({
      one: '{n} compás',
      many: '{n} de compases',
      other: '{n} compases',
    }),
    partsAdded: plural({
      one: '{n} pista, desde el {date}',
      many: '{n} de pistas, desde el {date}',
      other: '{n} pistas, desde el {date}',
    }),
    moreFor: 'Más de «{song}»',
    remove: 'Quitar de la sala',

    // ── Reading a file ──
    reading: 'Leyendo «{file}»',
    found: '{parts}, {bars}',
    parts: plural({
      one: '{n} pista',
      many: '{n} de pistas',
      other: '{n} pistas',
    }),
    stayedShut: 'No se ha podido abrir «{file}»',
    whatItIs: select({
      midi: 'Es un archivo MIDI, que no indica cuerdas ni trastes.',
      musicxml: 'Es un archivo MusicXML.',
      other: 'Esta sala no lee este tipo de archivo.',
      'no-notes': 'No contiene ninguna nota.',
      'no-strings': 'Ninguna de sus pistas está escrita para cuerdas.',
      damaged: 'Se corta a la mitad. Puede que el archivo esté dañado.',
      'too-slow': 'Ha tardado demasiado en leerse.',
      'too-big': 'Es más grande que cualquier canción que conozca esta sala.',
    }),
    guitarOpens:
      'Esta sala abre archivos de Guitar Pro (.gp, .gp3, .gp4, .gp5 y .gpx).',
    pianoOpens:
      'Esta sala abre archivos MIDI (.mid) y de Guitar Pro (.gp, .gp3, .gp4, .gp5 y .gpx).',
    cancel: 'Cancelar',
    pickAnother: 'Elegir otro',
    notKept:
      'No queda espacio para guardar «{song}». Ahora suena y después desaparece.',

    // ── Which part, which hands ──
    whichPart: '¿Qué pista de «{song}»?',
    partLine: '{tuning}, {notes}',
    partCapo: '{tuning}, cejilla en el traste {fret}, {notes}',
    notes: plural({
      one: '{n} nota',
      many: '{n} de notas',
      other: '{n} notas',
    }),
    underneath: 'Suena de fondo',
    hearPart: 'Oír la pista «{part}»',
    play: 'Tocar',
    playPart: 'Tocar la pista «{part}»',
    whichHands: '¿Con qué manos?',
    left: 'Izq.',
    both: 'Ambas',
    right: 'Dcha.',
    leftHand: 'Mano izquierda',
    bothHands: 'Ambas manos',
    rightHand: 'Mano derecha',
    handLine: '{part}, {notes}',

    // ── The stage ──
    barOf: 'Compás {bar} de {bars}',
    landed: plural({
      one: '{n} lograda',
      many: '{n} logradas',
      other: '{n} logradas',
    }),
    songAndPart: '{song} · {part}',
    chipToSongs: '{songAndPart}. Toca para elegir otra canción',
    options: 'Opciones de la sala',
    pause: 'Pausar',
    stop: 'Parar y ver la ronda',
    speed: select({
      '1': 'Velocidad, como está escrita',
      '0.75': 'Velocidad, tres cuartos',
      '0.5': 'Velocidad, la mitad',
    }),
    noteNames: 'Nombres de las notas',
    octaveDown: 'Una octava abajo',
    octaveUp: 'Una octava arriba',
    keyRange: '{from} a {to}',
    keys: 'Teclas del piano',
    noSound: 'No ha salido ningún sonido. Inténtalo otra vez.',
    stopListening: 'Dejar de escuchar',
    listen: 'Escuchar lo que toco',
    speaker: select({
      drums: 'Altavoz: solo batería',
      none: 'Altavoz: apagado',
    }),
    notListening: 'La sala no escucha.',
    micBusy: 'El micrófono se está usando en otro sitio.',
    guitarStill: 'La canción suena y no se marca nada.',
    pianoStill: 'Toca las teclas de abajo: esas sí marcan.',
    settings: 'Ajustes',
    followsOnly: select({
      hands: 'El micrófono sigue una sola mano a la vez.',
      part: 'Aquí se solapan demasiadas notas para el micrófono.',
    }),
    turnIt: 'En horizontal, el mástil llena la pantalla.',

    // ── Paused ──
    pausedAt: 'En pausa, compás {bar}',
    backTo: 'Volver al compás {bar}',
    playFrom: 'Tocar desde el {bar}',
    fromTheTop: 'Empezar desde el principio',

    // ── After a run ──
    ofAsked: '{landed} de {asked}',
    notesLanded: select({
      '1': 'notas logradas',
      '0.75': 'notas logradas, a tres cuartos de velocidad',
      '0.5': 'notas logradas, a media velocidad',
    }),
    since: '{by} respecto a tu ronda del {date}',
    sameAs: 'Las mismas que en tu ronda del {date}',
    sinceAt: select({
      '1': '{by} respecto a tu ronda del {date}, a velocidad completa',
      '0.75':
        '{by} respecto a tu ronda del {date}, a tres cuartos de velocidad',
      '0.5': '{by} respecto a tu ronda del {date}, a media velocidad',
    }),
    caught: 'El compás {bar} se te resistió',
    caughtCount: '{landed} de {asked} notas',
    cleanest: 'Lo más limpio: compases {from} a {to}',
    allOf: 'las {n}',
    playBar: 'Tocar el compás {bar}',
    playAgain: 'Tocar todo otra vez',
    addHand: select({
      left: 'Añadir la mano izquierda',
      right: 'Añadir la mano derecha',
    }),
    nothingMarked: 'No se ha marcado nada',
    pianoUnmarked: select({
      heard:
        'No se ha pulsado ninguna tecla ni ha llegado ninguna nota al micrófono.',
      shut: 'No se ha pulsado ninguna tecla, ni aquí ni en un teclado.',
    }),
    guitarUnmarked: select({
      heard: 'Ninguna nota ha llegado al micrófono.',
      shut: 'La sala no estaba escuchando.',
    }),

    // ── The options ──
    practice: 'Práctica',
    songSpeed: 'Velocidad',
    hearMine: 'Oír mi pista',
    onlyInEars: 'Solo con auriculares, mientras la sala escucha',
    hands: 'Manos',
    part: 'Pista',
    change: 'Cambiar',
    cable: 'Teclado por cable',
    connect: 'Conectar',
    pickerSheet: 'Elige la sala',
    yourRoom: 'Tu sala',
    pickerCaption: 'La sala es la imagen que hay detrás de tus canciones.',
    picked: 'Has elegido {room}.',
  } satisfies Translation<InstrumentRoomsMessages>,
  { sameAsEnglish: ['piano'] },
)
