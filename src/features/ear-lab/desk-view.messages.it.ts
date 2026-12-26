// ============================================================
// The Desk's page, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// The title over `underTitle` is `Mixer`, so the line gives the desk its long
// name. A tile's line hangs on the drill's name over it: `Bassi`, then `il mix
// con più bassi`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DeskViewMessages } from './desk-view.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk-view.it', {
  // ── Under the title ──
  underTitle: 'la console di mixaggio',

  // ── What Merc says of the source ──
  rendering: 'Preparazione del mix…',
  renderingAt: 'Preparazione del mix: {step} · {pct}%',
  mixing: 'mixaggio delle tracce',
  // The song stands alone behind a colon: `il loop dell’app` brings an article
  // that no preposition before it could take.
  ready: 'Brano: {source}. Tre prove, ognuna con il suo risultato.',
  houseLoop: 'il loop dell’app',
  failed: 'Il mixer non è riuscito a preparare il suo mix.',

  // ── The three drills' tiles ──
  colorTile: 'la banda in evidenza · {reading}',
  weightTile: 'il mix con più bassi · {reading}',
  critiqueTile: 'il difetto del mix · {rating}',
  unmeasured: 'nessun risultato',

  // ── Under the tiles, on a wide screen ──
  note: 'Ogni domanda è un estratto del brano di partenza, mixato su questo dispositivo con il difetto da riconoscere: niente è registrato in anticipo. Il mixer ha i suoi\u00a0risultati.',
} satisfies Translation<DeskViewMessages>)
