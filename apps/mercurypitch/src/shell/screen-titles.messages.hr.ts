// ============================================================
// The pushed screens' titles, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md):
// the names of Merc's nine rooms are in its section 3.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ScreenTitlesMessages } from './screen-titles.messages'

export const MESSAGES = registerCatalog(
  'i18n:screen-titles.hr',
  {
    // ── Settings and the screens under it ──
    settings: 'Postavke',
    account: 'Račun',
    'account-name': 'Ime',
    devices: 'Uređaji',
    'blocked-singers': 'Blokirane osobe',
    'delete-account': 'Brisanje računa',
    microphone: 'Mikrofon',
    'room-noise': 'Pozadinska buka',
    storage: 'Pohrana',
    'this-phone': select({
      phone: 'Ovaj telefon',
      iPad: 'Ovaj iPad',
      tablet: 'Ovaj tablet',
    }),
    appearance: 'Izgled',
    about: 'O aplikaciji',
    licenses: 'Licence i zahvale',
    karaoke: 'Karaoke',
    'karaoke-studio': 'Studio Karaoke',

    // ── Merc's nine exercises ──
    'long-note': 'Dugi ton',
    echo: 'Jeka',
    'lip-roll': 'Vibracija usana',
    'ng-slides': 'Sirene ng',
    'warm-up': 'Upjevavanje',
    'home-note': 'Domaći ton',
    'first-note': 'Prvi ton',
    leap: 'Skok',
    harmony: 'Dvoglasje',

    // ── The More sheet's screens ──
    leagues: 'Lige',
    legend: 'Legend',
    community: 'Zajednica',
    'community-result': 'Podijeljeni rezultat',
    'voice-constellation': 'Zviježđe glasova',
  } satisfies Translation<ScreenTitlesMessages>,
  { sameAsEnglish: ['karaoke', 'legend'] },
)
