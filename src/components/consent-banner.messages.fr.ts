// ============================================================
// The cookie banner and Cookie settings, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A
// legal text: it says what the English says, no more and no less.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConsentBannerMessages } from './consent-banner.messages'

export const MESSAGES = registerCatalog('i18n:consent-banner.fr', {
  name: 'Consentement aux cookies',
  ask: 'Nous aimerions utiliser des cookies de Google pour mesurer l’efficacité de nos publicités et voir comment le site est utilisé.',
  onDevice:
    'Dans les deux cas, la hauteur de ta voix est détectée sur ton\u00a0appareil.',
  privacyNotice: 'Politique de\u00a0confidentialité',
  decline: 'Refuser',
  accept: 'Accepter',

  // ── Cookie settings ──
  close: 'Fermer les réglages des cookies',
  unchosen: 'Tu n’as pas encore fait de choix pour ce site.',
  accepted: 'Tu as accepté les cookies le {date}.',
  declined: 'Tu as refusé les cookies le {date}.',
  acceptedUndated: 'Tu as accepté les cookies sur ce site.',
  declinedUndated: 'Tu as refusé les cookies sur ce site.',
  off: 'Les cookies de Google sont désactivés pour ce site.',
} satisfies Translation<ConsentBannerMessages>)
