// ============================================================
// The pushed screens' titles, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ScreenTitlesMessages } from './screen-titles.messages'

export const MESSAGES = registerCatalog(
  'i18n:screen-titles.it',
  {
    // ── Settings and the screens under it ──
    settings: 'Impostazioni',
    account: 'Account',
    'account-name': 'Nome',
    devices: 'Dispositivi',
    'blocked-singers': 'Persone bloccate',
    'delete-account': 'Elimina account',
    microphone: 'Microfono',
    'room-noise': 'Rumore di fondo',
    storage: 'Spazio',
    'this-phone': select({
      phone: 'Questo telefono',
      iPad: 'Questo iPad',
      tablet: 'Questo tablet',
    }),
    appearance: 'Aspetto',
    about: 'Informazioni',
    licenses: 'Licenze e crediti',
    karaoke: 'Karaoke',
    'karaoke-studio': 'Studio Karaoke',

    // ── Merc's nine exercises ──
    'long-note': 'Nota tenuta',
    echo: 'Eco',
    'lip-roll': 'Trillo di labbra',
    'ng-slides': 'Sirene ng',
    'warm-up': 'Riscaldamento',
    'home-note': 'Nota di casa',
    'first-note': 'Prima nota',
    leap: 'Salto',
    harmony: 'Armonia',

    // ── The More sheet's screens ──
    leagues: 'Leghe',
    legend: 'Legend',
    community: 'Community',
    'community-result': 'Risultato condiviso',
    'voice-constellation': 'Costellazione delle voci',
  } satisfies Translation<ScreenTitlesMessages>,
  { sameAsEnglish: ['account', 'karaoke', 'legend', 'community'] },
)
