// ============================================================
// The notices of the website's own page, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A new version is said as in stale-build.messages.de.ts, and a dropped file
// as in the Piano room (piano-room.messages.de.ts), whose guide is
// `Klavier zum Mitspielen`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WebShellMessages } from './web-shell.messages'

export const MESSAGES = registerCatalog(
  'i18n:web-shell.de',
  {
    // ── While it opens ──
    opening: 'Dein erster Ton wird vorbereitet\u00a0…',

    // ── Notices in the corner of the page ──
    updateTitle: 'Update',
    updateReady: 'Eine neue Version von MercuryPitch ist da.',
    updateReload: 'Neu laden',
    pageHidden:
      'Dein App-Modus blendet die gewünschte Seite aus (Einstellungen\u00a0→\u00a0Allgemein).',
    exerciseNotFound: 'Übung nicht gefunden',
    presetLoaded: 'Geteilte Melodie aus dem Link geladen',
    dropNotMidi:
      'Leg hier eine .mid- oder .midi-Datei ab, um sie als Melodie zu\u00a0laden.',

    // ── The Sing page ──
    guide: 'Melodie zum Mitsingen',
    dropMidi: 'MIDI-Datei hier ablegen, um sie als Melodie zu laden',

    // ── Inside another sentence ──
    thisExercise: 'diese Übung',
  } satisfies Translation<WebShellMessages>,
  { sameAsEnglish: ['updateTitle'] },
)
