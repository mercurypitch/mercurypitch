// ============================================================
// The weekly Check-up by name, in French (fr-FR)
// ============================================================
//
// `Faire le point` is to look where one stands, and a `point météo` the news
// of the weather: `le point voix` is both, for a voice. A `bilan`, a
// `contrôle` and a `rendez-vous` are a doctor's (docs/i18n/glossary-fr.md,
// section 4.9).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CheckUpNameMessages } from './check-up-name.messages'

export const MESSAGES = registerCatalog('i18n:check-up-name.fr', {
  weekly: 'Point voix de la semaine',
} satisfies Translation<CheckUpNameMessages>)
