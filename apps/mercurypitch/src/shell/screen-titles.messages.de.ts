// ============================================================
// The pushed screens' titles, in German (de-DE)
// ============================================================
//
// The names, and the widths they were measured in, are the glossary's
// (docs/i18n/glossary-de.md, section 3).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ScreenTitlesMessages } from './screen-titles.messages'

export const MESSAGES = registerCatalog(
  'i18n:screen-titles.de',
  {
    // ── Settings and the screens under it ──
    settings: 'Einstellungen',
    account: 'Konto',
    'account-name': 'Name',
    devices: 'Geräte',
    'blocked-singers': 'Blockierte Personen',
    'delete-account': 'Konto löschen',
    microphone: 'Mikrofon',
    'room-noise': 'Umgebungsgeräusche',
    storage: 'Speicher',
    'this-phone': select({
      phone: 'Dieses Handy',
      iPad: 'Dieses iPad',
      tablet: 'Dieses Tablet',
    }),
    appearance: 'Erscheinungsbild',
    about: 'Über Mercury Pitch',
    licenses: 'Lizenzen und Nachweise',
    karaoke: 'Karaoke',
    'karaoke-studio': 'Karaoke-Studio',

    // ── Merc's nine exercises ──
    'long-note': 'Langer Ton',
    echo: 'Echo',
    'lip-roll': 'Lippentriller',
    'ng-slides': 'Ng-Sirenen',
    'warm-up': 'Einsingen',
    'home-note': 'Zuhause-Ton',
    'first-note': 'Erster Ton',
    leap: 'Sprung',
    harmony: 'Harmonie',

    // ── The More sheet's screens ──
    leagues: 'Ligen',
    legend: 'Legend',
    community: 'Community',
    'community-result': 'Geteiltes Ergebnis',
    'voice-constellation': 'Sternbild der Stimmen',
  } satisfies Translation<ScreenTitlesMessages>,
  { sameAsEnglish: ['account-name', 'karaoke', 'echo', 'legend', 'community'] },
)
