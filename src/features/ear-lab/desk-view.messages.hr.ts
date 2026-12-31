// ============================================================
// The desk's page, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Merc's `ready` opens with the source, a song's name or `houseLoop`, so the
// loop has its capital here.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DeskViewMessages } from './desk-view.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk-view.hr', {
  // ── Under the title ──
  // The title says `Mikseta` already, so the line says what one does there.
  underTitle: 'vježbe slušanja miksa',

  // ── What Merc says of the source ──
  rendering: 'Priprema miksa…',
  renderingAt: 'Priprema miksa: {step} · {pct}\u00a0%',
  mixing: 'miksanje traka',
  ready: '{source}: tri vježbe, svaka se mjeri zasebno.',
  houseLoop: 'Petlja iz aplikacije',
  failed: 'Priprema miksa nije uspjela.',

  // ── The three drills' tiles ──
  colorTile: 'koji je pojas pojačan · {reading}',
  weightTile: 'gdje je više basova · {reading}',
  critiqueTile: 'imenuj grešku · {rating}',
  unmeasured: 'bez očitanja',

  // ── Under the tiles, on a wide screen ──
  note: 'Svako pitanje je isječak miksa s promjenom koju treba čuti. Nastaje na ovom uređaju, bez ičega unaprijed snimljenog. Mikseta ima svoja očitanja.',
} satisfies Translation<DeskViewMessages>)
