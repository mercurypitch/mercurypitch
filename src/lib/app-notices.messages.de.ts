// ============================================================
// The app's notices, in German (de-DE): the sound, the mic, what is saved
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// `Tippe` is for a finger and for a mouse.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { AppNoticesMessages } from './app-notices.messages'

export const MESSAGES = registerCatalog('i18n:app-notices.de', {
  // ── The sound and the mic ──
  audioBlocked:
    'Der Ton ist blockiert. Tippe irgendwohin, um ihn einzuschalten',
  audioInterrupted:
    'Der Ton wurde unterbrochen. Tippe irgendwohin, dann geht es weiter',
  soundStuck:
    'Der Ton kommt nicht zurück. Schließ die App und öffne sie noch mal.',
  micLost:
    'Das Mikrofon ist weg. Ist es ausgesteckt, oder benutzt es eine andere App?',

  // ── What could not be saved ──
  runNotSaved:
    'Deine Runde wurde gewertet, aber nicht in deinem Konto gespeichert. Prüfe deine Verbindung und starte eine neue.',
  bestNotSaved:
    'Dein neuer Bestwert konnte auf diesem Gerät nicht gespeichert werden. Vielleicht ist der Speicher voll.',
  melodiesFull:
    'Der Speicher ist voll: Deine letzten Änderungen an Melodien sind nicht gespeichert. Mach Platz, um sie zu behalten.',
  melodiesNotSaved:
    'Die Änderungen an deinen Melodien konnten nicht gespeichert werden.',
  songNotSaved:
    'Zum Speichern fehlt der Platz. Du kannst den Song jetzt spielen, aber beim nächsten Öffnen von Mercury Pitch ist er weg.',
  takeSaving:
    'Warte kurz: Die Aufnahme wird noch auf diesem Gerät gespeichert.',

  // ── A song is in ──
  songLoaded: plural({
    one: 'Geladen: „{name}“ ({n} Note)',
    other: 'Geladen: „{name}“ ({n} Noten)',
  }),
} satisfies Translation<AppNoticesMessages>)
