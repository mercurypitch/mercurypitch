// ============================================================
// The cookie banner and Cookie settings, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// legal text: it says what the English says, no more and no less.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConsentBannerMessages } from './consent-banner.messages'

export const MESSAGES = registerCatalog('i18n:consent-banner.de', {
  name: 'Einwilligung in Cookies',
  ask: 'Wir möchten Cookies von Google verwenden, um den Erfolg unserer Werbung zu messen und zu sehen, wie die Website genutzt wird.',
  onDevice:
    'Die Erkennung der Tonhöhe läuft in jedem Fall auf deinem\u00a0Gerät.',
  privacyNotice: 'Datenschutzhinweise',
  decline: 'Ablehnen',
  accept: 'Akzeptieren',

  // ── Cookie settings ──
  close: 'Cookie-Einstellungen schließen',
  unchosen: 'Du hast für diese Website noch keine Wahl getroffen.',
  accepted: 'Du hast Cookies am {date} akzeptiert.',
  declined: 'Du hast Cookies am {date} abgelehnt.',
  acceptedUndated: 'Du hast Cookies auf dieser Website akzeptiert.',
  declinedUndated: 'Du hast Cookies auf dieser Website abgelehnt.',
  off: 'Cookies von Google sind für diese Website ausgeschaltet.',
} satisfies Translation<ConsentBannerMessages>)
