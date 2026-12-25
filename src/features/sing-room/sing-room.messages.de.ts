// ============================================================
// The Sing room, in German (de-DE): the room, its chips and its sheets
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SingRoomMessages } from './sing-room.messages'

export const MESSAGES = registerCatalog('i18n:sing-room.de', {
  // ── The room at rest ──
  restTitle: 'Summ. Die\u00a0Linie\u00a0bist\u00a0du.',
  restBody: 'Das Mikrofon bleibt aus, bis du tippst.',
  singNote: 'Einen Ton singen',
  continueMelody: 'Weiter',

  // ── Before the microphone is asked for ──
  primingTitle: 'Deine Stimme als\u00a0Linie',
  primingBody:
    'Mercury Pitch hört zu, während du singst, und zeichnet deine Tonhöhe auf den Bildschirm. Nur du kannst dich hören.',
  primingContinue: 'Weiter',
  primingArt:
    'Illustration: Eine graue, gepunktete Linie erwacht zu einer farbigen Tonhöhenlinie, die nach rechts ansteigt',

  // ── The microphone refused ──
  deniedTitle:
    'Das Mikrofon ist aus, deshalb ist das eine Demo-Linie und\u00a0nicht\u00a0deine.',
  deniedBody:
    'Schalte das Mikrofon in den Einstellungen ein, dann ist es deine Linie. Auch ohne Mikrofon öffnet sich jeder Raum.',
  openSettings: 'Einstellungen öffnen',
  exploreRooms: 'Räume entdecken',
  demoChip: 'So würde deine Linie aussehen',

  // ── The line, for a screen reader ──
  traceSilent:
    'Leere Tonhöhenlinie, die auf deinen ersten Ton wartet. Das Mikrofon ist aus.',
  traceDemo:
    'Tonhöhenlinie einer Demo, vorab aufgezeichnet. Das Mikrofon ist aus.',

  // ── The coach mark, once, under the pitch pill ──
  coachTitle: 'Dein Ton',
  coachBody: 'Deine Abweichung in Cent. Tippen zeigt deine Durchgänge.',

  // ── The chips ──
  noVoice: 'Keine Stimme erkannt',
  pitchWords: select({
    in: 'auf dem Ton',
    flat: '{cents} zu tief',
    sharp: '{cents} zu hoch',
  }),
  heard: '{note}, {words}',
  pill: '{note}, {cents}. {heard}. Tippe, um deine Durchgänge zu sehen',
  keyName: select({
    major: '{key}-\u2060Dur',
    'natural-minor': '{key}-\u2060Moll (natürlich)',
    'harmonic-minor': '{key}-\u2060Moll (harmonisch)',
    'melodic-minor': '{key}-\u2060Moll (melodisch)',
    dorian: '{key}-\u2060Dorisch',
    phrygian: '{key}-\u2060Phrygisch',
    lydian: '{key}-\u2060Lydisch',
    mixolydian: '{key}-\u2060Mixolydisch',
    locrian: '{key}-\u2060Lokrisch',
    'pentatonic-major': '{key}-\u2060Dur-Pentatonik',
    'pentatonic-minor': '{key}-\u2060Moll-Pentatonik',
    blues: '{key}-\u2060Blues',
    chromatic: '{key} chromatisch',
  }),
  ownScale: '{key} {scale}',
  keyChip: 'Tonart: {key}. Zum Ändern tippen',
  // With the microphone named: `Hört zu` alone is an order to more than one
  // person.
  listening: 'Mikrofon an',
  paused: 'Pausiert',
  micOff: 'Mikrofon aus',
  micListening: 'Mikrofon an. Zum Stummschalten tippen',
  micOffListen: 'Mikrofon aus. Zum Einschalten tippen',
  micOffStart: 'Mikrofon aus. Tippe, um einen Ton zu singen',
  songChip: 'Melodie: {song}. Tippe, um zu sehen, was du damit tun kannst',

  // ── The melody's sheet, from its chip ──
  songSheet: 'Die geladene Melodie',
  theMelody: 'Die Melodie',
  pickSong: 'Song wählen',
  playAgain: 'Noch mal abspielen',
  changeSong: 'Song wechseln',
  removeSong: 'Entfernen',

  // ── The room's sheet, from the room's name at the top ──
  pickerSheet: 'Wähle deinen Sing-Raum',
  pickerTitle: 'Dein Raum',
  pickerCaption:
    'Der Raum ist das Foto hinter deiner Linie. Deine Wahl bleibt auf diesem Gerät.',
  picked: '{room} gewählt.',
  glassTip: 'Wie viel vom Raum hinter der Linie zu sehen ist',
  glass: 'Wie viel vom Raum zu sehen ist',
  glassStop: select({
    focused: 'Dezent',
    soft: 'Sanft',
    clear: 'Klar',
    open: 'Offen',
  }),
  glassValue: '{stop} · {percent}\u00a0% vom Raum zu sehen',
  glassNote:
    'Macht die Schleier über dem Foto dünner. Die Linie, die du singst, bleibt so hell wie vorher.',
} satisfies Translation<SingRoomMessages>)
