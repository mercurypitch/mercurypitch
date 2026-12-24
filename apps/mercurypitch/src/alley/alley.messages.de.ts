// ============================================================
// The alley, in German (de-DE): the rooms' doors
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The venues' names stay as they are, so a door reads "Singen · Retro
// Analog Studio".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AlleyMessages } from './alley.messages'

export const MESSAGES = registerCatalog(
  'i18n:alley.de',
  {
    // ── The welcome, on the first visit ──
    // The door, not the room: on its side the welcome has 236 px, and there
    // „Wähle einen Raum.“ breaks after „einen“.
    headline: 'Wähle eine Tür. Lass es klingen.',
    // The no-break space keeps the Ear Lab's name on one line.
    subline:
      'Heute Abend offen: Singen, Karaoke, Ear\u00a0Lab, Klavier und Gitarre.',
    offline:
      'Du bist offline. Singen kannst du trotzdem. Zum Anmelden brauchst du eine Verbindung.',

    // ── The top of the alley ──
    returnTitle: 'Räume',
    brand: 'MercuryPitch',
    doorsLabel: 'Räume',

    // ── The doors, by the room each opens ──
    ear: 'Ear Lab',
    piano: 'Klavier',
    karaoke: 'Karaoke',
    sing: 'Singen',
    guitar: 'Gitarre',

    // ── The one line under a door's name: what its room does ──
    singLine: 'Eine Live-Bühne für deine Stimme.',
    earLine: 'Cent und Millisekunden, nie Prozent.',
    pianoLine: 'Fallende Noten. Spiel mit.',
    guitarLine: 'Stimmgerät, Griffbrett und Tabulatur.',
    karaokeLine: 'Sing mit, der Songtext läuft mit.',

    // ── The card under a picked door ──
    doorTitle: '{room} · {venue}',
    doorLabel: '{room}, {venue}. {line}',
    enter: 'Eintreten',
  } satisfies Translation<AlleyMessages>,
  { sameAsEnglish: ['brand', 'ear', 'karaoke'] },
)
