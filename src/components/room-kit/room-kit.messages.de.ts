// ============================================================
// The room kit, in German (de-DE): the mic, a result, the level, a stop
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { RoomKitMessages } from './room-kit.messages'

export const MESSAGES = registerCatalog(
  'i18n:room-kit.de',
  {
    // ── The mic, by its name to a screen reader ──
    micWait: 'Warte, bis du dran bist. Zum Stoppen tippen',
    // With the microphone named: `Hört zu` alone is an order to more than
    // one person, and so is `Wartet`.
    micListening: 'Das Mikrofon hört zu. Zum Stoppen tippen',
    micResult: 'Gleich kommt dein Ergebnis. Zum Stoppen tippen',
    micOff: 'Mikrofon aus',
    micOpening: 'Mikrofon wird geöffnet',
    micSettle: 'Das Mikrofon wartet auf deinen Ton. Zum Stoppen tippen',

    // ── The chip over the stage ──
    yourTurn: 'Du bist dran',

    // ── A result: the same again, or out of the room ──
    again: 'Noch mal',
    done: 'Fertig',

    // ── The mic would not open ──
    micFailed:
      'Das Mikrofon konnte nicht geöffnet werden. Prüfe, ob eine andere App es benutzt, und versuch es noch mal.',
    micRefused:
      'Merc braucht das Mikrofon, um dich zu hören. Erlaube es in den Einstellungen und versuch es noch mal.',
    micRefusedSettings:
      'Merc braucht das Mikrofon, um dich zu hören. Erlaube es in den Einstellungen.',
    openSettings: 'Einstellungen öffnen',
    tryAgain: 'Noch mal versuchen',

    // ── The level: a pill in the bar, and the sheet it opens ──
    levelPill: 'Level: {level}',
    level: 'Level',
    levelLineApp: 'Deine anderen Übungen nutzen dieses Level auch.',
    levelLine:
      'Das ist das „Level der Genauigkeit“ aus den Einstellungen. Es gilt auch für deine anderen Übungen.',
    close: 'Schließen',
    // The plural: `das Level`, `die Level`.
    levels: 'Level',

    // ── A room as a stop of the Warm-up ──
    skipStop: 'Stopp auslassen',
    backToWarmUp: 'Zurück zum Einsingen',
    stopOf: plural({
      one: '{name} {index} von {n}',
      other: '{name} {index} von {n}',
    }),
  } satisfies Translation<RoomKitMessages>,
  { sameAsEnglish: ['levelPill', 'level'] },
)
