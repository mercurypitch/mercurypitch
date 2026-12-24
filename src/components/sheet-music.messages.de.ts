// ============================================================
// The sheet view, in German (de-DE): a song as standard notation
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// score here is `die Noten`, the staff `das Notensystem`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SheetMusicMessages } from './sheet-music.messages'

export const MESSAGES = registerCatalog('i18n:sheet-music.de', {
  // ── The heading ──
  kicker: 'Noten live · {key}',
  // As the Sing room's key chip has them (sing-room.messages.de.ts).
  keyName: select({
    major: '{key}-\u2060Dur',
    minor: '{key}-\u2060Moll',
    'natural-minor': '{key}-\u2060Moll (natürlich)',
    'harmonic-minor': '{key}-\u2060Moll (harmonisch)',
    'melodic-minor': '{key}-\u2060Moll (melodisch)',
    dorian: '{key}-\u2060Dorisch',
    phrygian: '{key}-\u2060Phrygisch',
    lydian: '{key}-\u2060Lydisch',
    mixolydian: '{key}-\u2060Mixolydisch',
    locrian: '{key}-\u2060Lokrisch',
    pentatonic: '{key}-\u2060Pentatonik',
    'pentatonic-major': '{key}-\u2060Dur-Pentatonik',
    'pentatonic-minor': '{key}-\u2060Moll-Pentatonik',
    blues: '{key}-\u2060Blues',
    chromatic: '{key} chromatisch',
  }),
  ownScale: '{key} {scale}',

  // ── What a click does, small, at the right of the heading ──
  following: 'Die Noten folgen der Wiedergabe',
  clickToSeek: 'Auf die Noten tippen, um dorthin zu springen',
  clickToAdd: 'Zum Hinzufügen tippen · zum Entfernen Rechtsklick',
  clickToScrub: 'Auf einen Takt tippen, um hinzuspringen · zum Spulen ziehen',

  // ── The two ways a click works in Compose, side by side ──
  pointerMode: 'Modus des Zeigers in den Noten',
  edit: 'Bearbeiten',
  editTip: 'Bearbeiten: Tippe auf das Notensystem, um Noten hinzuzufügen',
  scrub: 'Spulen',
  scrubTip:
    'Spulen: Tippe auf das Notensystem oder zieh darüber, um an eine andere Stelle zu kommen',

  // ── In the place of the staff: a line, and a smaller one under it ──
  empty: 'Noch keine Melodie',
  emptyHow:
    'Lade eine Melodie oder schreib eine in „Komponieren“, dann stehen hier ihre Noten.',
  preparing: 'Noten werden vorbereitet',
  preparingFont:
    'Zuerst wird die Schriftart für die Noten geladen, dann werden sie gezeichnet.',
  unavailable: 'Noten nicht verfügbar',
  fontFailed:
    'Die Schriftart für die Noten konnte nicht geladen werden. Öffne diese Ansicht neu, um es noch mal zu versuchen.',
  notDrawn: 'Die Noten konnten nicht gezeichnet werden.',
} satisfies Translation<SheetMusicMessages>)
