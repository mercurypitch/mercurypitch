// ============================================================
// The notices of the website's own page, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A new version is said as in stale-build.messages.hr.ts, and a dropped file
// as in the Piano room (piano-room.messages.hr.ts). `ovu vježbu` is an
// accusative: the question it stands in asks whether to close it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WebShellMessages } from './web-shell.messages'

export const MESSAGES = registerCatalog('i18n:web-shell.hr', {
  // ── While it opens ──
  opening: 'Tvoj prvi ton se priprema…',

  // ── Notices in the corner of the page ──
  updateTitle: 'Ažuriranje',
  updateReady: 'Dostupna je nova verzija aplikacije MercuryPitch.',
  updateReload: 'Učitaj ponovo',
  pageHidden:
    'Stranicu koju tražiš skriva postavka „Način rada aplikacije” (Postavke\u00a0→\u00a0Općenito).',
  exerciseNotFound: 'Vježba nije pronađena',
  presetLoaded: 'Učitana je melodija iz podijeljene\u00a0poveznice',
  dropNotMidi:
    'Ovamo dovuci datoteku .mid ili\u00a0.midi i učitat će se kao\u00a0melodija.',

  // ── The Sing page ──
  guide: 'Pjevanje uz melodiju',
  dropMidi: 'Dovuci datoteku MIDI ovamo i učitat će se kao melodija',

  // ── Inside another sentence ──
  thisExercise: 'ovu vježbu',
} satisfies Translation<WebShellMessages>)
