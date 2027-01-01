// ============================================================
// Settings' subscription group, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `Upravljaj pretplatom` is the App Store's own verb for it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { CloudGroupMessages } from './cloud-group.cloud.messages'

export const MESSAGES = registerCatalog('i18n:cloud-group.hr', {
  // ── Rows in Settings ──
  seePlan: 'Pogledaj pretplatu',
  manage: 'Upravljaj pretplatom',
  managePath: select({
    appStore: 'Ako se App Store nije otvorio: Postavke, tvoje ime, Pretplate.',
    googlePlay:
      'Ako se Google Play nije otvorio: tvoja slika ondje, Plaćanja i pretplate.',
  }),

  // ── The first row while the device is signed out of an account ──
  onAccount: 'Pretplata je na tvom računu',
  onAccountLine: 'Prijavi se i koristi svoje pjesme',
  onPhone: 'Pretplata s tvojim Apple računom',
  onPhoneWithout: 'Još nije na ovom Mercury Pitch računu',
  signedOut: 'Nema prijave',
  signedOutLine: 'Prijavi se i vidi svoju pretplatu',

  // ── On the Delete account screen ──
  // LEGAL. Money: each of these says it as the English does. The
  // subscription and the account are named each time, since a pronoun could
  // be either.
  deleteTitle: 'Ako imaš pretplatu Mercury\u00a0Pitch\u00a0Cloud',
  deleteLabel: 'Ako izbrišeš račun, pretplata se i dalje\u00a0naplaćuje',
  deleteLine:
    'Pretplatu naplaćuje Apple ili Google, i to sve dok je kod njih ne otkažeš. Zato otkaži pretplatu prije nego što izbrišeš\u00a0račun.',
} satisfies Translation<CloudGroupMessages>)
