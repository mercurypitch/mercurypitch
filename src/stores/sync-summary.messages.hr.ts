// ============================================================
// What song sync is doing, in one line, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// noun of the act goes first, since the chip cuts the line at its end.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncSummaryMessages } from './sync-summary.messages'

export const MESSAGES = registerCatalog('i18n:sync-summary.hr', {
  moving: select({
    packing: 'Priprema: „{title}”, {pct}\u00a0%',
    sending: 'Slanje: „{title}”, {pct}\u00a0%',
    receiving: 'Primanje: „{title}”, {pct}\u00a0%',
  }),
  preparing: 'Priprema: „{title}”',
  // The state it is in: `uspostavljena`, in the dialog, says that it has just
  // come about.
  ready: 'Veza aktivna: {device}',
  readyUnnamed: 'Veza aktivna: drugi uređaj',
  waiting: 'Ovaj uređaj čeka drugi',
  // `Čeka` and not `u redu`, which is OK as well as in the queue.
  queued: plural({
    one: '{line} · još\u00a0{n}\u00a0čeka',
    few: '{line} · još\u00a0{n}\u00a0čekaju',
    other: '{line} · još\u00a0{n}\u00a0čeka',
  }),
} satisfies Translation<SyncSummaryMessages>)
