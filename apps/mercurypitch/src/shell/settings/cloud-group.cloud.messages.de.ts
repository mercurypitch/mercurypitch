// ============================================================
// Mercury Pitch Cloud in Settings, and on the Delete account screen, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// The lines marked LEGAL are read by the owner before the language ships.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CloudGroupMessages } from './cloud-group.cloud.messages'

export const MESSAGES = registerCatalog('i18n:cloud-group.de', {
  // ── Rows in Settings ──
  seePlan: 'Abo ansehen',
  manage: 'Abo verwalten',
  manageFailed:
    'Die Seite mit deinem Abo konnte nicht geöffnet werden. Versuch es in einem Moment noch mal.',

  // ── On the Delete account screen ──
  // LEGAL.
  deleteTitle: 'Wenn du Mercury Pitch Cloud abonniert hast',
  deleteLabel: 'Wenn du dein Konto löschst, läuft dein Abo weiter',
  deleteLine:
    'Apple oder Google rechnet das Abo weiter ab, bis du es dort kündigst. Kündige das Abo, bevor du dein Konto löschst.',
} satisfies Translation<CloudGroupMessages>)
