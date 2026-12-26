// ============================================================
// The pushed screens' titles, in French (fr-FR)
// ============================================================
//
// The names, and the widths they were measured in, are the glossary's
// (docs/i18n/glossary-fr.md, section 3).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ScreenTitlesMessages } from './screen-titles.messages'

export const MESSAGES = registerCatalog(
  'i18n:screen-titles.fr',
  {
    // ── Settings and the screens under it ──
    settings: 'Réglages',
    account: 'Compte',
    'account-name': 'Nom',
    devices: 'Appareils',
    'blocked-singers': 'Personnes bloquées',
    'delete-account': 'Supprimer le compte',
    microphone: 'Micro',
    'room-noise': 'Bruit ambiant',
    storage: 'Stockage',
    'this-phone': select({
      phone: 'Ce téléphone',
      iPad: 'Cet iPad',
      tablet: 'Cette tablette',
    }),
    appearance: 'Apparence',
    about: 'À propos',
    licenses: 'Licences et crédits',
    karaoke: 'Karaoke',
    'karaoke-studio': 'Studio Karaoke',

    // ── Merc's nine exercises ──
    'long-note': 'Note tenue',
    echo: 'Écho',
    'lip-roll': 'Trille de lèvres',
    'ng-slides': 'Sirènes ng',
    'warm-up': 'Échauffement',
    'home-note': 'Note maison',
    'first-note': 'Première note',
    leap: 'Saut',
    harmony: 'Harmonie',

    // ── The More sheet's screens ──
    leagues: 'Ligues',
    legend: 'Legend',
    community: 'Communauté',
    'community-result': 'Résultat partagé',
    'voice-constellation': 'Constellation des voix',
  } satisfies Translation<ScreenTitlesMessages>,
  { sameAsEnglish: ['karaoke', 'legend'] },
)
