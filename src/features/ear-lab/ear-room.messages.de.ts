// ============================================================
// The Ear Lab room's settings, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The four steps of the visibility are the Sing room's words, for the same
// slider, which German names with a sentence instead of a noun.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarRoomMessages } from './ear-room.messages'

export const MESSAGES = registerCatalog('i18n:ear-room.de', {
  // ── The panel's head ──
  roomKicker: 'Raum',
  roomTitle: 'Raum wählen',
  close: 'Schließen',
  roomNote:
    'Der Raum ist nur fürs Auge. Er ändert nie einen Ton oder einen Messwert, und deine Wahl bleibt auf diesem Gerät.',

  // ── How much of the room shows ──
  glassName: 'Wie viel vom Raum zu sehen ist',
  glassTitle: 'Wie viel vom Raum zu sehen ist',
  glass: select({
    focused: 'Dezent',
    soft: 'Sanft',
    clear: 'Klar',
    open: 'Offen',
  }),
  glassValue: '{stop} · {percent} vom Raum zu sehen',

  // ── How loud the drills play ──
  volumeName: 'Lautstärke der Übungen',
  volumeTitle:
    'Wie laut die Übungen klingen, zusätzlich zur Lautstärke der App',

  // ── The pace between trials ──
  pace: 'Zwischen den Fragen',
  holdName: 'Pause nach der Lösung',
  holdTitle:
    'Wie lange die Lösung stehen bleibt, bevor die nächste Frage kommt',
  paceNote:
    'Eingeschaltet folgt die nächste Frage nach der Pause von selbst; ausgeschaltet bleibt jede Übung bei der Lösung stehen, bis du auf „Weiter“ tippst. Es ist derselbe Schalter wie in der Leiste jeder Übung.',

  // ── The click The Grid plays ──
  gridClick: 'Der Klick im Raster',
  click: select({ wood: 'Holz', tick: 'Tick', soft: 'Weich' }),
  clickNote: select({
    wood: 'ein Holzblock mit rundem Klang, angenehm im Kopfhörer',
    tick: 'hell und spitz',
    soft: 'tief und sanft',
  }),
  clicksNote:
    'Alle Töne der Werkbank und die Klicks im Raster folgen der Lautstärke der Übungen, zusätzlich zur Lautstärke der App. Wählst du einen Klick, hörst du ihn einmal.',

  // ── Why there is no percent here ──
  rulersScore:
    'Übungen, die sich anpassen, halten dich dauerhaft bei etwa 75\u00a0% richtigen Antworten, also kann ein solches Ergebnis nie zeigen, dass du besser wirst. Das Ear Lab zeigt dir Schwellen in echten Einheiten (Cent, Millisekunden, Töne), die immer weiter sinken, und Wertungen, die an Fragen mit fester Schwierigkeit immer weiter steigen.',
  rulersSeal:
    'Die Kalibrierung misst dein Gehör neu, nach einem versiegelten Ablauf. Die Marken im Glas sind erarbeitet, nicht geschätzt; das Üben zeichnet immer nur die schwächere Linie darüber.',
} satisfies Translation<EarRoomMessages>)
