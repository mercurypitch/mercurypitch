// ============================================================
// Mercury Pitch Cloud in Settings, and on the Delete account screen, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// The lines marked LEGAL are read by the owner before the language ships.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { CloudGroupMessages } from './cloud-group.cloud.messages'

export const MESSAGES = registerCatalog('i18n:cloud-group.de', {
  // ── Rows in Settings ──
  seePlan: 'Abo ansehen',
  manage: 'Abo verwalten',
  managePath: select({
    appStore:
      'Falls sich der App Store nicht geöffnet hat: Einstellungen, dein Name, Abonnements.',
    googlePlay:
      'Falls sich Google Play nicht geöffnet hat: dort dein Profilbild, Zahlungen und Abos.',
  }),

  // ── The first row while the device is signed out of an account ──
  onAccount: 'Abo in deinem Konto',
  onAccountLine: 'Melde dich an, um deine Songs zu nutzen',
  onPhone: 'Abo über deinen Apple Account',
  onPhoneWithout: 'Noch nicht in diesem Konto bei Mercury Pitch',
  signedOut: 'Abgemeldet',
  signedOutLine: 'Melde dich an, um dein Abo zu sehen',

  // ── On the Delete account screen ──
  // LEGAL.
  deleteTitle: 'Wenn du Mercury Pitch Cloud abonniert hast',
  deleteLabel: 'Wenn du dein Konto löschst, läuft dein Abo weiter',
  deleteLine:
    'Apple oder Google rechnet das Abo weiter ab, bis du es dort kündigst. Kündige das Abo, bevor du dein Konto löschst.',
} satisfies Translation<CloudGroupMessages>)
