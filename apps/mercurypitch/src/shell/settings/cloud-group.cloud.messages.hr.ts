// ============================================================
// Settings' subscription group, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `Upravljaj pretplatom` is the App Store's own verb for it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CloudGroupMessages } from './cloud-group.cloud.messages'

export const MESSAGES = registerCatalog('i18n:cloud-group.hr', {
  // ── Rows in Settings ──
  seePlan: 'Pogledaj pretplatu',
  manage: 'Upravljaj pretplatom',
  manageFailed:
    'Stranica s pretplatom nije se otvorila. Pokušaj ponovo za koji\u00a0trenutak.',

  // ── On the Delete account screen ──
  // LEGAL. Money: each of these says it as the English does. The
  // subscription and the account are named each time, since a pronoun could
  // be either.
  deleteTitle: 'Ako imaš pretplatu Mercury\u00a0Pitch\u00a0Cloud',
  deleteLabel: 'Ako izbrišeš račun, pretplata se i dalje\u00a0naplaćuje',
  deleteLine:
    'Pretplatu naplaćuje Apple ili Google, i to sve dok je kod njih ne otkažeš. Zato otkaži pretplatu prije nego što izbrišeš\u00a0račun.',
} satisfies Translation<CloudGroupMessages>)
