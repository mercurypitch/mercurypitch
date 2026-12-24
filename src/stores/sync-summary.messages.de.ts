// ============================================================
// A sync session in one line, in German (de-DE): what it is doing now
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// device's name comes in the dative, after `mit`
// (lib/sync/device-label.messages.de.ts).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncSummaryMessages } from './sync-summary.messages'

export const MESSAGES = registerCatalog('i18n:sync-summary.de', {
  moving: select({
    packing: 'Wird gepackt: „{title}“, {pct}\u00a0%',
    sending: 'Wird gesendet: „{title}“, {pct}\u00a0%',
    receiving: 'Wird empfangen: „{title}“, {pct}\u00a0%',
  }),
  preparing: 'Wird vorbereitet: „{title}“',
  ready: 'Verbunden mit {device}',
  readyUnnamed: 'Verbunden mit einem anderen Gerät',
  waiting: 'Dieses Gerät wartet auf das andere',
  queued: plural({
    one: '{line} · noch {n} in der Warteschlange',
    other: '{line} · noch {n} in der Warteschlange',
  }),
} satisfies Translation<SyncSummaryMessages>)
