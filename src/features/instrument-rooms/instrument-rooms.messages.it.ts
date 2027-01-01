// ============================================================
// The Piano and Guitar rooms of the phone app, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// song is `il brano` in both rooms, a run `la sessione`, and a note that was
// played, the right one and in time, is `giusta`. No article leans on a date
// or on a bar's number, so a date stands in parentheses and the bars are
// `battuta 12`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { InstrumentRoomsMessages } from './instrument-rooms.messages'

export const MESSAGES = registerCatalog(
  'i18n:instrument-rooms.it',
  {
    // ── The door ──
    piano: 'Piano',
    guitar: 'Chitarra',
    pianoPromise:
      'Apri un brano e suonalo mentre le note scendono. Con una mano o con\u00a0due.',
    guitarPromise:
      'Apri una tablatura e suonala battuta per battuta. La stanza ascolta e conta le note\u00a0giuste.',
    // Whole sentences: `Segue: …` would have no subject. `via cavo`, since
    // `collegata con un cavo` takes a third row on a phone 360 px wide.
    pianoReads: select({
      keys: 'La stanza segue i tasti sullo schermo oppure, dal microfono, il tuo\u00a0piano.',
      cable:
        'La stanza segue i tasti sullo schermo, la tua tastiera via cavo o, dal microfono, il tuo\u00a0piano.',
    }),
    guitarReads: 'La stanza segue la tua chitarra dal\u00a0microfono.',
    sends: select({
      phone: 'Non viene inviato niente. Il file resta sul\u00a0telefono.',
      iPad: 'Non viene inviato niente. Il file resta\u00a0sull’iPad.',
      tablet: 'Non viene inviato niente. Il file resta sul\u00a0tablet.',
    }),
    pickSong: 'Scegli un brano',
    carryOnWith: 'Riprendi “{song}”, battuta\u00a0{bar}',

    // ── The songs: a sheet with three groups ──
    songs: 'Brani',
    carryOn: 'Riprendi',
    inTheRoom: 'Nella stanza',
    yourFiles: 'I tuoi file',
    openFile: 'Apri un file',
    guitarFiles: 'Un file Guitar\u00a0Pro',
    pianoFiles: 'Un file MIDI o Guitar\u00a0Pro',
    leftAt: '{part}, battuta {bar} di\u00a0{bars}',
    bars: plural({
      one: '{n}\u00a0battuta',
      many: '{n}\u00a0di battute',
      other: '{n}\u00a0battute',
    }),
    // The tracks came with the file that day, so the participle is theirs.
    partsAdded: plural({
      one: '{n}\u00a0traccia · aggiunta: {date}',
      many: '{n}\u00a0di tracce · aggiunte: {date}',
      other: '{n}\u00a0tracce · aggiunte: {date}',
    }),
    moreFor: 'Altre opzioni per “{song}”',
    remove: 'Rimuovi dalla stanza',

    // ── Reading a file: a card over the room ──
    reading: 'Lettura di “{file}”',
    found: '{parts}, {bars}',
    parts: plural({
      one: '{n}\u00a0traccia',
      many: '{n}\u00a0di tracce',
      other: '{n}\u00a0tracce',
    }),
    stayedShut: '“{file}” non si è\u00a0aperto',
    whatItIs: select({
      midi: 'È un file MIDI, che non indica né corde né\u00a0tasti.',
      musicxml: 'È un file MusicXML.',
      other: 'Questo tipo di file non si può aprire\u00a0qui.',
      'no-notes': 'Non contiene nessuna\u00a0nota.',
      'no-strings': 'Nessuna delle sue tracce indica le corde da\u00a0suonare.',
      damaged: 'Il file è incompleto. Forse è danneggiato.',
      'too-slow': 'La lettura del file ha richiesto troppo\u00a0tempo.',
      'too-big': 'Il file è troppo grande per questa\u00a0stanza.',
    }),
    guitarOpens:
      'Questa stanza apre i file Guitar\u00a0Pro (.gp, .gp3, .gp4, .gp5 e\u00a0.gpx).',
    pianoOpens:
      'Questa stanza apre i file MIDI (.mid) e Guitar\u00a0Pro (.gp, .gp3, .gp4, .gp5 e\u00a0.gpx).',
    cancel: 'Annulla',
    pickAnother: 'Scegline un altro',
    notKept:
      'Non c’è più spazio per conservare il brano “{song}”. Puoi suonarlo ora, ma poi non ci sarà\u00a0più.',

    // ── Which part, which hands: a sheet before a song ──
    whichPart: 'Quale traccia di “{song}”?',
    partLine: '{tuning}, {notes}',
    partCapo: '{tuning}, capotasto al tasto\u00a0{fret}, {notes}',
    notes: plural({
      one: '{n}\u00a0nota',
      many: '{n}\u00a0di note',
      other: '{n}\u00a0note',
    }),
    underneath: 'Accompagnamento',
    // An order to the room. `Ascolta` would be a tap that plays the part.
    hearPart: 'Fai sentire “{part}”',
    play: 'Suona',
    playPart: 'Suona la traccia “{part}”',
    whichHands: 'Quali mani?',
    // `Unite` as a piano teacher says `a mani unite`: `Entrambe` would push
    // the octave's last arrow off the screen.
    left: 'Sinistra',
    both: 'Unite',
    right: 'Destra',
    leftHand: 'Mano sinistra',
    bothHands: 'Entrambe le mani',
    rightHand: 'Mano destra',
    bass: 'Basso',
    drums: 'Batteria',
    handLine: '{part}, {notes}',

    // ── The stage ──
    barOf: 'Battuta {bar} di\u00a0{bars}',
    landed: plural({
      one: '{n}\u00a0nota giusta',
      many: '{n}\u00a0di note giuste',
      other: '{n}\u00a0note giuste',
    }),
    songAndPart: '{song} · {part}',
    chipToSongs: '{songAndPart}. Tocca per scegliere un altro brano',
    options: 'Opzioni della stanza',
    pause: 'Pausa',
    // `Il risultato` is an ear's reading, so not here.
    stop: 'Interrompi e guarda com’è andata',
    speed: select({
      '1': 'Velocità originale',
      '0.75': 'Tre quarti della velocità originale',
      '0.5': 'Metà della velocità originale',
    }),
    noteNames: 'Nomi delle note',
    octaveDown: 'Un’ottava più giù',
    octaveUp: 'Un’ottava più su',
    // With a hyphen, not `da C4 a C5`: the row has no room for more.
    keyRange: '{from}-\u2060{to}',
    keys: 'Tasti del piano',
    noSound: 'Non è uscito nessun suono. Fai ripartire il\u00a0brano.',
    stopListening: 'Spegni il microfono',
    listen: 'Accendi il microfono',
    // Beside a phone's loudspeaker `batteria` is its battery.
    speaker: select({
      drums: 'Altoparlante: percussioni',
      none: 'Altoparlante: spento',
    }),
    notListening: 'La stanza non ascolta.',
    micBusy: 'Il microfono è in uso in un’altra\u00a0app.',
    guitarStill: 'Il brano continua, ma nessuna nota viene\u00a0contata.',
    // The keys stand over this line, whichever way the phone is held: no
    // `qui sotto`.
    pianoStill:
      'Se suoni i tasti sullo schermo, le tue note contano lo\u00a0stesso.',
    settings: 'Impostazioni',
    followsOnly: select({
      hands: 'Il microfono segue una mano alla\u00a0volta.',
      part: 'Qui si sovrappongono troppe note: il microfono non riesce a\u00a0seguirle.',
    }),

    // ── Paused: a plate over the stage ──
    pausedAt: 'In pausa a battuta\u00a0{bar}',
    backTo: 'Torna a battuta\u00a0{bar}',
    playFrom: 'Suona da battuta\u00a0{bar}',
    fromTheTop: 'Ricomincia dall’inizio',

    // ── After a run ──
    ofAsked: '{landed} su\u00a0{asked}',
    notesLanded: select({
      '1': 'note giuste',
      '0.75': 'note giuste, a tre quarti della velocità\u00a0originale',
      '0.5': 'note giuste, a metà della velocità\u00a0originale',
    }),
    since: '{by} rispetto alla tua sessione ({date})',
    sameAs: 'Come nella tua sessione ({date})',
    // The speed is that earlier run's, so it stands beside `sessione`.
    // `A tutta velocità` would be as fast as one can.
    sinceAt: select({
      '1': '{by} rispetto alla tua sessione a velocità originale ({date})',
      '0.75':
        '{by} rispetto alla tua sessione a tre quarti della velocità originale ({date})',
      '0.5':
        '{by} rispetto alla tua sessione a metà della velocità originale ({date})',
    }),
    caught: 'La più ostica: battuta\u00a0{bar}',
    caughtCount: 'Giuste: {landed} su\u00a0{asked}',
    cleanest: 'Le più pulite: battute {from}-\u2060{to}',
    // All of them, as the row above it counts. `Tutte e {n}` would be of the
    // bars.
    allOf: 'Giuste: {n} su\u00a0{n}',
    playBar: 'Suona la battuta\u00a0{bar}',
    playAgain: 'Ricomincia',
    addHand: select({
      left: 'Aggiungi la mano sinistra',
      right: 'Aggiungi la mano destra',
    }),
    nothingMarked: 'Nessuna nota\u00a0contata',
    pianoUnmarked: select({
      heard:
        'Nessun tasto è stato premuto e nessuna nota è arrivata al\u00a0microfono.',
      shut: 'Nessun tasto è stato premuto, né qui né su una\u00a0tastiera.',
    }),
    guitarUnmarked: select({
      heard: 'Nessuna nota è arrivata al\u00a0microfono.',
      shut: 'La stanza non stava\u00a0ascoltando.',
    }),

    // ── The options: a sheet behind the gear ──
    practice: 'Allenamento',
    songSpeed: 'Velocità',
    hearMine: 'Fai sentire la mia traccia',
    onlyInEars: 'Solo in cuffia, mentre la stanza\u00a0ascolta',
    hands: 'Mani',
    part: 'Traccia',
    change: 'Cambia',
    // Not `collegata con un cavo`: the button beside it says `Collega`.
    cable: 'Tastiera via cavo',
    connect: 'Collega',
    pickerSheet: 'Scegli la stanza',
    yourRoom: 'La tua stanza',
    pickerCaption: 'La stanza è la fotografia dietro i tuoi\u00a0brani.',
    picked: 'Stanza scelta: {room}.',
  } satisfies Translation<InstrumentRoomsMessages>,
  { sameAsEnglish: ['piano'] },
)
